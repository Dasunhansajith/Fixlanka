package com.fixlanka.dto;

import com.fixlanka.entity.ApplicationStatus;
import com.fixlanka.entity.TechnicianApplication;

import java.time.Instant;
import java.util.List;

public record TechnicianApplicationResponse(
    Long id,
    String fullName,
    String mobileNumber,
    String email,
    String nicNumber,
    String businessName,
    String technicianPhoto,
    Integer experienceYears,
    String description,
    String skills,
    List<String> serviceCategories,
    List<String> subcategories,
    String province,
    String district,
    String city,
    String serviceAreas,
    String availability,
    List<String> workPhotos,
    ApplicationStatus status,
    Instant submittedAt
) {
    public static TechnicianApplicationResponse from(TechnicianApplication app) {
        return new TechnicianApplicationResponse(
            app.getId(),
            app.getFullName(),
            app.getMobileNumber(),
            app.getEmail(),
            app.getNicNumber(),
            app.getBusinessName(),
            app.getTechnicianPhoto(),
            app.getExperienceYears(),
            app.getDescription(),
            app.getSkills(),
            app.getServiceCategories(),
            app.getSubcategories(),
            app.getProvince(),
            app.getDistrict(),
            app.getCity(),
            app.getServiceAreas(),
            app.getAvailability(),
            app.getWorkPhotos(),
            app.getStatus(),
            app.getSubmittedAt()
        );
    }
}
