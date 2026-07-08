package com.tranvandoan.field_service.dto;

import lombok.Data;

@Data
public class StaffRequest {
    private String fullName;
    private String phone;
    private String position;
    private String status;
    private Long facilityId;
}
