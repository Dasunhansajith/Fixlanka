package com.fixlanka.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "service_jobs")
public class ServiceJob {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private User customer;

    @Column(nullable = false)
    private String customerName;

    private String customerPhone;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "technician_id")
    private User technician;

    private String technicianName;

    private String technicianPhone;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "target_technician_id")
    private User targetTechnician;

    private String targetTechnicianName;

    private Double customerLat;

    private Double customerLng;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String category;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String district;

    private String town;

    private String budgetLkr;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ServiceJobStatus status = ServiceJobStatus.OPEN;

    @Column(columnDefinition = "TEXT")
    private String workPhoto;

    @Column(columnDefinition = "TEXT")
    private String declinedByTechIds;

    private Instant acceptedAt;

    private Instant completedAt;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public User getCustomer() {
        return customer;
    }

    public void setCustomer(User customer) {
        this.customer = customer;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getCustomerPhone() {
        return customerPhone;
    }

    public void setCustomerPhone(String customerPhone) {
        this.customerPhone = customerPhone;
    }

    public User getTechnician() {
        return technician;
    }

    public void setTechnician(User technician) {
        this.technician = technician;
    }

    public String getTechnicianName() {
        return technicianName;
    }

    public void setTechnicianName(String technicianName) {
        this.technicianName = technicianName;
    }

    public String getTechnicianPhone() {
        return technicianPhone;
    }

    public void setTechnicianPhone(String technicianPhone) {
        this.technicianPhone = technicianPhone;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    public String getTown() {
        return town;
    }

    public void setTown(String town) {
        this.town = town;
    }

    public String getBudgetLkr() {
        return budgetLkr;
    }

    public void setBudgetLkr(String budgetLkr) {
        this.budgetLkr = budgetLkr;
    }

    public ServiceJobStatus getStatus() {
        return status;
    }

    public void setStatus(ServiceJobStatus status) {
        this.status = status;
    }

    public String getWorkPhoto() {
        return workPhoto;
    }

    public void setWorkPhoto(String workPhoto) {
        this.workPhoto = workPhoto;
    }

    public Instant getAcceptedAt() {
        return acceptedAt;
    }

    public void setAcceptedAt(Instant acceptedAt) {
        this.acceptedAt = acceptedAt;
    }

    public Instant getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(Instant completedAt) {
        this.completedAt = completedAt;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public User getTargetTechnician() {
        return targetTechnician;
    }

    public void setTargetTechnician(User targetTechnician) {
        this.targetTechnician = targetTechnician;
    }

    public String getTargetTechnicianName() {
        return targetTechnicianName;
    }

    public void setTargetTechnicianName(String targetTechnicianName) {
        this.targetTechnicianName = targetTechnicianName;
    }

    public Double getCustomerLat() {
        return customerLat;
    }

    public void setCustomerLat(Double customerLat) {
        this.customerLat = customerLat;
    }

    public Double getCustomerLng() {
        return customerLng;
    }

    public void setCustomerLng(Double customerLng) {
        this.customerLng = customerLng;
    }

    public boolean hasDeclinedTechnician(Long techId) {
        if (techId == null || declinedByTechIds == null || declinedByTechIds.isBlank()) {
            return false;
        }
        return declinedByTechIds.contains("," + techId + ",");
    }

    public void addDeclinedTechnician(Long techId) {
        if (techId == null) return;
        String token = "," + techId + ",";
        if (this.declinedByTechIds == null || this.declinedByTechIds.isBlank()) {
            this.declinedByTechIds = token;
        } else if (!this.declinedByTechIds.contains(token)) {
            this.declinedByTechIds = this.declinedByTechIds + techId + ",";
        }
    }
}
