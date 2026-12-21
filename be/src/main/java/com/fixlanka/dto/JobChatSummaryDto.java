package com.fixlanka.dto;

import java.time.Instant;

public record JobChatSummaryDto(
    Long jobId,
    Long partnerId,
    String partnerName,
    String partnerPhoto,
    boolean partnerOnline,
    long unreadCount,
    String lastMessage,
    String lastSenderName,
    Instant lastMessageAt
) {}
