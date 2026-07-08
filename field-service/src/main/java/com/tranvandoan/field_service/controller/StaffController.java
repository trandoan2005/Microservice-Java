package com.tranvandoan.field_service.controller;

import com.tranvandoan.field_service.dto.StaffRequest;
import com.tranvandoan.field_service.dto.StaffResponse;
import com.tranvandoan.field_service.entity.Facility;
import com.tranvandoan.field_service.entity.Staff;
import com.tranvandoan.field_service.repository.FacilityRepository;
import com.tranvandoan.field_service.repository.StaffRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/staff")
@lombok.extern.slf4j.Slf4j
public class StaffController {

    @Autowired
    private StaffRepository staffRepository;

    @Autowired
    private FacilityRepository facilityRepository;

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<StaffResponse>> getAllStaff() {
        log.info(">>> Nhận yêu cầu lấy danh sách nhân sự...");
        List<Staff> staffList = staffRepository.findAll();
        List<StaffResponse> response = staffList.stream().map(s -> new StaffResponse(
                s.getId(),
                s.getFullName(),
                s.getPhone(),
                s.getPosition(),
                s.getStatus(),
                s.getFacility() != null ? s.getFacility().getId() : null,
                s.getFacility() != null ? s.getFacility().getName() : "N/A"
        )).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PostMapping
    @SuppressWarnings("null")
    public ResponseEntity<?> createStaff(@RequestBody StaffRequest request) {
        Staff staff = new Staff();
        staff.setFullName(request.getFullName());
        staff.setPhone(request.getPhone());
        staff.setPosition(request.getPosition());
        staff.setStatus(request.getStatus() != null ? request.getStatus() : "ON_DUTY");

        if (request.getFacilityId() != null) {
            Facility facility = facilityRepository.findById(request.getFacilityId()).orElse(null);
            staff.setFacility(facility);
        }

        staffRepository.save(staff);
        return ResponseEntity.ok("Thêm nhân viên thành công!");
    }

    @PutMapping("/{id}")
    @SuppressWarnings("null")
    public ResponseEntity<?> updateStaff(@PathVariable Long id, @RequestBody StaffRequest request) {
        Staff staff = staffRepository.findById(id).orElse(null);
        if (staff == null) return ResponseEntity.badRequest().body("Không tìm thấy nhân viên!");

        staff.setFullName(request.getFullName());
        staff.setPhone(request.getPhone());
        staff.setPosition(request.getPosition());
        if (request.getStatus() != null) staff.setStatus(request.getStatus());

        if (request.getFacilityId() != null) {
            Facility facility = facilityRepository.findById(request.getFacilityId()).orElse(null);
            staff.setFacility(facility);
        }

        staffRepository.save(staff);
        return ResponseEntity.ok("Cập nhật nhân viên thành công!");
    }

    @DeleteMapping("/{id}")
    @SuppressWarnings("null")
    public ResponseEntity<?> deleteStaff(@PathVariable Long id) {
        if (!staffRepository.existsById(id)) return ResponseEntity.badRequest().body("Không tìm thấy nhân viên!");
        staffRepository.deleteById(id);
        return ResponseEntity.ok("Xóa nhân viên thành công!");
    }
}