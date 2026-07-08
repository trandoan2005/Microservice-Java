package com.tranvandoan.field_service.service;

import com.tranvandoan.field_service.entity.Amenity;
import com.tranvandoan.field_service.exception.ResourceNotFoundException;
import com.tranvandoan.field_service.repository.AmenityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AmenityService {

    private final AmenityRepository amenityRepository;

    public List<Amenity> getAllAmenities() {
        return amenityRepository.findAll();
    }

    @SuppressWarnings("null")
    public Amenity getAmenityById(Long id) {
        return amenityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Amenity not found with id: " + id));
    }

    @SuppressWarnings("null")
    public Amenity createAmenity(Amenity amenity) {
        return amenityRepository.save(amenity);
    }
}
