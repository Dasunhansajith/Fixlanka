package com.fixlanka.dto;

import com.fixlanka.entity.BroadcastNotification;
import java.time.Instant;

public record BroadcastNotificationDto(
        Long id,
        String audience,
        String title,
        String message,
        String senderEmail,
        int recipientCount,
        Instant createdAt
) {
    public static BroadcastNotificationDto from(BroadcastNotification b) {
        return new BroadcastNotificationDto(
                b.getId(),
                b.getAudience(),
                b.getTitle(),
                b.getMessage(),
                b.getSenderEmail(),
                b.getRecipientCount(),
                b.getCreatedAt()
        );
    }
}
