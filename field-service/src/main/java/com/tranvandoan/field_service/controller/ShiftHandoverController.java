package com.tranvandoan.field_service.controller;

import com.tranvandoan.field_service.dto.ShiftHandoverDTO;
import com.tranvandoan.field_service.service.ShiftHandoverService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shifts")
public class ShiftHandoverController {

    @Autowired
    private ShiftHandoverService shiftHandoverService;

    private String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("Unauthorized");
        }
        return authentication.getName();
    }

    @GetMapping("/current")
    public ResponseEntity<ShiftHandoverDTO> getCurrentShift() {
        try {
            ShiftHandoverDTO shift = shiftHandoverService.getCurrentShift(getCurrentUsername());
            return ResponseEntity.ok(shift);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/start")
    public ResponseEntity<?> startShift() {
        try {
            ShiftHandoverDTO shift = shiftHandoverService.startShift(getCurrentUsername());
            return ResponseEntity.ok(shift);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/close")
    public ResponseEntity<?> closeShift(@RequestBody Map<String, Object> body) {
        try {
            Double actualCash = Double.valueOf(body.getOrDefault("actualCash", 0).toString());
            String notes = (String) body.getOrDefault("notes", "");
            
            ShiftHandoverDTO shift = shiftHandoverService.closeShift(getCurrentUsername(), actualCash, notes);
            return ResponseEntity.ok(shift);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<List<ShiftHandoverDTO>> getHistory() {
        return ResponseEntity.ok(shiftHandoverService.getHistory());
    }
}
