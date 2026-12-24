package com.fixlanka.dto;

import java.util.List;

public record DisputePartyOptionDto(
        Long userId,
        String fullName,
        String businessName,
        String role,
        List<String> categories,
        String district,
        String photo
) {}
