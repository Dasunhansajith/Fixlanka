package com.fixlanka.dto;

import com.fixlanka.entity.AuthProvider;
import com.fixlanka.entity.User;
import com.fixlanka.entity.UserRole;

public record UserDto(
    Long id,
    String fullName,
    String mobileNumber,
    String email,
    AuthProvider provider,
    UserRole role,
    String avatarUrl,
    String province,
    String district,
    String nicNumber
) {
    public static UserDto from(User user) {
        return new UserDto(
            user.getId(),
            user.getFullName(),
            user.getMobileNumber(),
            user.getEmail(),
            user.getProvider(),
            user.getRole(),
            user.getAvatarUrl(),
            user.getProvince(),
            user.getDistrict(),
            user.getNicNumber()
        );
    }
}
