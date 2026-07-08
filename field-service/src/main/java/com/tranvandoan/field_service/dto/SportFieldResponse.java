package com.tranvandoan.field_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SportFieldResponse {
    private Long id;
    private String name;
    private String facilityName;
    private String fieldTypeName;
    private Double basePrice;
    private Long managerId;
    private String managerName;
    private String status;
}
