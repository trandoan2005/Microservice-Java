package com.tranvandoan.field_service.controller;

import com.tranvandoan.field_service.dto.FieldTypeRequest;
import com.tranvandoan.field_service.entity.FieldType;
import com.tranvandoan.field_service.repository.FieldTypeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/field-types")
public class FieldTypeController {

    @Autowired
    private FieldTypeRepository fieldTypeRepository;

    @GetMapping
    public ResponseEntity<List<FieldType>> getAllFieldTypes() {
        return ResponseEntity.ok(fieldTypeRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<?> createFieldType(@RequestBody FieldTypeRequest request) {
        FieldType fieldType = new FieldType();
        fieldType.setName(request.getName());
        fieldType.setDescription(request.getDescription());
        fieldType.setBasePrice(request.getBasePrice());

        fieldTypeRepository.save(fieldType);
        return ResponseEntity.ok("Tạo loại sân thành công!");
    }

    @PutMapping("/{id}")
    @SuppressWarnings("null")
    public ResponseEntity<?> updateFieldType(@PathVariable Long id, @RequestBody FieldTypeRequest request) {
        FieldType fieldType = fieldTypeRepository.findById(id).orElse(null);
        if (fieldType == null) {
            return ResponseEntity.badRequest().body("Không tìm thấy loại sân!");
        }

        fieldType.setName(request.getName());
        fieldType.setDescription(request.getDescription());
        fieldType.setBasePrice(request.getBasePrice());

        fieldTypeRepository.save(fieldType);
        return ResponseEntity.ok("Cập nhật loại sân thành công!");
    }

    @DeleteMapping("/{id}")
    @SuppressWarnings("null")
    public ResponseEntity<?> deleteFieldType(@PathVariable Long id) {
        if (!fieldTypeRepository.existsById(id)) {
            return ResponseEntity.badRequest().body("Không tìm thấy loại sân!");
        }
        try {
            fieldTypeRepository.deleteById(id);
            return ResponseEntity.ok("Xóa loại sân thành công!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Không thể xóa loại sân này vì đang có dữ liệu tương ứng!");
        }
    }
}
