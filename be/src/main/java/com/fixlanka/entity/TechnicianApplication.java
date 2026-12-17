package com.fixlanka.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "technician_applications")
public class TechnicianApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // Step 01 - Personal Details
    @Column(columnDefinition = "TEXT")
    private String profilePicture;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String mobileNumber;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String nicNumber;

    // Step 02 - Professional Details
    @Column(nullable = false)
    private String businessName;

    @Column(columnDefinition = "TEXT")
    private String technicianPhoto;

    @Column(nullable = false)
    private Integer experienceYears;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String skills;

    // Step 03 - Services & Location
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "technician_app_categories", joinColumns = @JoinColumn(name = "application_id"))
    @Column(name = "category")
    private List<String> serviceCategories = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "technician_app_subcategories", joinColumns = @JoinColumn(name = "application_id"))
    @Column(name = "subcategory")
    private List<String> subcategories = new ArrayList<>();

    @Column(nullable = false)
    private String province;

    @Column(nullable = false)
    private String district;

    private String city;

    @Column(columnDefinition = "TEXT")
    private String serviceAreas;

    @Column(nullable = false)
    private String availability;

    // Step 04 - Verification
    @Column(columnDefinition = "TEXT", nullable = false)
    private String nicDocument;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "technician_app_certificates", joinColumns = @JoinColumn(name = "application_id"))
    @Column(name = "certificate", columnDefinition = "TEXT")
    private List<String> certificates = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "technician_app_work_photos", joinColumns = @JoinColumn(name = "application_id"))
    @Column(name = "photo", columnDefinition = "TEXT")
    private List<String> workPhotos = new ArrayList<>();

    @Column(nullable = false)
    private boolean acceptedTerms = false;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ApplicationStatus status = ApplicationStatus.PENDING;

    @Column(nullable = false, updatable = false)
    private Instant submittedAt;

    @PrePersist
    protected void onCreate() {
        this.submittedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getProfilePicture() {
        return profilePicture;
    }

    public void setProfilePicture(String profilePicture) {
        this.profilePicture = profilePicture;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getMobileNumber() {
        return mobileNumber;
    }

    public void setMobileNumber(String mobileNumber) {
        this.mobileNumber = mobileNumber;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getNicNumber() {
        return nicNumber;
    }

    public void setNicNumber(String nicNumber) {
        this.nicNumber = nicNumber;
    }

    public String getBusinessName() {
        return businessName;
    }

    public void setBusinessName(String businessName) {
        this.businessName = businessName;
    }

    public String getTechnicianPhoto() {
        return technicianPhoto;
    }

    public void setTechnicianPhoto(String technicianPhoto) {
        this.technicianPhoto = technicianPhoto;
    }

    public Integer getExperienceYears() {
        return experienceYears;
    }

    public void setExperienceYears(Integer experienceYears) {
        this.experienceYears = experienceYears;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getSkills() {
        return skills;
    }

    public void setSkills(String skills) {
        this.skills = skills;
    }

    public List<String> getServiceCategories() {
        return serviceCategories;
    }

    public void setServiceCategories(List<String> serviceCategories) {
        this.serviceCategories = serviceCategories;
    }

    public List<String> getSubcategories() {
        return subcategories;
    }

    public void setSubcategories(List<String> subcategories) {
        this.subcategories = subcategories;
    }

    public String getProvince() {
        return province;
    }

    public void setProvince(String province) {
        this.province = province;
    }

    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getServiceAreas() {
        return serviceAreas;
    }

    public void setServiceAreas(String serviceAreas) {
        this.serviceAreas = serviceAreas;
    }

    public String getAvailability() {
        return availability;
    }

    public void setAvailability(String availability) {
        this.availability = availability;
    }

    public String getNicDocument() {
        return nicDocument;
    }

    public void setNicDocument(String nicDocument) {
        this.nicDocument = nicDocument;
    }

    public List<String> getCertificates() {
        return certificates;
    }

    public void setCertificates(List<String> certificates) {
        this.certificates = certificates;
    }

    public List<String> getWorkPhotos() {
        return workPhotos;
    }

    public void setWorkPhotos(List<String> workPhotos) {
        this.workPhotos = workPhotos;
    }

    public boolean isAcceptedTerms() {
        return acceptedTerms;
    }

    public void setAcceptedTerms(boolean acceptedTerms) {
        this.acceptedTerms = acceptedTerms;
    }

    public ApplicationStatus getStatus() {
        return status;
    }

    public void setStatus(ApplicationStatus status) {
        this.status = status;
    }

    public Instant getSubmittedAt() {
        return submittedAt;
    }
}
