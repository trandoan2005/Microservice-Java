package com.tranvandoan.field_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DashboardStatsResponse {
    private Double totalRevenue;
    private Long totalBookings;
    private Long newCustomers;
    private Double occupancyRate;
    private List<Double> revenueChartData;
    private List<SportDistribution> sportDistribution;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class SportDistribution {
        private String name;
        private Double percent;
        private String color;
    }
}
