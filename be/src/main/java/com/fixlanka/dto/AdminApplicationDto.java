package com.fixlanka.dto;

import com.fixlanka.entity.ApplicationStatus;
import com.fixlanka.entity.TechnicianApplication;
import com.fixlanka.entity.User;

import java.time.Instant;
import java.util.List;

public record AdminApplicationDto(
    Long id,
    Long userId,
    String profilePicture,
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
    String province,
    String district,
    String city,
    String availability,
    String nicDocument,
    List<String> certificates,
    List<String> workPhotos,
    ApplicationStatus status,
    Instant submittedAt
) {
    private static String pick(String primary, String fallback) {
        return primary != null && !primary.isBlank() ? primary : fallback;
    }

    public static AdminApplicationDto from(TechnicianApplication app) {
        User u = app.getUser();
        return new AdminApplicationDto(
            app.getId(),
            u != null ? u.getId() : null,
            pick(u != null ? u.getAvatarUrl() : null, app.getProfilePicture()),
            pick(u != null ? u.getFullName() : null, app.getFullName()),
            pick(u != null ? u.getMobileNumber() : null, app.getMobileNumber()),
            app.getEmail(),
            pick(u != null ? u.getNicNumber() : null, app.getNicNumber()),
            app.getBusinessName(),
            app.getTechnicianPhoto(),
            app.getExperienceYears(),
            app.getDescription(),
            app.getSkills(),
            app.getServiceCategories(),
            pick(u != null ? u.getProvince() : null, app.getProvince()),
            pick(u != null ? u.getDistrict() : null, app.getDistrict()),
            app.getCity(),
            app.getAvailability(),
            app.getNicDocument(),
            app.getCertificates(),
            app.getWorkPhotos(),
            app.getStatus(),
            app.getSubmittedAt()
        );
    }
}
