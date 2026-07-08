package com.tranvandoan.field_service.entity;

import com.tranvandoan.field_service.enums.Role;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "nguoi_dung")
@Data
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(nullable = false)
    private String password;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    private String phone;
    
    @Column(unique = true)
    private String email;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Column(columnDefinition = "LONGTEXT")
    private String avatar;

    @Column(name = "is_locked")
    private Boolean isLocked = false;
    
    public boolean isLocked() {
        return Boolean.TRUE.equals(isLocked);
    }

    public void setLocked(Boolean locked) {
        this.isLocked = locked;
    }
}
