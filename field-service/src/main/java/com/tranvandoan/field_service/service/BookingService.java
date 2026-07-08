package com.tranvandoan.field_service.service;

import com.tranvandoan.field_service.entity.Booking;
import com.tranvandoan.field_service.entity.SportField;
import com.tranvandoan.field_service.enums.BookingStatus;
import com.tranvandoan.field_service.exception.BookingConflictException;
import com.tranvandoan.field_service.exception.ResourceNotFoundException;
import com.tranvandoan.field_service.repository.BookingRepository;
import com.tranvandoan.field_service.repository.SportFieldRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.tranvandoan.field_service.config.BookingWebSocketHandler;
import com.tranvandoan.field_service.entity.User;
import com.tranvandoan.field_service.repository.UserRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import com.tranvandoan.field_service.entity.Payment;
import com.tranvandoan.field_service.enums.PaymentMethod;
import com.tranvandoan.field_service.enums.PaymentStatus;
import com.tranvandoan.field_service.enums.TransactionType;
import com.tranvandoan.field_service.repository.PaymentRepository;
import com.tranvandoan.field_service.service.AuditLogService;
import java.time.LocalDateTime;
import com.tranvandoan.field_service.dto.RescheduleRequest;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final SportFieldRepository sportFieldRepository;
    private final FieldAvailabilityService availabilityService;
    private final PriceCalculatorService priceCalculatorService;
    private final BookingWebSocketHandler bookingWebSocketHandler;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final PaymentRepository paymentRepository;
    private final AuditLogService auditLogService;

    @SuppressWarnings("null")
    @Transactional
    public Booking createBooking(Long userId, Long sportFieldId, LocalDate date, LocalTime startTime, LocalTime endTime) {
        SportField sportField = sportFieldRepository.findById(sportFieldId)
                .orElseThrow(() -> new ResourceNotFoundException("Sport field not found with id: " + sportFieldId));

        if (!availabilityService.isFieldAvailable(sportField, date, startTime, endTime)) {
            throw new BookingConflictException("The field is not available for the requested time slot.");
        }

        Double totalPrice = priceCalculatorService.calculatePrice(sportField.getFieldType(), date, startTime, endTime);

        Booking booking = new Booking();
        booking.setUserId(userId);
        booking.setSportField(sportField);
        booking.setBookingDate(date);
        booking.setStartTime(startTime);
        booking.setEndTime(endTime);
        booking.setTotalPrice(totalPrice);
        booking.setDeposit(totalPrice * 0.3); // Tiền cọc 30%
        booking.setRemainingAmount(totalPrice - (totalPrice * 0.3));
        booking.setPaymentStatus(PaymentStatus.UNPAID);
        booking.setStatus(BookingStatus.PENDING);

        Booking savedBooking = bookingRepository.save(booking);
        bookingWebSocketHandler.broadcast("REFRESH_BOOKINGS");
        
        // Gửi email xác nhận
        try {
            userRepository.findById(userId).ifPresent(user -> emailService.sendBookingConfirmation(savedBooking, user));
        } catch (Exception e) {
            System.err.println("Error sending booking confirmation email: " + e.getMessage());
        }

        return savedBooking;
    }

    @Transactional
    public Booking approveOnlineBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));
        
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new RuntimeException("Only PENDING bookings can be approved.");
        }

        // Lock and check overlapping
        List<BookingStatus> conflictingStatuses = List.of(BookingStatus.CONFIRMED);
        List<Booking> overlapping = bookingRepository.findOverlappingBookings(
                booking.getSportField().getId(),
                booking.getBookingDate(),
                booking.getStartTime(),
                booking.getEndTime(),
                conflictingStatuses
        );

        if (!overlapping.isEmpty()) {
            booking.setStatus(BookingStatus.CANCELLED);
            bookingRepository.save(booking);
            bookingWebSocketHandler.broadcast("REFRESH_BOOKINGS");
            throw new BookingConflictException("Sân đã bị người khác đặt trước trong khoảng thời gian chờ duyệt!");
        }

        booking.setStatus(BookingStatus.CONFIRMED);
        Booking saved = bookingRepository.save(booking);
        bookingWebSocketHandler.broadcast("REFRESH_BOOKINGS");
        
        auditLogService.logAction("APPROVE_BOOKING", saved.getId(), "Duyệt đơn đặt sân online thành công");

        try {
            userRepository.findById(saved.getUserId()).ifPresent(user -> emailService.sendBookingStatusUpdate(saved, user));
        } catch (Exception e) {
            System.err.println("Error sending status update email: " + e.getMessage());
        }
        
        return saved;
    }

    @Transactional
    public Booking checkoutBooking(Long bookingId, Double additionalServicesAmount, PaymentMethod method) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));
        
        Double currentTotal = booking.getTotalPrice() != null ? booking.getTotalPrice() : 0.0;
        Double total = currentTotal + (additionalServicesAmount != null ? additionalServicesAmount : 0.0);
        booking.setTotalPrice(total);
        
        Double deposit = booking.getDeposit() != null ? booking.getDeposit() : 0.0;
        Double remaining = total - deposit;
        if(remaining < 0) remaining = 0.0;
        
        booking.setRemainingAmount(0.0); // Khách đã trả xong
        booking.setPaymentStatus(PaymentStatus.PAID);
        booking.setStatus(BookingStatus.COMPLETED);

        // Save payment record
        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setAmount(remaining);
        payment.setPaymentMethod(method);
        payment.setTransactionType(TransactionType.FINAL_PAYMENT);
        payment.setTransactionDate(LocalDateTime.now());
        paymentRepository.save(payment);
        
        Booking saved = bookingRepository.save(booking);
        bookingWebSocketHandler.broadcast("REFRESH_BOOKINGS");
        auditLogService.logAction("CHECKOUT_BOOKING", saved.getId(), "Thanh toán cấn trừ thành công (Phương thức: " + method + ")");
        return saved;
    }

    public List<Booking> getUserBookings(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    public List<Booking> getBookingsForFieldAndDate(Long sportFieldId, LocalDate date, List<BookingStatus> statuses) {
        return bookingRepository.findBySportFieldIdAndBookingDateAndStatusIn(sportFieldId, date, statuses);
    }

    public Booking getBookingById(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    @SuppressWarnings("null")
    public Booking saveBooking(Booking booking) {
        return bookingRepository.save(booking);
    }

    @SuppressWarnings("null")
    @Transactional
    public Booking updateBookingStatus(Long bookingId, BookingStatus newStatus) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));
        booking.setStatus(newStatus);
        Booking savedBooking = bookingRepository.save(booking);
        bookingWebSocketHandler.broadcast("REFRESH_BOOKINGS");

        // Gửi email cập nhật trạng thái
        try {
            userRepository.findById(savedBooking.getUserId()).ifPresent(user -> emailService.sendBookingStatusUpdate(savedBooking, user));
        } catch (Exception e) {
            System.err.println("Error sending status update email: " + e.getMessage());
        }

        return savedBooking;
    }

    @Transactional
    public Booking rescheduleBooking(Long bookingId, RescheduleRequest request) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (booking.getStatus() == BookingStatus.COMPLETED || booking.getStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("Cannot reschedule a completed or cancelled booking.");
        }

        SportField newField = sportFieldRepository.findById(request.getNewFieldId())
                .orElseThrow(() -> new ResourceNotFoundException("Sport Field not found with id: " + request.getNewFieldId()));

        LocalTime newStartTime = LocalTime.parse(request.getNewStartTime());
        LocalTime newEndTime = LocalTime.parse(request.getNewEndTime());

        // We must ignore the current booking when checking availability
        boolean isAvailable = availabilityService.isFieldAvailableExcludingBooking(
                newField, request.getNewDate(), newStartTime, newEndTime, bookingId);

        if (!isAvailable) {
            throw new BookingConflictException("The new time slot or field is not available.");
        }

        // Calculate new price
        Double newTotalPrice = priceCalculatorService.calculatePrice(newField.getFieldType(), request.getNewDate(), newStartTime, newEndTime);

        booking.setSportField(newField);
        booking.setBookingDate(request.getNewDate());
        booking.setStartTime(newStartTime);
        booking.setEndTime(newEndTime);
        booking.setTotalPrice(newTotalPrice);
        
        // Cập nhật lại số tiền cọc (nếu đơn chưa thanh toán đủ)
        // Lưu ý: Nếu khách đã cọc rồi, số tiền cọc cũ đã được thu. Ở đây ta giữ nguyên số đã cọc, 
        // chỉ tính lại số tiền còn lại (RemainingAmount).
        Double currentDeposit = booking.getDeposit() != null ? booking.getDeposit() : 0.0;
        Double newRemainingAmount = newTotalPrice - currentDeposit;
        if (newRemainingAmount < 0) {
            newRemainingAmount = 0.0;
        }
        booking.setRemainingAmount(newRemainingAmount);

        Booking savedBooking = bookingRepository.save(booking);
        
        auditLogService.logAction("RESCHEDULE_BOOKING", savedBooking.getId(), 
            "Dời lịch sang sân ID " + request.getNewFieldId() + ", ngày " + request.getNewDate() + ", từ " + request.getNewStartTime() + " đến " + request.getNewEndTime());

        bookingWebSocketHandler.broadcast("REFRESH_BOOKINGS");
        
        return savedBooking;
    }

    @Transactional
    public Booking cancelBookingByUser(Long bookingId, Long userId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        if (!booking.getUserId().equals(userId)) {
            throw new RuntimeException("Bạn không có quyền hủy lịch này");
        }
        if (booking.getStatus() == BookingStatus.COMPLETED || booking.getStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("Không thể hủy lịch ở trạng thái này");
        }
        booking.setStatus(BookingStatus.CANCELLED);
        Booking saved = bookingRepository.save(booking);
        bookingWebSocketHandler.broadcast("REFRESH_BOOKINGS");
        return saved;
    }

    @Transactional
    public Booking modifyBookingByUser(Long bookingId, Long userId, LocalDate newDate, LocalTime newStart, LocalTime newEnd) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        if (!booking.getUserId().equals(userId)) {
            throw new RuntimeException("Bạn không có quyền sửa lịch này");
        }
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new RuntimeException("Chỉ có thể sửa lịch khi đang ở trạng thái chờ duyệt");
        }

        if (!availabilityService.isFieldAvailableExcludingBooking(booking.getSportField(), newDate, newStart, newEnd, bookingId)) {
            throw new BookingConflictException("Sân đã có người đặt trong khung giờ này.");
        }

        booking.setBookingDate(newDate);
        booking.setStartTime(newStart);
        booking.setEndTime(newEnd);
        
        Double newPrice = priceCalculatorService.calculatePrice(booking.getSportField().getFieldType(), newDate, newStart, newEnd);
        booking.setTotalPrice(newPrice);
        booking.setDeposit(newPrice * 0.3);

        Booking saved = bookingRepository.save(booking);
        bookingWebSocketHandler.broadcast("REFRESH_BOOKINGS");
        return saved;
    }

    @Transactional
    public Booking modifyBookingByAdmin(Long bookingId, LocalDate newDate, LocalTime newStart, LocalTime newEnd) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        
        if (booking.getStatus() != BookingStatus.PENDING && booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new RuntimeException("Chỉ có thể dời lịch đối với đơn đang chờ duyệt hoặc đã tiếp nhận");
        }

        if (!availabilityService.isFieldAvailableExcludingBooking(booking.getSportField(), newDate, newStart, newEnd, bookingId)) {
            throw new BookingConflictException("Sân đã có người đặt trong khung giờ này.");
        }

        booking.setBookingDate(newDate);
        booking.setStartTime(newStart);
        booking.setEndTime(newEnd);
        
        Double newPrice = priceCalculatorService.calculatePrice(booking.getSportField().getFieldType(), newDate, newStart, newEnd);
        booking.setTotalPrice(newPrice);
        booking.setDeposit(newPrice * 0.3);

        Booking saved = bookingRepository.save(booking);
        bookingWebSocketHandler.broadcast("REFRESH_BOOKINGS");
        return saved;
    }
}
