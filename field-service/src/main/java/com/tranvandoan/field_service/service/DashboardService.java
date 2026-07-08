package com.tranvandoan.field_service.service;

import com.tranvandoan.field_service.dto.DashboardStatsResponse;
import com.tranvandoan.field_service.entity.Booking;
import com.tranvandoan.field_service.enums.BookingStatus;
import com.tranvandoan.field_service.enums.Role;
import com.tranvandoan.field_service.repository.BookingRepository;
import com.tranvandoan.field_service.repository.SportFieldRepository;
import com.tranvandoan.field_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final BookingRepository bookingRepository;
    private final SportFieldRepository sportFieldRepository;
    private final UserRepository userRepository;

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        // 1. Total Revenue (CONFIRMED and COMPLETED bookings)
        Double totalRevenue = bookingRepository.sumTotalPriceByStatusIn(
                Arrays.asList(BookingStatus.CONFIRMED, BookingStatus.COMPLETED));
        if (totalRevenue == null) {
            totalRevenue = 0.0;
        }

        // 2. Total Bookings (non-cancelled)
        long totalBookings = bookingRepository.countByStatusNot(BookingStatus.CANCELLED);

        // 3. New Customers count
        long newCustomers = userRepository.countByRole(Role.CUSTOMER);

        // 4. Occupancy Rate of today
        long todayBookingsCount = bookingRepository.findByBookingDateAndStatusNot(
                LocalDate.now(), BookingStatus.CANCELLED).size();
        long totalFieldsCount = sportFieldRepository.count();
        double occupancyRate = 0.0;
        if (totalFieldsCount > 0) {
            // 16 slots per field in a day
            occupancyRate = ((double) todayBookingsCount / (totalFieldsCount * 16)) * 100;
            occupancyRate = Math.round(occupancyRate * 10.0) / 10.0; // round to 1 decimal place
        }

        // 5. Last 7 Days Revenue Chart Data
        List<Double> revenueChartData = new ArrayList<>();
        LocalDate today = LocalDate.now();
        for (int i = 6; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            Double dayRevenue = bookingRepository.sumTotalPriceByStatusIn(
                    Arrays.asList(BookingStatus.CONFIRMED, BookingStatus.COMPLETED)
            );
            // Sum only for the specific date
            List<Booking> dayBookings = bookingRepository.findByBookingDateAndStatusNot(date, BookingStatus.CANCELLED);
            double sum = dayBookings.stream()
                    .filter(b -> b.getStatus() == BookingStatus.CONFIRMED || b.getStatus() == BookingStatus.COMPLETED)
                    .filter(b -> b.getTotalPrice() != null)
                    .mapToDouble(Booking::getTotalPrice)
                    .sum();
            revenueChartData.add(sum);
        }

        // 6. Sport distribution percentages
        List<Booking> activeBookings = bookingRepository.findAll().stream()
                .filter(b -> b.getStatus() != BookingStatus.CANCELLED && b.getSportField() != null && b.getSportField().getFieldType() != null)
                .collect(Collectors.toList());

        long totalActive = activeBookings.size();
        List<DashboardStatsResponse.SportDistribution> sportDistribution = new ArrayList<>();

        if (totalActive > 0) {
            Map<String, Long> countBySport = activeBookings.stream()
                    .collect(Collectors.groupingBy(b -> b.getSportField().getFieldType().getName(), Collectors.counting()));

            countBySport.forEach((sportName, count) -> {
                double percent = ((double) count / totalActive) * 100;
                percent = Math.round(percent * 10.0) / 10.0;
                
                String color = getSportColor(sportName);
                sportDistribution.add(new DashboardStatsResponse.SportDistribution(sportName, percent, color));
            });
        } else {
            // Default list if empty
            sportDistribution.add(new DashboardStatsResponse.SportDistribution("Bóng Đá", 0.0, "#10b981"));
            sportDistribution.add(new DashboardStatsResponse.SportDistribution("Pickleball", 0.0, "#f59e0b"));
        }

        return new DashboardStatsResponse(
                totalRevenue,
                totalBookings,
                newCustomers,
                occupancyRate,
                revenueChartData,
                sportDistribution
        );
    }

    private String getSportColor(String sportName) {
        String lower = sportName.toLowerCase();
        if (lower.contains("bóng đá") || lower.contains("football")) return "#10b981"; // Emerald
        if (lower.contains("pickleball")) return "#f59e0b"; // Amber
        if (lower.contains("cầu lông") || lower.contains("badminton")) return "#6366f1"; // Indigo
        if (lower.contains("bơi") || lower.contains("swimming") || lower.contains("pool")) return "#3b82f6"; // Blue
        if (lower.contains("tennis")) return "#ec4899"; // Pink
        if (lower.contains("bida") || lower.contains("billiard")) return "#8b5cf6"; // Purple
        if (lower.contains("bóng rổ") || lower.contains("basketball")) return "#f43f5e"; // Rose
        return "#6b7280"; // Slate gray
    }
}
