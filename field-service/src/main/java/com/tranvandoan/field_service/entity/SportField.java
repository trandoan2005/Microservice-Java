package com.tranvandoan.field_service.entity;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import com.tranvandoan.field_service.enums.FieldStatus;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Table(name = "san_the_thao")
@Data
public class SportField {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ten_san", nullable = false)
    private String name; // Ví dụ: Sân A1

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "co_so_id")
    private Facility facility;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "loai_san_id")
    private FieldType fieldType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "nhan_vien_id")
    private Staff manager;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai")
    private FieldStatus status;
}

