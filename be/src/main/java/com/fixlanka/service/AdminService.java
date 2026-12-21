package com.fixlanka.service;

import com.fixlanka.dto.*;
import com.fixlanka.entity.*;
import com.fixlanka.repository.AdminActivityLogRepository;
import com.fixlanka.repository.JobMessageRepository;
import com.fixlanka.repository.ServiceJobRepository;
import com.fixlanka.repository.TechnicianApplicationRepository;
import com.fixlanka.repository.TechnicianWorkItemRepository;
import com.fixlanka.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final TechnicianApplicationRepository applicationRepository;
    private final TechnicianWorkItemRepository workItemRepository;
    private final ServiceJobRepository serviceJobRepository;
    private final JobMessageRepository jobMessageRepository;
    private final AdminActivityLogRepository activityLogRepository;

    public AdminService(
            UserRepository userRepository,
            TechnicianApplicationRepository applicationRepository,
            TechnicianWorkItemRepository workItemRepository,
            ServiceJobRepository serviceJobRepository,
            JobMessageRepository jobMessageRepository,
            AdminActivityLogRepository activityLogRepository) {
        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
        this.workItemRepository = workItemRepository;
        this.serviceJobRepository = serviceJobRepository;
        this.jobMessageRepository = jobMessageRepository;
        this.activityLogRepository = activityLogRepository;
    }

    @Transactional(readOnly = true)
    public AdminOverviewDto getOverview() {
        List<User> allUsers = userRepository.findAllByOrderByCreatedAtDesc();
        List<TechnicianApplication> allApps = applicationRepository.findAllByOrderBySubmittedAtDesc();

        long totalUsers = allUsers.size();
        long totalCustomers = userRepository.countByRole(UserRole.USER);
        long totalTechnicians = userRepository.countByRole(UserRole.TECHNICIAN);
        long totalAdmins = userRepository.countByRole(UserRole.ADMIN);

        long totalApplications = allApps.size();
        long pendingApplications = applicationRepository.countByStatus(ApplicationStatus.PENDING);
        long approvedApplications = applicationRepository.countByStatus(ApplicationStatus.APPROVED);
        long rejectedApplications = applicationRepository.countByStatus(ApplicationStatus.REJECTED);

        Map<String, Long> categoryCounts = new LinkedHashMap<>();
        Map<String, Long> approvedCategoryCounts = new LinkedHashMap<>();
        Map<String, Long> provinceCounts = new LinkedHashMap<>();

        for (TechnicianApplication app : allApps) {
            if (app.getServiceCategories() != null) {
                for (String cat : app.getServiceCategories()) {
                    categoryCounts.merge(cat, 1L, Long::sum);
                    if (app.getStatus() == ApplicationStatus.APPROVED) {
                        approvedCategoryCounts.merge(cat, 1L, Long::sum);
                    }
                }
            }
            if (app.getProvince() != null && !app.getProvince().isBlank()) {
                provinceCounts.merge(app.getProvince(), 1L, Long::sum);
            }
        }

        List<AdminUserDto> recentUsers = allUsers.stream()
                .limit(5)
                .map(AdminUserDto::from)
                .toList();

        List<AdminApplicationDto> recentApplications = allApps.stream()
                .limit(6)
                .map(AdminApplicationDto::from)
                .toList();

        return new AdminOverviewDto(
                totalUsers,
                totalCustomers,
                totalTechnicians,
                totalAdmins,
                totalApplications,
                pendingApplications,
                approvedApplications,
                rejectedApplications,
                categoryCounts,
                approvedCategoryCounts,
                provinceCounts,
                recentUsers,
                recentApplications
        );
    }

    public List<AdminUserDto> listUsers() {
        return userRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(AdminUserDto::from)
                .toList();
    }

    @Transactional
    public AdminUserDto updateUserRole(Long userId, UserRole newRole, String adminEmail) {
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        if (target.getEmail().equalsIgnoreCase(adminEmail) && newRole != UserRole.ADMIN) {
            throw new IllegalArgumentException("You cannot remove your own admin role.");
        }

        UserRole oldRole = target.getRole();
        target.setRole(newRole);
        User saved = userRepository.save(target);

        recordLog(
                adminEmail,
                "UPDATE_USER_ROLE",
                target.getFullName() + " (" + target.getEmail() + ")",
                "Changed role from " + oldRole + " to " + newRole
        );

        return AdminUserDto.from(saved);
    }

    @Transactional
    public void deleteUser(Long userId, String adminEmail) {
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        if (target.getEmail().equalsIgnoreCase(adminEmail) || target.getRole() == UserRole.ADMIN) {
            throw new IllegalArgumentException("Admin accounts cannot be deleted.");
        }

        for (ServiceJob job : serviceJobRepository.findAllByTechnicianOrderByAcceptedAtDesc(target)) {
            job.setTechnician(null);
            serviceJobRepository.save(job);
        }
        for (ServiceJob job : serviceJobRepository.findAllByTargetTechnician(target)) {
            job.setTargetTechnician(null);
            serviceJobRepository.save(job);
        }
        jobMessageRepository.deleteByJobCustomer(target);
        jobMessageRepository.deleteBySender(target);
        serviceJobRepository.deleteByCustomer(target);
        workItemRepository.deleteByUser(target);
        applicationRepository.deleteByUser(target);
        userRepository.delete(target);

        recordLog(
                adminEmail,
                "DELETE_USER",
                target.getFullName() + " (" + target.getEmail() + ")",
                "Removed user account and associated technician applications."
        );
    }

    @Transactional(readOnly = true)
    public List<AdminApplicationDto> listApplications() {
        return applicationRepository.findAllByOrderBySubmittedAtDesc()
                .stream()
                .map(AdminApplicationDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdminApplicationDto> listApprovedTechnicians() {
        return applicationRepository.findAllByStatusOrderBySubmittedAtDesc(ApplicationStatus.APPROVED)
                .stream()
                .map(AdminApplicationDto::from)
                .toList();
    }

    @Transactional
    public AdminApplicationDto updateApplicationStatus(Long appId, ApplicationStatus newStatus, String adminEmail) {
        TechnicianApplication app = applicationRepository.findById(appId)
                .orElseThrow(() -> new IllegalArgumentException("Technician application not found."));

        ApplicationStatus oldStatus = app.getStatus();
        app.setStatus(newStatus);
        TechnicianApplication saved = applicationRepository.save(app);

        User applicant = saved.getUser();
        if (applicant != null && applicant.getRole() != UserRole.ADMIN) {
            if (newStatus == ApplicationStatus.APPROVED) {
                applicant.setRole(UserRole.TECHNICIAN);
                userRepository.save(applicant);
            } else if (!applicationRepository.existsByUserAndStatus(applicant, ApplicationStatus.APPROVED)) {
                applicant.setRole(UserRole.USER);
                userRepository.save(applicant);
            }
        }

        recordLog(
                adminEmail,
                "APPLICATION_" + newStatus.name(),
                saved.getFullName() + " - " + saved.getBusinessName(),
                "Updated application #" + saved.getId() + " from " + oldStatus + " to " + newStatus
        );

        return AdminApplicationDto.from(saved);
    }

    @Transactional(readOnly = true)
    public List<ServiceJobDto> listAllJobs() {
        return serviceJobRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(ServiceJobDto::from)
                .toList();
    }

    public List<AdminActivityLog> listActivityLogs() {
        return activityLogRepository.findTop50ByOrderByCreatedAtDesc();
    }

    public AdminActivityLog recordLog(String actorEmail, String action, String targetSummary, String details) {
        AdminActivityLog log = new AdminActivityLog();
        log.setActorEmail(actorEmail);
        log.setAction(action);
        log.setTargetSummary(targetSummary);
        log.setDetails(details);
        return activityLogRepository.save(log);
    }
}
