package com.tranvandoan.field_service.service;

import com.tranvandoan.field_service.entity.SportField;
import com.tranvandoan.field_service.enums.BookingStatus;
import com.tranvandoan.field_service.enums.FieldStatus;
import com.tranvandoan.field_service.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FieldAvailabilityService {

    private final BookingRepository bookingRepository;

    public boolean isFieldAvailable(SportField field, LocalDate date, LocalTime startTime, LocalTime endTime) {
        return isFieldAvailableExcludingBooking(field, date, startTime, endTime, null);
    }

    public boolean isFieldAvailableExcludingBooking(SportField field, LocalDate date, LocalTime startTime, LocalTime endTime, Long excludeBookingId) {
        if (field.getStatus() != FieldStatus.AVAILABLE) {
            return false;
        }

        List<BookingStatus> activeStatuses = Arrays.asList(BookingStatus.PENDING, BookingStatus.CONFIRMED);
        List<com.tranvandoan.field_service.entity.Booking> overlapping = bookingRepository.findOverlappingBookings(
            field.getId(), date, startTime, endTime, activeStatuses
        );

        if (excludeBookingId != null) {
            overlapping.removeIf(b -> b.getId().equals(excludeBookingId));
        }

        return overlapping.isEmpty();
    }
}
