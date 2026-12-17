package com.fixlanka.dto;

import com.fixlanka.entity.AuthProvider;
import com.fixlanka.entity.User;
import com.fixlanka.entity.UserRole;

import java.time.Instant;

public record AdminUserDto(
    Long id,
    String fullName,
    String mobileNumber,
    String email,
    AuthProvider provider,
    UserRole role,
    String province,
    String district,
    String nicNumber,
    String avatarUrl,
    Instant createdAt
) {
    public static AdminUserDto from(User user) {
        return new AdminUserDto(
            user.getId(),
            user.getFullName(),
            user.getMobileNumber(),
            user.getEmail(),
            user.getProvider(),
            user.getRole(),
            user.getProvince(),
            user.getDistrict(),
            user.getNicNumber(),
            user.getAvatarUrl(),
            user.getCreatedAt()
        );
    }
}
