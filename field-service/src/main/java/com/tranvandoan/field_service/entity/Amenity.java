package com.tranvandoan.field_service.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.util.List;

@Entity
@Table(name = "tien_ich")
@Data  
public class Amenity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ten_tien_ich", nullable = false)
    private String name; // Ví dụ: Bãi đỗ xe, Căn tin, Trọng tài, Áo pitch

    @com.fasterxml.jackson.annotation.JsonIgnore
    @ManyToMany
    @JoinTable(name = "co_so_tien_ich", joinColumns = @JoinColumn(name = "tien_ich_id"), inverseJoinColumns = @JoinColumn(name = "co_so_id"))
    private List<Facility> facilities;
}
