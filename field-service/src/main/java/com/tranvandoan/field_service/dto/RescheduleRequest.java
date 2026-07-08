package com.tranvandoan.field_service.dto;

import java.time.LocalDate;

public class RescheduleRequest {
    private Long newFieldId;
    private LocalDate newDate;
    private String newStartTime;
    private String newEndTime;

    // Getters and Setters
    public Long getNewFieldId() {
        return newFieldId;
    }
    
    public void setNewFieldId(Long newFieldId) {
        this.newFieldId = newFieldId;
    }

    public LocalDate getNewDate() {
        return newDate;
    }
    
    public void setNewDate(LocalDate newDate) {
        this.newDate = newDate;
    }

    public String getNewStartTime() {
        return newStartTime;
    }

    public void setNewStartTime(String newStartTime) {
        this.newStartTime = newStartTime;
    }

    public String getNewEndTime() {
        return newEndTime;
    }

    public void setNewEndTime(String newEndTime) {
        this.newEndTime = newEndTime;
    }
}
