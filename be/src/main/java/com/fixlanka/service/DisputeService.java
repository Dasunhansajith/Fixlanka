package com.fixlanka.service;

import com.fixlanka.dto.CreateDisputeRequest;
import com.fixlanka.dto.DisputePartyOptionDto;
import com.fixlanka.dto.DisputeReportDto;
import com.fixlanka.entity.AdminActivityLog;
import com.fixlanka.entity.ApplicationStatus;
import com.fixlanka.entity.DisputeReport;
import com.fixlanka.entity.TechnicianApplication;
import com.fixlanka.entity.User;
import com.fixlanka.entity.UserRole;
import com.fixlanka.repository.AdminActivityLogRepository;
import com.fixlanka.repository.DisputeReportRepository;
import com.fixlanka.repository.TechnicianApplicationRepository;
import com.fixlanka.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class DisputeService {

    private final DisputeReportRepository disputeRepository;
    private final UserRepository userRepository;
    private final TechnicianApplicationRepository applicationRepository;
    private final AdminActivityLogRepository activityLogRepository;

    public DisputeService(
            DisputeReportRepository disputeRepository,
            UserRepository userRepository,
            TechnicianApplicationRepository applicationRepository,
            AdminActivityLogRepository activityLogRepository) {
        this.disputeRepository = disputeRepository;
        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
        this.activityLogRepository = activityLogRepository;
    }

    @Transactional(readOnly = true)
    public List<DisputePartyOptionDto> searchParties(
            String viewerEmail,
            String targetRole,
            String category,
            String query) {
        User viewer = userRepository.findByEmail(viewerEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        String roleFilter = targetRole == null ? "" : targetRole.trim().toUpperCase();
        String catFilter = category == null ? "" : category.trim().toLowerCase();
        String q = query == null ? "" : query.trim().toLowerCase();

        Map<Long, DisputePartyOptionDto> results = new LinkedHashMap<>();

        if (roleFilter.isEmpty() || "TECHNICIAN".equals(roleFilter)) {
            List<TechnicianApplication> approved =
                    applicationRepository.findAllByStatusOrderBySubmittedAtDesc(ApplicationStatus.APPROVED);
            for (TechnicianApplication app : approved) {
                User techUser = app.getUser();
                if (techUser == null || techUser.getId().equals(viewer.getId())) continue;
                List<String> cats = app.getServiceCategories() != null ? app.getServiceCategories() : List.of();
                if (!catFilter.isEmpty() && cats.stream().noneMatch(c -> c.equalsIgnoreCase(catFilter))) {
                    continue;
                }
                String fullName = firstNonBlank(techUser.getFullName(), app.getFullName());
                String district = firstNonBlank(techUser.getDistrict(), app.getDistrict());
                String business = app.getBusinessName() != null ? app.getBusinessName() : "";
                String skills = app.getSkills() != null ? app.getSkills() : "";
                if (!q.isEmpty() && !containsAny(q, fullName, business, district, techUser.getEmail(), skills, String.join(" ", cats))) {
                    continue;
                }
                String photo = firstNonBlank(app.getTechnicianPhoto(), techUser.getAvatarUrl(), app.getProfilePicture());
                results.putIfAbsent(techUser.getId(), new DisputePartyOptionDto(
                        techUser.getId(),
                        fullName,
                        business,
                        "TECHNICIAN",
                        cats,
                        district,
                        photo
                ));
            }
        }

        if (roleFilter.isEmpty() || "USER".equals(roleFilter) || "CUSTOMER".equals(roleFilter)) {
            if (catFilter.isEmpty()) {
                for (User u : userRepository.findAllByOrderByCreatedAtDesc()) {
                    if (u.getId().equals(viewer.getId())) continue;
                    if (u.getRole() != UserRole.USER) continue;
                    if (!q.isEmpty() && !containsAny(q, u.getFullName(), u.getEmail(), u.getDistrict())) {
                        continue;
                    }
                    results.putIfAbsent(u.getId(), new DisputePartyOptionDto(
                            u.getId(),
                            u.getFullName(),
                            "",
                            "USER",
                            List.of(),
                            u.getDistrict() != null ? u.getDistrict() : "",
                            u.getAvatarUrl()
                    ));
                }
            }
        }

        return new ArrayList<>(results.values()).stream().limit(25).toList();
    }

    @Transactional
    public DisputeReportDto createDispute(String reporterEmail, CreateDisputeRequest req) {
        User reporter = userRepository.findByEmail(reporterEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        String summary = req.issueSummary() != null ? req.issueSummary().trim() : "";
        if (summary.isBlank()) {
            throw new IllegalArgumentException("Issue summary is required.");
        }

        String severity = switch (req.severity() == null ? "medium" : req.severity().trim().toLowerCase()) {
            case "low" -> "Low";
            case "high" -> "High";
            default -> "Medium";
        };

        boolean reporterIsTech = reporter.getRole() == UserRole.TECHNICIAN;
        Long customerId = req.customerId() != null
                ? req.customerId()
                : (reporterIsTech ? null : reporter.getId());
        String customerName = firstNonBlank(
                req.customerName(),
                reporterIsTech ? "Customer" : reporter.getFullName()
        );
        Long techId = req.technicianId() != null
                ? req.technicianId()
                : (reporterIsTech ? reporter.getId() : null);
        String techName = firstNonBlank(
                req.technicianName(),
                reporterIsTech ? reporter.getFullName() : "Technician"
        );

        DisputeReport dispute = new DisputeReport();
        dispute.setReporterId(reporter.getId());
        dispute.setReporterName(reporter.getFullName());
        dispute.setReporterRole(reporter.getRole().name());
        dispute.setCustomerId(customerId);
        dispute.setCustomerName(customerName);
        dispute.setTechnicianId(techId);
        dispute.setTechnicianName(techName);
        dispute.setCategory(req.category() != null && !req.category().isBlank() ? req.category().trim() : "General");
        dispute.setIssueSummary(summary);
        dispute.setSeverity(severity);
        dispute.setStatus("Open");

        return DisputeReportDto.from(disputeRepository.save(dispute));
    }

    @Transactional(readOnly = true)
    public List<DisputeReportDto> listMyDisputes(String reporterEmail) {
        User reporter = userRepository.findByEmail(reporterEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        return disputeRepository.findByReporterIdOrderByCreatedAtDesc(reporter.getId())
                .stream()
                .map(DisputeReportDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<DisputeReportDto> listAllForAdmin() {
        return disputeRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(DisputeReportDto::from)
                .toList();
    }

    @Transactional
    public DisputeReportDto updateResolution(Long id, String status, String adminEmail) {
        String normalized = switch (status == null ? "open" : status.trim().toLowerCase()) {
            case "under review", "investigating" -> "Under Review";
            case "resolved" -> "Resolved";
            default -> "Open";
        };
        DisputeReport dispute = disputeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Dispute report not found."));
        Instant now = Instant.now();
        dispute.setStatus(normalized);
        dispute.setUpdatedAt(now);
        if ("Resolved".equals(normalized)) {
            dispute.setResolvedAt(now);
        } else {
            dispute.setResolvedAt(null);
        }
        DisputeReport saved = disputeRepository.save(dispute);

        AdminActivityLog log = new AdminActivityLog();
        log.setActorEmail(adminEmail);
        log.setAction("DISPUTE_UPDATE");
        log.setTargetSummary("DSP-" + saved.getId() + " (" + saved.getCustomerName() + " vs " + saved.getTechnicianName() + ")");
        log.setDetails("Updated dispute status to " + normalized);
        activityLogRepository.save(log);

        return DisputeReportDto.from(saved);
    }

    private static String firstNonBlank(String... values) {
        for (String v : values) {
            if (v != null && !v.isBlank()) return v.trim();
        }
        return "";
    }

    private static boolean containsAny(String q, String... values) {
        for (String v : values) {
            if (v != null && v.toLowerCase().contains(q)) return true;
        }
        return false;
    }
}
