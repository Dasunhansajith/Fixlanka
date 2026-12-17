package com.fixlanka.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateJobRequest(
    String title,
    @NotBlank(message = "Service category is required.") String category,
    String district,
    String town,
    String budgetLkr,
    String description,
    Long targetTechnicianId,
    Double customerLat,
    Double customerLng
) {}
