package com.fixlanka.dto;

import jakarta.validation.constraints.NotBlank;

public record UpdateProfileRequest(
    @NotBlank(message = "Full name is required")
    String fullName,

    String mobileNumber,
    String province,
    String district,
    String nicNumber,
    String avatarUrl
) {}
