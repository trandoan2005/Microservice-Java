package com.tranvandoan.field_service.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.tranvandoan.field_service.enums.ShiftHandoverStatus;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Table(name = "giao_ca")
@Data
public class ShiftHandover {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "nhan_vien_id", nullable = false)
    private User staff;

    @Column(name = "thoi_gian_bat_dau", nullable = false)
    private LocalDateTime startTime;

    @Column(name = "thoi_gian_ket_thuc")
    private LocalDateTime endTime;

    @Column(name = "tien_mat_he_thong")
    private Double systemCash = 0.0;

    @Column(name = "chuyen_khoan_he_thong")
    private Double systemTransfer = 0.0;

    @Column(name = "tien_mat_thuc_te")
    private Double actualCash = 0.0;

    @Column(name = "chenh_lech")
    private Double discrepancy = 0.0;

    @Column(name = "ghi_chu", columnDefinition = "TEXT")
    private String notes;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai")
    private ShiftHandoverStatus status = ShiftHandoverStatus.OPEN;
}
