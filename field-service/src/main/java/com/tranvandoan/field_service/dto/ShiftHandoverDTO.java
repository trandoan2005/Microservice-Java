package com.tranvandoan.field_service.dto;

import com.tranvandoan.field_service.enums.ShiftHandoverStatus;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ShiftHandoverDTO {
    private Long id;
    private Long staffId;
    private String staffName;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Double systemCash;
    private Double systemTransfer;
    private Double actualCash;
    private Double discrepancy;
    private String notes;
    private ShiftHandoverStatus status;
}
