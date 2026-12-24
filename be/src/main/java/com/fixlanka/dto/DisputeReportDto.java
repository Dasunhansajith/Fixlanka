package com.fixlanka.dto;

import com.fixlanka.entity.DisputeReport;
import java.time.Instant;

public record DisputeReportDto(
        Long id,
        String code,
        Long reporterId,
        String reporterName,
        String reporterRole,
        Long customerId,
        String customerName,
        Long technicianId,
        String technicianName,
        String category,
        String issueSummary,
        String severity,
        String status,
        Instant createdAt,
        Instant updatedAt,
        Instant resolvedAt
) {
    public static DisputeReportDto from(DisputeReport d) {
        return new DisputeReportDto(
                d.getId(),
                "DSP-" + d.getId(),
                d.getReporterId(),
                d.getReporterName(),
                d.getReporterRole(),
                d.getCustomerId(),
                d.getCustomerName(),
                d.getTechnicianId(),
                d.getTechnicianName(),
                d.getCategory(),
                d.getIssueSummary(),
                d.getSeverity(),
                d.getStatus(),
                d.getCreatedAt(),
                d.getUpdatedAt(),
                d.getResolvedAt()
        );
    }
}
