package com.fixlanka.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateDisputeRequest(
        Long customerId,
        @Size(max = 120) String customerName,
        Long technicianId,
        @Size(max = 120) String technicianName,
        @Size(max = 120) String category,
        @NotBlank(message = "Issue summary is required.")
        @Size(max = 1200, message = "Issue summary must be 1200 characters or fewer.")
        String issueSummary,
        @Size(max = 20) String severity
) {}
