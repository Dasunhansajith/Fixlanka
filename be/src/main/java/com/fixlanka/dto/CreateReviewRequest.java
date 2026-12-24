package com.fixlanka.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public record CreateReviewRequest(
        @Min(value = 1, message = "Rating must be at least 1 star.")
        @Max(value = 5, message = "Rating cannot exceed 5 stars.")
        int rating,

        @Size(max = 1000, message = "Feedback must be 1000 characters or fewer.")
        String comment
) {}
