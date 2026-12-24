package com.fixlanka.dto;

import com.fixlanka.entity.JobReview;
import java.time.Instant;

public record JobReviewDto(
        Long id,
        Long jobId,
        Long customerId,
        String customerName,
        Long technicianId,
        String technicianName,
        String category,
        int rating,
        String comment,
        String status,
        Instant createdAt
) {
    public static JobReviewDto from(JobReview r) {
        return new JobReviewDto(
                r.getId(),
                r.getJobId(),
                r.getCustomerId(),
                r.getCustomerName(),
                r.getTechnicianId(),
                r.getTechnicianName(),
                r.getCategory(),
                r.getRating(),
                r.getComment(),
                r.getStatus(),
                r.getCreatedAt()
        );
    }
}
