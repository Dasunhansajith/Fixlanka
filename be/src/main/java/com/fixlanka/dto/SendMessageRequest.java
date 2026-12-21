package com.fixlanka.dto;

import jakarta.validation.constraints.Size;

public record SendMessageRequest(
    @Size(max = 1000, message = "Message is too long (max 1000 characters).")
    String content,

    @Size(max = 255)
    String attachmentName,

    @Size(max = 120)
    String attachmentType,

    @Size(max = 8000000, message = "Attachment is too large (max ~5 MB).")
    String attachmentData
) {}
