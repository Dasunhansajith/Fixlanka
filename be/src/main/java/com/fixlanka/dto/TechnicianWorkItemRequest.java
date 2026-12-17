package com.fixlanka.dto;

import jakarta.validation.constraints.NotBlank;

public record TechnicianWorkItemRequest(
    @NotBlank(message = "Job title is required.") String title,
    @NotBlank(message = "Service category is required.") String category,
    @NotBlank(message = "District is required.") String district,
    String town,
    String completedDate,
    String photoData,
    String notes
) {}
