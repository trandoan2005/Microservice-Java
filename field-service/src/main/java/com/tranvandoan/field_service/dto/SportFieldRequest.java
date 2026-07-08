package com.tranvandoan.field_service.dto;

import lombok.Data;

@Data
public class SportFieldRequest {
    private String name;
    private Long facilityId;
    private Long fieldTypeId;
    private Long managerId;
}
