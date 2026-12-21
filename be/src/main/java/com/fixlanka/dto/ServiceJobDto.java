package com.fixlanka.dto;

import com.fixlanka.entity.ServiceJob;
import com.fixlanka.entity.ServiceJobStatus;

import java.time.Instant;

public record ServiceJobDto(
    Long id,
    Long customerId,
    String customerName,
    String customerEmail,
    String customerPhone,
    Long technicianId,
    String technicianName,
    String technicianPhone,
    Long targetTechnicianId,
    String targetTechnicianName,
    String targetTechnicianEmail,
    String title,
    String category,
    String description,
    String district,
    String town,
    Double customerLat,
    Double customerLng,
    String budgetLkr,
    ServiceJobStatus status,
    String workPhoto,
    Instant acceptedAt,
    Instant completedAt,
    Instant createdAt
) {
    public static ServiceJobDto from(ServiceJob job) {
        String resolvedTechPhone = null;
        if (job.getTechnician() != null && job.getTechnician().getMobileNumber() != null
                && !job.getTechnician().getMobileNumber().isBlank()) {
            resolvedTechPhone = job.getTechnician().getMobileNumber();
        } else if (job.getTargetTechnician() != null && job.getTargetTechnician().getMobileNumber() != null
                && !job.getTargetTechnician().getMobileNumber().isBlank()) {
            resolvedTechPhone = job.getTargetTechnician().getMobileNumber();
        } else {
            resolvedTechPhone = job.getTechnicianPhone();
        }
        String resolvedCustomerPhone = job.getCustomer() != null && job.getCustomer().getMobileNumber() != null
                && !job.getCustomer().getMobileNumber().isBlank()
                ? job.getCustomer().getMobileNumber()
                : job.getCustomerPhone();
        return new ServiceJobDto(
            job.getId(),
            job.getCustomer() != null ? job.getCustomer().getId() : null,
            job.getCustomerName(),
            job.getCustomer() != null ? job.getCustomer().getEmail() : null,
            resolvedCustomerPhone,
            job.getTechnician() != null ? job.getTechnician().getId() : null,
            job.getTechnicianName(),
            resolvedTechPhone,
            job.getTargetTechnician() != null ? job.getTargetTechnician().getId() : null,
            job.getTargetTechnicianName(),
            job.getTargetTechnician() != null ? job.getTargetTechnician().getEmail() : null,
            job.getTitle(),
            job.getCategory(),
            job.getDescription(),
            job.getDistrict(),
            job.getTown(),
            job.getCustomerLat(),
            job.getCustomerLng(),
            job.getBudgetLkr(),
            job.getStatus(),
            job.getWorkPhoto(),
            job.getAcceptedAt(),
            job.getCompletedAt(),
            job.getCreatedAt()
        );
    }
}
