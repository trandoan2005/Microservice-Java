package com.tranvandoan.field_service.repository;

import com.tranvandoan.field_service.entity.SportField;
import com.tranvandoan.field_service.enums.FieldStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SportFieldRepository extends JpaRepository<SportField, Long> {
    List<SportField> findByFacilityIdAndStatus(Long facilityId, FieldStatus status);
}
