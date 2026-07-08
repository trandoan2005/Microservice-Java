package com.tranvandoan.field_service.dto;

import lombok.Data;

@Data
public class FieldTypeRequest {
    private String name;
    private String description;
    private Double basePrice;
}
