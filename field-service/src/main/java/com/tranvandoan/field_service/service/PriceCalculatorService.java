package com.tranvandoan.field_service.service;

import com.tranvandoan.field_service.entity.FieldType;
import com.tranvandoan.field_service.entity.PriceSetting;
import com.tranvandoan.field_service.repository.PriceSettingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PriceCalculatorService {

    private final PriceSettingRepository priceSettingRepository;

    public Double calculatePrice(FieldType fieldType, LocalDate date, LocalTime startTime, LocalTime endTime) {
        int dayOfWeek = date.getDayOfWeek().getValue(); // 1 = Monday, 7 = Sunday
        
        List<PriceSetting> settings = priceSettingRepository.findByFieldTypeIdAndDayOfWeek(fieldType.getId(), dayOfWeek);
        
        Double hourlyRate = fieldType.getBasePrice();
        if (hourlyRate == null) {
            hourlyRate = 0.0;
        }
        
        for (PriceSetting setting : settings) {
            if ((startTime.equals(setting.getStartTime()) || startTime.isAfter(setting.getStartTime())) &&
                (endTime.equals(setting.getEndTime()) || endTime.isBefore(setting.getEndTime()))) {
                hourlyRate = setting.getPrice();
                break;
            }
        }
        
        long minutes = ChronoUnit.MINUTES.between(startTime, endTime);
        double hours = (double) minutes / 60.0;
        
        return hourlyRate * hours;
    }
}
