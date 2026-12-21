package com.fixlanka.dto;

import com.fixlanka.entity.JobMessage;

import java.time.Instant;

public record JobMessageDto(
    Long id,
    Long jobId,
    Long senderId,
    String senderName,
    String senderRole,
    String content,
    String attachmentName,
    String attachmentType,
    String attachmentData,
    Instant createdAt
) {
    public static JobMessageDto from(JobMessage msg) {
        return new JobMessageDto(
            msg.getId(),
            msg.getJob().getId(),
            msg.getSender().getId(),
            msg.getSenderName(),
            msg.getSenderRole(),
            msg.getContent(),
            msg.getAttachmentName(),
            msg.getAttachmentType(),
            msg.getAttachmentData(),
            msg.getCreatedAt()
        );
    }
}
