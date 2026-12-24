package com.fixlanka.dto;

import com.fixlanka.entity.TechnicianApplication;
import com.fixlanka.entity.User;

import java.util.List;

public record PublicTechnicianDto(
    Long id,
    Long userId,
    String fullName,
    String businessName,
    String photo,
    Integer experienceYears,
    Double rating,
    long reviewCount,
    long completedJobs,
    long ongoingJobs,
    String description,
    String skills,
    List<String> serviceCategories,
    String province,
    String district,
    String city,
    String availability,
    String mobileNumber,
    Double liveLat,
    Double liveLng,
    List<String> workPhotos,
    List<TechnicianWorkItemDto> completedWorks
) {
    private static String pick(String primary, String fallback) {
        return primary != null && !primary.isBlank() ? primary : fallback;
    }

    public static PublicTechnicianDto from(
            TechnicianApplication app,
            long completedJobs,
            long ongoingJobs,
            List<TechnicianWorkItemDto> completedWorks,
            double averageRating,
            long reviewCount) {
        User u = app.getUser();
        String photo = app.getTechnicianPhoto() != null && !app.getTechnicianPhoto().isBlank()
                ? app.getTechnicianPhoto()
                : (u != null && u.getAvatarUrl() != null && !u.getAvatarUrl().isBlank()
                        ? u.getAvatarUrl()
                        : app.getProfilePicture());
        double roundedRating = reviewCount > 0 ? Math.round(averageRating * 10.0) / 10.0 : 0.0;
        return new PublicTechnicianDto(
            app.getId(),
            u != null ? u.getId() : null,
            pick(u != null ? u.getFullName() : null, app.getFullName()),
            app.getBusinessName(),
            photo,
            app.getExperienceYears(),
            roundedRating,
            reviewCount,
            completedJobs,
            ongoingJobs,
            app.getDescription(),
            app.getSkills(),
            app.getServiceCategories(),
            pick(u != null ? u.getProvince() : null, app.getProvince()),
            pick(u != null ? u.getDistrict() : null, app.getDistrict()),
            app.getCity(),
            app.getAvailability(),
            pick(u != null ? u.getMobileNumber() : null, app.getMobileNumber()),
            u != null ? u.getLiveLat() : null,
            u != null ? u.getLiveLng() : null,
            app.getWorkPhotos(),
            completedWorks != null ? completedWorks : List.of()
        );
    }
}
