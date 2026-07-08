package com.tranvandoan.field_service.controller;

import com.tranvandoan.field_service.dto.BookingRequest;
import com.tranvandoan.field_service.dto.BookingResponse;
import com.tranvandoan.field_service.entity.Booking;
import com.tranvandoan.field_service.entity.User;
import com.tranvandoan.field_service.repository.UserRepository;
import com.tranvandoan.field_service.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Collections;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Autowired
    private com.tranvandoan.field_service.config.BookingWebSocketHandler bookingWebSocketHandler;

    @Autowired
    private com.tranvandoan.field_service.repository.BookingRepository bookingRepository;

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody BookingRequest request, Authentication authentication) {
        String username = authentication.getName();
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) {
            return new ResponseEntity<>("User not found", HttpStatus.UNAUTHORIZED);
        }

        try {
            Booking booking = bookingService.createBooking(
                    user.getId(), 
                    request.getSportFieldId(), 
                    request.getBookingDate(), 
                    request.getStartTime(), 
                    request.getEndTime());
            return ResponseEntity.status(HttpStatus.CREATED).body(booking);
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    private BookingResponse mapToBookingResponse(Booking b) {
        String userName = "N/A";
        String userPhone = "N/A";
        String userEmail = "N/A";
        
        if (b.getUserId() != null) {
            User user = userRepository.findById(b.getUserId()).orElse(null);
            if (user != null) {
                userName = user.getFullName() != null ? user.getFullName() : user.getUsername();
                userPhone = user.getPhone() != null ? user.getPhone() : "N/A";
                userEmail = user.getEmail() != null ? user.getEmail() : "N/A";
            }
        }
        
        return new BookingResponse(
                b.getId(),
                b.getUserId(),
                b.getSportField() != null ? b.getSportField().getId() : null,
                b.getSportField() != null ? b.getSportField().getName() : "N/A",
                b.getSportField() != null && b.getSportField().getFacility() != null ? b.getSportField().getFacility().getName() : "N/A",
                b.getBookingDate(),
                b.getStartTime(),
                b.getEndTime(),
                b.getTotalPrice(),
                b.getDeposit(),
                b.getStatus() != null ? b.getStatus().name() : "N/A",
                userName,
                userPhone,
                userEmail,
                b.getCreatedAt()
        );
    }

    @GetMapping("/my-bookings")
    @Transactional(readOnly = true)
    public ResponseEntity<List<BookingResponse>> getMyBookings(Authentication authentication) {
        String username = authentication.getName();
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) {
            return new ResponseEntity<>(Collections.emptyList(), HttpStatus.UNAUTHORIZED);
        }
        
        List<Booking> bookings = bookingService.getUserBookings(user.getId());
        List<BookingResponse> response = bookings.stream().map(this::mapToBookingResponse).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    // --- Public Endpoints ---
    @GetMapping("/public")
    @Transactional(readOnly = true)
    public ResponseEntity<List<java.util.Map<String, String>>> getPublicBookings(
            @RequestParam Long sportFieldId, 
            @RequestParam String date) {
        try {
            java.time.LocalDate localDate = java.time.LocalDate.parse(date);
            List<com.tranvandoan.field_service.enums.BookingStatus> activeStatuses = java.util.Arrays.asList(
                com.tranvandoan.field_service.enums.BookingStatus.PENDING, 
                com.tranvandoan.field_service.enums.BookingStatus.CONFIRMED
            );
            List<Booking> bookings = bookingService.getBookingsForFieldAndDate(sportFieldId, localDate, activeStatuses);
            
            List<java.util.Map<String, String>> response = bookings.stream().map(b -> {
                java.util.Map<String, String> map = new java.util.HashMap<>();
                map.put("startTime", b.getStartTime().toString());
                map.put("endTime", b.getEndTime().toString());
                return map;
            }).collect(Collectors.toList());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return new ResponseEntity<>(Collections.emptyList(), HttpStatus.BAD_REQUEST);
        }
    }

    // --- Admin Endpoints ---

    @GetMapping("/admin/all")
    @Transactional(readOnly = true)
    public ResponseEntity<List<BookingResponse>> getAllBookings() {
        List<Booking> bookings = bookingService.getAllBookings();
        List<BookingResponse> response = bookings.stream().map(this::mapToBookingResponse).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/admin/{id}/status")
    public ResponseEntity<?> updateBookingStatus(@PathVariable Long id, @RequestBody java.util.Map<String, String> body) {
        try {
            com.tranvandoan.field_service.enums.BookingStatus newStatus = 
                com.tranvandoan.field_service.enums.BookingStatus.valueOf(body.get("status"));
            Booking updatedBooking = bookingService.updateBookingStatus(id, newStatus);
            return ResponseEntity.ok(mapToBookingResponse(updatedBooking));
        } catch (Exception e) {
            System.err.println("Error in updateBookingStatus: " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/admin/{id}/reschedule")
    public ResponseEntity<?> rescheduleBooking(@PathVariable Long id, @RequestBody com.tranvandoan.field_service.dto.RescheduleRequest request) {
        try {
            Booking updatedBooking = bookingService.rescheduleBooking(id, request);
            return ResponseEntity.ok(mapToBookingResponse(updatedBooking));
        } catch (Exception e) {
            System.err.println("Error in rescheduleBooking: " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/admin/{id}/approve")
    public ResponseEntity<?> approveOnlineBooking(@PathVariable Long id) {
        try {
            Booking booking = bookingService.approveOnlineBooking(id);
            return ResponseEntity.ok(booking);
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/admin/{id}/checkout")
    public ResponseEntity<?> checkoutBooking(@PathVariable Long id, @RequestBody java.util.Map<String, Object> body) {
        try {
            Double additionalServicesAmount = body.containsKey("additionalServicesAmount") ? Double.valueOf(body.get("additionalServicesAmount").toString()) : 0.0;
            com.tranvandoan.field_service.enums.PaymentMethod method = com.tranvandoan.field_service.enums.PaymentMethod.CASH;
            if (body.containsKey("paymentMethod")) {
                method = com.tranvandoan.field_service.enums.PaymentMethod.valueOf(body.get("paymentMethod").toString());
            }
            Booking booking = bookingService.checkoutBooking(id, additionalServicesAmount, method);
            return ResponseEntity.ok(booking);
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/admin/{id}/modify")
    public ResponseEntity<?> modifyBookingByAdmin(@PathVariable Long id, @RequestBody BookingRequest request) {
        try {
            Booking booking = bookingService.modifyBookingByAdmin(
                    id, 
                    request.getBookingDate(), 
                    request.getStartTime(), 
                    request.getEndTime());
            return ResponseEntity.ok(booking);
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    // Lưu order dịch vụ giữa trận (chưa thanh toán)
    @PutMapping("/admin/{id}/save-orders")
    public ResponseEntity<?> savePendingOrders(@PathVariable Long id, @RequestBody java.util.Map<String, Object> body) {
        try {
            Booking booking = bookingService.getBookingById(id);
            if (booking == null) return new ResponseEntity<>("Booking not found", HttpStatus.NOT_FOUND);
            
            Object ordersObj = body.get("orders");
            String ordersJson = new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(ordersObj);
            booking.setPendingOrders(ordersJson);
            bookingService.saveBooking(booking);
            return ResponseEntity.ok("Đã lưu order thành công!");
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    // Đọc order dịch vụ đã lưu
    @GetMapping("/admin/{id}/orders")
    public ResponseEntity<?> getPendingOrders(@PathVariable Long id) {
        try {
            Booking booking = bookingService.getBookingById(id);
            if (booking == null) return new ResponseEntity<>("Booking not found", HttpStatus.NOT_FOUND);
            String orders = booking.getPendingOrders() != null ? booking.getPendingOrders() : "{}";
            return ResponseEntity.ok(java.util.Collections.singletonMap("orders", orders));
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelBooking(@PathVariable Long id, Authentication authentication) {
        String username = authentication.getName();
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) return new ResponseEntity<>("User not found", HttpStatus.UNAUTHORIZED);

        try {
            Booking booking = bookingService.cancelBookingByUser(id, user.getId());
            return ResponseEntity.ok(booking);
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/{id}/modify")
    public ResponseEntity<?> modifyBooking(@PathVariable Long id, @RequestBody BookingRequest request, Authentication authentication) {
        String username = authentication.getName();
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) return new ResponseEntity<>("User not found", HttpStatus.UNAUTHORIZED);

        try {
            Booking booking = bookingService.modifyBookingByUser(
                    id, 
                    user.getId(), 
                    request.getBookingDate(), 
                    request.getStartTime(), 
                    request.getEndTime());
            return ResponseEntity.ok(booking);
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getBooking(@PathVariable Long id, Authentication authentication) {
        String username = authentication.getName();
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) return new ResponseEntity<>("User not found", HttpStatus.UNAUTHORIZED);

        try {
            Booking booking = bookingService.getBookingById(id);
            if (!booking.getUserId().equals(user.getId())) {
                return new ResponseEntity<>("Unauthorized", HttpStatus.UNAUTHORIZED);
            }
            
            BookingResponse response = mapToBookingResponse(booking);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.NOT_FOUND);
        }
    }

    @PutMapping("/{id}/pay")
    public ResponseEntity<?> payBooking(@PathVariable Long id, Authentication authentication) {
        String username = authentication.getName();
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) return new ResponseEntity<>("User not found", HttpStatus.UNAUTHORIZED);

        try {
            Booking booking = bookingService.getBookingById(id);
            if (!booking.getUserId().equals(user.getId())) {
                return new ResponseEntity<>("Unauthorized", HttpStatus.UNAUTHORIZED);
            }
            if (booking.getStatus() != com.tranvandoan.field_service.enums.BookingStatus.PENDING) {
                return new ResponseEntity<>("Cannot pay for a booking that is not pending", HttpStatus.BAD_REQUEST);
            }
            
            // Giữ nguyên trạng thái PENDING để Nhân viên tự duyệt (Approve)
            // Thay vì tự động set thành CONFIRMED
            Booking savedBooking = bookingRepository.save(booking); // Force save if any audit happens, or just to be safe
            if (bookingWebSocketHandler != null) {
                bookingWebSocketHandler.broadcast("REFRESH_BOOKINGS");
            }
            return ResponseEntity.ok(booking);
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/admin/create-walk-in")
    @Transactional
    public ResponseEntity<?> createWalkInBooking(@RequestBody com.tranvandoan.field_service.dto.WalkInBookingRequest request) {
        try {
            String phone = request.getCustomerPhone();
            if (phone == null || phone.trim().isEmpty()) {
                return new ResponseEntity<>("Phone number is required", HttpStatus.BAD_REQUEST);
            }
            
            // Tìm user theo số điện thoại
            User user = userRepository.findByPhone(phone).orElse(null);
            if (user == null) {
                // Tạo user mới nếu chưa tồn tại
                user = new User();
                user.setUsername(phone);
                user.setPhone(phone);
                user.setFullName(request.getCustomerName() != null && !request.getCustomerName().trim().isEmpty() ? request.getCustomerName() : "Khách vãng lai");
                user.setRole(com.tranvandoan.field_service.enums.Role.CUSTOMER);
                // Mật khẩu mặc định là 123456
                user.setPassword(passwordEncoder.encode("123456"));
                user = userRepository.save(user);
            } else {
                // Nếu user tồn tại nhưng chưa có họ tên, hoặc muốn cập nhật tên mới
                if (request.getCustomerName() != null && !request.getCustomerName().trim().isEmpty()) {
                    user.setFullName(request.getCustomerName());
                    user = userRepository.save(user);
                }
            }
            
            // Tạo đơn đặt sân (mặc định BookingService.createBooking set status PENDING)
            Booking booking = bookingService.createBooking(
                    user.getId(), 
                    request.getSportFieldId(), 
                    request.getBookingDate(), 
                    request.getStartTime(), 
                    request.getEndTime());
            
            // Đơn đặt trực tiếp tại quầy chuyển trạng thái sang CONFIRMED và đặt cọc mặc định là 0
            booking.setStatus(com.tranvandoan.field_service.enums.BookingStatus.CONFIRMED);
            booking.setDeposit(0.0);
            booking.setRemainingAmount(booking.getTotalPrice());
            booking = bookingRepository.save(booking);
            
            if (bookingWebSocketHandler != null) {
                bookingWebSocketHandler.broadcast("REFRESH_BOOKINGS");
            }
            
            return ResponseEntity.status(HttpStatus.CREATED).body(mapToBookingResponse(booking));
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }
}