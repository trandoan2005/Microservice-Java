package com.tranvandoan.field_service.repository;

import com.tranvandoan.field_service.entity.Staff;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StaffRepository extends JpaRepository<Staff, Long> {
    List<Staff> findByFacilityId(Long facilityId);
}
