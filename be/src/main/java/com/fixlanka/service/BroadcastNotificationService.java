package com.fixlanka.service;

import com.fixlanka.dto.BroadcastNotificationDto;
import com.fixlanka.dto.CreateBroadcastRequest;
import com.fixlanka.entity.AdminActivityLog;
import com.fixlanka.entity.ApplicationStatus;
import com.fixlanka.entity.BroadcastNotification;
import com.fixlanka.entity.User;
import com.fixlanka.entity.UserRole;
import com.fixlanka.repository.AdminActivityLogRepository;
import com.fixlanka.repository.BroadcastNotificationRepository;
import com.fixlanka.repository.TechnicianApplicationRepository;
import com.fixlanka.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BroadcastNotificationService {

    private final BroadcastNotificationRepository broadcastRepository;
    private final UserRepository userRepository;
    private final TechnicianApplicationRepository applicationRepository;
    private final AdminActivityLogRepository activityLogRepository;

    public BroadcastNotificationService(
            BroadcastNotificationRepository broadcastRepository,
            UserRepository userRepository,
            TechnicianApplicationRepository applicationRepository,
            AdminActivityLogRepository activityLogRepository) {
        this.broadcastRepository = broadcastRepository;
        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
        this.activityLogRepository = activityLogRepository;
    }

    @Transactional
    public BroadcastNotificationDto sendBroadcast(String adminEmail, CreateBroadcastRequest req) {
        String audience = normalizeAudience(req.audience());
        String title = req.title().trim();
        String message = req.message().trim();
        int recipientCount = countRecipients(audience);

        BroadcastNotification entity = new BroadcastNotification();
        entity.setAudience(audience);
        entity.setTitle(title);
        entity.setMessage(message);
        entity.setSenderEmail(adminEmail);
        entity.setRecipientCount(recipientCount);

        BroadcastNotification saved = broadcastRepository.save(entity);

        AdminActivityLog log = new AdminActivityLog();
        log.setActorEmail(adminEmail);
        log.setAction("SEND_NOTIFICATION");
        log.setTargetSummary(audience + " (" + recipientCount + " recipient" + (recipientCount == 1 ? "" : "s") + ")");
        log.setDetails(title);
        activityLogRepository.save(log);

        return BroadcastNotificationDto.from(saved);
    }

    @Transactional(readOnly = true)
    public List<BroadcastNotificationDto> listAllForAdmin() {
        return broadcastRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(BroadcastNotificationDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BroadcastNotificationDto> listForUser(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        boolean isTech = user.getRole() == UserRole.TECHNICIAN;
        boolean isCustomer = user.getRole() == UserRole.USER;
        boolean hasPendingApp = applicationRepository.existsByUserAndStatus(user, ApplicationStatus.PENDING);

        return broadcastRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .filter(b -> switch (b.getAudience()) {
                    case "All Users" -> isCustomer || isTech;
                    case "Verified Technicians" -> isTech;
                    case "Pending Technicians" -> hasPendingApp;
                    case "Customers Only" -> isCustomer;
                    default -> false;
                })
                .map(BroadcastNotificationDto::from)
                .toList();
    }

    @Transactional
    public void deleteBroadcast(Long id, String adminEmail) {
        BroadcastNotification existing = broadcastRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Broadcast notification not found."));
        String title = existing.getTitle();
        broadcastRepository.delete(existing);

        AdminActivityLog log = new AdminActivityLog();
        log.setActorEmail(adminEmail);
        log.setAction("DELETE_NOTIFICATION");
        log.setTargetSummary(existing.getAudience());
        log.setDetails("Deleted broadcast: " + title);
        activityLogRepository.save(log);
    }

    private String normalizeAudience(String raw) {
        String val = raw == null ? "" : raw.trim();
        return switch (val) {
            case "Verified Technicians" -> "Verified Technicians";
            case "Pending Technicians" -> "Pending Technicians";
            case "Customers Only" -> "Customers Only";
            default -> "All Users";
        };
    }

    private int countRecipients(String audience) {
        return switch (audience) {
            case "Verified Technicians" -> (int) userRepository.countByRole(UserRole.TECHNICIAN);
            case "Pending Technicians" -> (int) applicationRepository.countByStatus(ApplicationStatus.PENDING);
            case "Customers Only" -> (int) userRepository.countByRole(UserRole.USER);
            default -> (int) (userRepository.countByRole(UserRole.USER) + userRepository.countByRole(UserRole.TECHNICIAN));
        };
    }
}
