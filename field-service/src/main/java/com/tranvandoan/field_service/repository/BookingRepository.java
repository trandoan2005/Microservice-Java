package com.tranvandoan.field_service.repository;

import com.tranvandoan.field_service.entity.Booking;
import com.tranvandoan.field_service.enums.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    
    // Check overlapping bookings
    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.sportField.id = :fieldId AND b.bookingDate = :date " +
           "AND b.status IN :statuses " +
           "AND b.startTime < :endTime AND b.endTime > :startTime")
    List<Booking> findOverlappingBookings(@Param("fieldId") Long fieldId, 
                                          @Param("date") LocalDate date, 
                                          @Param("startTime") LocalTime startTime, 
                                          @Param("endTime") LocalTime endTime,
                                          @Param("statuses") List<BookingStatus> statuses);

    List<Booking> findByUserId(Long userId);

    List<Booking> findBySportFieldIdAndBookingDateAndStatusIn(Long sportFieldId, LocalDate bookingDate, List<BookingStatus> statuses);

    @Query("SELECT SUM(b.totalPrice) FROM Booking b WHERE b.status IN :statuses")
    Double sumTotalPriceByStatusIn(@Param("statuses") List<BookingStatus> statuses);

    long countByStatusNot(BookingStatus status);

    List<Booking> findByBookingDateAndStatusNot(LocalDate bookingDate, BookingStatus status);
}
