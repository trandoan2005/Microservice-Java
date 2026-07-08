package com.tranvandoan.field_service.service;

import com.tranvandoan.field_service.dto.ShiftHandoverDTO;
import com.tranvandoan.field_service.entity.ShiftHandover;
import com.tranvandoan.field_service.entity.User;
import com.tranvandoan.field_service.enums.PaymentMethod;
import com.tranvandoan.field_service.enums.ShiftHandoverStatus;
import com.tranvandoan.field_service.repository.PaymentRepository;
import com.tranvandoan.field_service.repository.ShiftHandoverRepository;
import com.tranvandoan.field_service.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ShiftHandoverService {

    @Autowired
    private ShiftHandoverRepository shiftHandoverRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private UserRepository userRepository;

    private ShiftHandoverDTO mapToDTO(ShiftHandover entity) {
        ShiftHandoverDTO dto = new ShiftHandoverDTO();
        dto.setId(entity.getId());
        dto.setStaffId(entity.getStaff().getId());
        dto.setStaffName(entity.getStaff().getFullName() != null ? entity.getStaff().getFullName() : entity.getStaff().getUsername());
        dto.setStartTime(entity.getStartTime());
        dto.setEndTime(entity.getEndTime());
        dto.setSystemCash(entity.getSystemCash());
        dto.setSystemTransfer(entity.getSystemTransfer());
        dto.setActualCash(entity.getActualCash());
        dto.setDiscrepancy(entity.getDiscrepancy());
        dto.setNotes(entity.getNotes());
        dto.setStatus(entity.getStatus());
        return dto;
    }

    public ShiftHandoverDTO getCurrentShift(String username) {
        User staff = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        ShiftHandover currentShift = shiftHandoverRepository.findFirstByStaffIdAndStatusOrderByStartTimeDesc(staff.getId(), ShiftHandoverStatus.OPEN)
                .orElse(null);
                
        if (currentShift != null) {
            // Update current amounts
            Double systemCash = paymentRepository.sumAmountSinceAndMethod(currentShift.getStartTime(), PaymentMethod.CASH);
            Double systemVietqr = paymentRepository.sumAmountSinceAndMethod(currentShift.getStartTime(), PaymentMethod.VIETQR);
            
            currentShift.setSystemCash(systemCash);
            currentShift.setSystemTransfer(systemVietqr);
            return mapToDTO(currentShift);
        }
        return null;
    }

    @Transactional
    public ShiftHandoverDTO startShift(String username) {
        User staff = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        ShiftHandover existing = shiftHandoverRepository.findFirstByStaffIdAndStatusOrderByStartTimeDesc(staff.getId(), ShiftHandoverStatus.OPEN)
                .orElse(null);
        if (existing != null) {
            throw new RuntimeException("Bạn đang có một ca làm việc chưa kết thúc!");
        }

        ShiftHandover newShift = new ShiftHandover();
        newShift.setStaff(staff);
        newShift.setStartTime(LocalDateTime.now());
        newShift.setStatus(ShiftHandoverStatus.OPEN);
        
        return mapToDTO(shiftHandoverRepository.save(newShift));
    }

    @Transactional
    public ShiftHandoverDTO closeShift(String username, Double actualCash, String notes) {
        User staff = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        ShiftHandover currentShift = shiftHandoverRepository.findFirstByStaffIdAndStatusOrderByStartTimeDesc(staff.getId(), ShiftHandoverStatus.OPEN)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy ca làm việc đang mở!"));

        Double systemCash = paymentRepository.sumAmountSinceAndMethod(currentShift.getStartTime(), PaymentMethod.CASH);
        Double systemVietqr = paymentRepository.sumAmountSinceAndMethod(currentShift.getStartTime(), PaymentMethod.VIETQR);

        currentShift.setSystemCash(systemCash);
        currentShift.setSystemTransfer(systemVietqr);
        currentShift.setActualCash(actualCash);
        currentShift.setDiscrepancy(actualCash - systemCash);
        currentShift.setNotes(notes);
        currentShift.setEndTime(LocalDateTime.now());
        currentShift.setStatus(ShiftHandoverStatus.COMPLETED);

        return mapToDTO(shiftHandoverRepository.save(currentShift));
    }

    public List<ShiftHandoverDTO> getHistory() {
        return shiftHandoverRepository.findAllByOrderByStartTimeDesc().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }
}
