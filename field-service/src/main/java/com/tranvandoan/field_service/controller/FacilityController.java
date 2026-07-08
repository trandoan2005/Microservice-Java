package com.tranvandoan.field_service.controller;

import com.tranvandoan.field_service.dto.FacilityRequest;
import com.tranvandoan.field_service.dto.FacilityResponse;
import com.tranvandoan.field_service.entity.Facility;
import com.tranvandoan.field_service.repository.FacilityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/facilities")
public class FacilityController {

    @Autowired
    private FacilityRepository facilityRepository;

    @GetMapping
    public ResponseEntity<List<FacilityResponse>> getAllFacilities() {
        List<Facility> facilities = facilityRepository.findAll();
        List<FacilityResponse> response = facilities.stream().map(f -> new FacilityResponse(
                f.getId(),
                f.getName(),
                f.getAddress(),
                f.getArea(),
                f.getTier() != null ? f.getTier() : "STANDARD",
                f.getPhoneContact(),
                f.getOpenTime(),
                f.getCloseTime(),
                f.getStatus(),
                f.getLatitude(),
                f.getLongitude()
        )).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<?> createFacility(@RequestBody FacilityRequest request) {
        Facility facility = new Facility();
        facility.setName(request.getName());
        facility.setAddress(request.getAddress());
        facility.setArea(request.getArea());
        facility.setTier(request.getTier() != null ? request.getTier() : "STANDARD");
        facility.setPhoneContact(request.getPhoneContact());
        facility.setOpenTime(request.getOpenTime());
        facility.setCloseTime(request.getCloseTime());
        facility.setStatus(request.getStatus() != null ? request.getStatus() : "ACTIVE");
        facility.setLatitude(request.getLatitude());
        facility.setLongitude(request.getLongitude());

        facilityRepository.save(facility);
        return ResponseEntity.ok("Tạo cơ sở thành công!");
    }

    @PutMapping("/{id}")
    @SuppressWarnings("null")
    public ResponseEntity<?> updateFacility(@PathVariable Long id, @RequestBody FacilityRequest request) {
        Facility facility = facilityRepository.findById(id).orElse(null);
        if (facility == null) return ResponseEntity.badRequest().body("Không tìm thấy cơ sở!");

        facility.setName(request.getName());
        facility.setAddress(request.getAddress());
        facility.setArea(request.getArea());
        facility.setTier(request.getTier() != null ? request.getTier() : facility.getTier());
        facility.setPhoneContact(request.getPhoneContact());
        facility.setOpenTime(request.getOpenTime());
        facility.setCloseTime(request.getCloseTime());
        if (request.getStatus() != null) facility.setStatus(request.getStatus());
        if (request.getLatitude() != null) facility.setLatitude(request.getLatitude());
        if (request.getLongitude() != null) facility.setLongitude(request.getLongitude());

        facilityRepository.save(facility);
        return ResponseEntity.ok("Cập nhật cơ sở thành công!");
    }

    @DeleteMapping("/{id}")
    @SuppressWarnings("null")
    public ResponseEntity<?> deleteFacility(@PathVariable Long id) {
        if (!facilityRepository.existsById(id)) return ResponseEntity.badRequest().body("Không tìm thấy cơ sở!");
        try {
            facilityRepository.deleteById(id);
            return ResponseEntity.ok("Xóa cơ sở thành công!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Không thể xóa cơ sở này vì đang có dữ liệu liên quan!");
        }
    }
}
