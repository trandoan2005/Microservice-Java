package com.tranvandoan.field_service.repository;

import com.tranvandoan.field_service.entity.ShiftHandover;
import com.tranvandoan.field_service.enums.ShiftHandoverStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ShiftHandoverRepository extends JpaRepository<ShiftHandover, Long> {
    Optional<ShiftHandover> findFirstByStaffIdAndStatusOrderByStartTimeDesc(Long staffId, ShiftHandoverStatus status);
    
    List<ShiftHandover> findAllByOrderByStartTimeDesc();
}
