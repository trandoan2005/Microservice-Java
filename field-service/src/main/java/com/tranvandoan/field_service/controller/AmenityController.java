package com.tranvandoan.field_service.controller;

import com.tranvandoan.field_service.entity.Amenity;
import com.tranvandoan.field_service.repository.AmenityRepository;
import com.tranvandoan.field_service.dto.AmenityRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/amenities")
public class AmenityController {

    @Autowired
    private AmenityRepository amenityRepository;

    @GetMapping
    public ResponseEntity<List<Amenity>> getAllAmenities() {
        return ResponseEntity.ok(amenityRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<?> createAmenity(@RequestBody AmenityRequest request) {
        Amenity amenity = new Amenity();
        amenity.setName(request.getName());

        amenityRepository.save(amenity);
        return ResponseEntity.ok("Tạo tiện ích thành công!");
    }

    @PutMapping("/{id}")
    @SuppressWarnings("null")
    public ResponseEntity<?> updateAmenity(@PathVariable Long id, @RequestBody AmenityRequest request) {
        Amenity amenity = amenityRepository.findById(id).orElse(null);
        if (amenity == null) {
            return ResponseEntity.badRequest().body("Không tìm thấy tiện ích!");
        }

        amenity.setName(request.getName());

        amenityRepository.save(amenity);
        return ResponseEntity.ok("Cập nhật tiện ích thành công!");
    }

    @DeleteMapping("/{id}")
    @SuppressWarnings("null")
    public ResponseEntity<?> deleteAmenity(@PathVariable Long id) {
        if (!amenityRepository.existsById(id)) {
            return ResponseEntity.badRequest().body("Không tìm thấy tiện ích!");
        }
        try {
            amenityRepository.deleteById(id);
            return ResponseEntity.ok("Xóa tiện ích thành công!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Không thể xóa tiện ích này vì đang có dữ liệu liên quan!");
        }
    }
}
