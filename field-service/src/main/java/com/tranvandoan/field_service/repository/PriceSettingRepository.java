package com.tranvandoan.field_service.repository;

import com.tranvandoan.field_service.entity.PriceSetting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PriceSettingRepository extends JpaRepository<PriceSetting, Long> {
    List<PriceSetting> findByFieldTypeIdAndDayOfWeek(Long fieldTypeId, Integer dayOfWeek);
}
