package com.tranvandoan.field_service.controller;

import com.tranvandoan.field_service.dto.SportFieldRequest;
import com.tranvandoan.field_service.dto.SportFieldResponse;
import com.tranvandoan.field_service.entity.Facility;
import com.tranvandoan.field_service.entity.FieldType;
import com.tranvandoan.field_service.entity.SportField;
import com.tranvandoan.field_service.enums.FieldStatus;
import com.tranvandoan.field_service.repository.FacilityRepository;
import com.tranvandoan.field_service.repository.FieldTypeRepository;
import com.tranvandoan.field_service.repository.SportFieldRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/fields")
public class SportFieldController {

    @Autowired
    private SportFieldRepository sportFieldRepository;

    @Autowired
    private FacilityRepository facilityRepository;

    @Autowired
    private FieldTypeRepository fieldTypeRepository;

    @Autowired
    private com.tranvandoan.field_service.repository.StaffRepository staffRepository;

    // Xem danh sách tất cả các sân
    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<SportFieldResponse>> getAllFields() {
        List<SportField> fields = sportFieldRepository.findAll();
        
        List<SportFieldResponse> responseList = fields.stream().map(field -> 
            new SportFieldResponse(
                field.getId(),
                field.getName(),
                field.getFacility() != null ? field.getFacility().getName() : "N/A",
                field.getFieldType() != null ? field.getFieldType().getName() : "N/A",
                field.getFieldType() != null ? field.getFieldType().getBasePrice() : 0.0,
                field.getManager() != null ? field.getManager().getId() : null,
                field.getManager() != null ? field.getManager().getFullName() : "Chưa phân công",
                field.getStatus() != null ? field.getStatus().name() : "N/A"
            )
        ).collect(Collectors.toList());

        return ResponseEntity.ok(responseList);
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<SportFieldResponse> getFieldById(@PathVariable Long id) {
        SportField field = sportFieldRepository.findById(id).orElse(null);
        if (field == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(new SportFieldResponse(
                field.getId(), field.getName(),
                field.getFacility() != null ? field.getFacility().getName() : "N/A",
                field.getFieldType() != null ? field.getFieldType().getName() : "N/A",
                field.getFieldType() != null ? field.getFieldType().getBasePrice() : 0.0,
                field.getManager() != null ? field.getManager().getId() : null,
                field.getManager() != null ? field.getManager().getFullName() : "Chưa phân công",
                field.getStatus() != null ? field.getStatus().name() : "N/A"
        ));
    }

    // Thêm một sân mới (yêu cầu điền tên, id cơ sở, id loại sân)
    @PostMapping
    @SuppressWarnings("null")
    public ResponseEntity<?> createField(@RequestBody SportFieldRequest request) {
        
        SportField field = new SportField();
        field.setName(request.getName());
        field.setStatus(FieldStatus.AVAILABLE);

        if (request.getFacilityId() != null) {
            Facility facility = facilityRepository.findById(request.getFacilityId()).orElse(null);
            field.setFacility(facility);
        }

        if (request.getFieldTypeId() != null) {
            FieldType fieldType = fieldTypeRepository.findById(request.getFieldTypeId()).orElse(null);
            field.setFieldType(fieldType);
        }

        if (request.getManagerId() != null) {
            com.tranvandoan.field_service.entity.Staff manager = staffRepository.findById(request.getManagerId()).orElse(null);
            field.setManager(manager);
        }

        sportFieldRepository.save(field);
        
        return ResponseEntity.ok("Tạo sân thành công!");
    }

    @Autowired
    private com.tranvandoan.field_service.service.FieldAvailabilityService availabilityService;

    // Lấy danh sách sân trống theo thời gian
    @GetMapping("/available")
    @Transactional(readOnly = true)
    public ResponseEntity<List<SportFieldResponse>> getAvailableFields(
            @RequestParam @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate date,
            @RequestParam @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.TIME) java.time.LocalTime startTime,
            @RequestParam @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.TIME) java.time.LocalTime endTime) {
        
        List<SportField> allFields = sportFieldRepository.findAll();
        List<SportFieldResponse> availableFields = allFields.stream()
                .filter(field -> availabilityService.isFieldAvailable(field, date, startTime, endTime))
                .map(field -> new SportFieldResponse(
                        field.getId(),
                        field.getName(),
                        field.getFacility() != null ? field.getFacility().getName() : "N/A",
                        field.getFieldType() != null ? field.getFieldType().getName() : "N/A",
                        field.getFieldType() != null ? field.getFieldType().getBasePrice() : 0.0,
                        field.getManager() != null ? field.getManager().getId() : null,
                        field.getManager() != null ? field.getManager().getFullName() : "N/A",
                        field.getStatus() != null ? field.getStatus().name() : "N/A"
                ))
                .collect(Collectors.toList());

        return ResponseEntity.ok(availableFields);
    }

    // Cập nhật sân
    @PutMapping("/{id}")
    @SuppressWarnings("null")
    public ResponseEntity<?> updateField(@PathVariable Long id, @RequestBody SportFieldRequest request) {
        SportField field = sportFieldRepository.findById(id).orElse(null);
        if (field == null) {
            return ResponseEntity.badRequest().body("Không tìm thấy sân!");
        }

        field.setName(request.getName());

        if (request.getFacilityId() != null) {
            Facility facility = facilityRepository.findById(request.getFacilityId()).orElse(null);
            field.setFacility(facility);
        }

        if (request.getFieldTypeId() != null) {
            FieldType fieldType = fieldTypeRepository.findById(request.getFieldTypeId()).orElse(null);
            field.setFieldType(fieldType);
        }

        if (request.getManagerId() != null) {
            com.tranvandoan.field_service.entity.Staff manager = staffRepository.findById(request.getManagerId()).orElse(null);
            field.setManager(manager);
        } else {
            field.setManager(null);
        }

        sportFieldRepository.save(field);
        return ResponseEntity.ok("Cập nhật sân thành công!");
    }

    // Xóa sân
    @DeleteMapping("/{id}")
    @SuppressWarnings("null")
    public ResponseEntity<?> deleteField(@PathVariable Long id) {
        if (!sportFieldRepository.existsById(id)) {
            return ResponseEntity.badRequest().body("Không tìm thấy sân!");
        }
        sportFieldRepository.deleteById(id);
        return ResponseEntity.ok("Xóa sân thành công!");
    }
}