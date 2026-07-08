package com.tranvandoan.field_service.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalTime;

@Entity
@Table(name = "cau_hinh_gia")
@Data
public class PriceSetting {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "loai_san_id")
    private FieldType fieldType;

    @Column(name = "ngay_trong_tuan")
    private Integer dayOfWeek; // 1-7 (Monday-Sunday)

    @Column(name = "gio_bat_dau")
    private LocalTime startTime;

    @Column(name = "gio_ket_thuc")
    private LocalTime endTime;

    @Column(name = "gia_khung_gio")
    private Double price; 
}