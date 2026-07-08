package com.tranvandoan.field_service.service;

import com.tranvandoan.field_service.entity.Facility;
import com.tranvandoan.field_service.exception.ResourceNotFoundException;
import com.tranvandoan.field_service.repository.FacilityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FacilityService {

    private final FacilityRepository facilityRepository;

    public List<Facility> getAllFacilities() {
        return facilityRepository.findAll();
    }

    @SuppressWarnings("null")
    public Facility getFacilityById(Long id) {
        return facilityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Facility not found with id: " + id));
    }

    @SuppressWarnings("null")
    public Facility createFacility(Facility facility) {
        return facilityRepository.save(facility);
    }
}
