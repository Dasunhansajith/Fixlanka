package com.fixlanka.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateBroadcastRequest(
        @NotBlank(message = "Target audience is required.")
        @Size(max = 60)
        String audience,

        @NotBlank(message = "Notification title is required.")
        @Size(max = 180, message = "Title must be 180 characters or fewer.")
        String title,

        @NotBlank(message = "Notification message is required.")
        @Size(max = 1500, message = "Message must be 1500 characters or fewer.")
        String message
) {}
