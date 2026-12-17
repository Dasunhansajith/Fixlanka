package com.fixlanka.dto;

import jakarta.validation.constraints.*;
import java.util.List;

public record TechnicianApplicationRequest(
    String profilePicture,

    @NotBlank(message = "Full name is required")
    String fullName,

    @NotBlank(message = "Mobile number is required")
    String mobileNumber,

    @NotBlank(message = "Email address is required")
    @Email(message = "Enter a valid email address")
    String email,

    @NotBlank(message = "NIC number is required")
    String nicNumber,

    @NotBlank(message = "Business or service name is required")
    String businessName,

    String technicianPhoto,

    @NotNull(message = "Experience in years is required")
    @Min(value = 0, message = "Experience cannot be negative")
    Integer experienceYears,

    @NotBlank(message = "Professional description is required")
    String description,

    @NotBlank(message = "Skills and qualifications are required")
    String skills,

    @NotEmpty(message = "Select at least one service category")
    List<String> serviceCategories,

    List<String> subcategories,

    @NotBlank(message = "Province is required")
    String province,

    @NotBlank(message = "District is required")
    String district,

    String city,

    String serviceAreas,

    @NotBlank(message = "Availability is required")
    String availability,

    @NotBlank(message = "NIC / identity document upload is required")
    String nicDocument,

    List<String> certificates,

    List<String> workPhotos,

    @AssertTrue(message = "You must agree to the Terms & Conditions")
    boolean acceptedTerms
) {}
