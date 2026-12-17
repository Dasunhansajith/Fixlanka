package com.fixlanka.dto;

import jakarta.validation.constraints.NotBlank;

public record AdminLogRequest(
    @NotBlank String action,
    @NotBlank String targetSummary,
    String details
) {}
