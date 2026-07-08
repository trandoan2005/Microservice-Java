package com.tranvandoan.field_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class StaffResponse {
    private Long id;
    private String fullName;
    private String phone;
    private String position;
    private String status;
    private Long facilityId;
    private String facilityName;
}
