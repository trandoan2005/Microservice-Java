package com.tranvandoan.field_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class FacilityResponse {
    private Long id;
    private String name;
    private String address;
    private String area;
    private String tier;
    private String phoneContact;
    private LocalTime openTime;
    private LocalTime closeTime;
    private String status;
    private Double latitude;
    private Double longitude;
}
