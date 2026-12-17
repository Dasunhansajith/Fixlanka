package com.fixlanka.dto;

import com.fixlanka.entity.TechnicianWorkItem;

import java.time.Instant;

public record TechnicianWorkItemDto(
    Long id,
    String title,
    String category,
    String district,
    String town,
    String completedDate,
    String photoData,
    String notes,
    Instant createdAt
) {
    public static TechnicianWorkItemDto from(TechnicianWorkItem item) {
        return new TechnicianWorkItemDto(
            item.getId(),
            item.getTitle(),
            item.getCategory(),
            item.getDistrict(),
            item.getTown(),
            item.getCompletedDate(),
            item.getPhotoData(),
            item.getNotes(),
            item.getCreatedAt()
        );
    }
}
