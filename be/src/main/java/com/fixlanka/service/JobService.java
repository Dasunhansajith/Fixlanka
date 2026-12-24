package com.fixlanka.service;

import com.fixlanka.dto.CompleteJobRequest;
import com.fixlanka.dto.CreateJobRequest;
import com.fixlanka.dto.JobChatSummaryDto;
import com.fixlanka.dto.JobMessageDto;
import com.fixlanka.dto.SendMessageRequest;
import com.fixlanka.dto.ServiceJobDto;
import com.fixlanka.entity.*;
import com.fixlanka.repository.AdminActivityLogRepository;
import com.fixlanka.repository.JobMessageRepository;
import com.fixlanka.repository.ServiceJobRepository;
import com.fixlanka.repository.TechnicianApplicationRepository;
import com.fixlanka.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class JobService {

    public static final int MAX_ONGOING_JOBS = 3;

    private final ServiceJobRepository serviceJobRepository;
    private final JobMessageRepository jobMessageRepository;
    private final TechnicianApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final AdminActivityLogRepository activityLogRepository;

    public JobService(
            ServiceJobRepository serviceJobRepository,
            JobMessageRepository jobMessageRepository,
            TechnicianApplicationRepository applicationRepository,
            UserRepository userRepository,
            AdminActivityLogRepository activityLogRepository) {
        this.serviceJobRepository = serviceJobRepository;
        this.jobMessageRepository = jobMessageRepository;
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
        this.activityLogRepository = activityLogRepository;
    }

    public ServiceJobDto createJob(String customerEmail, CreateJobRequest req) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        ServiceJob job = new ServiceJob();
        job.setCustomer(customer);
        job.setCustomerName(customer.getFullName());
        job.setCustomerPhone(customer.getMobileNumber());
        String category = req.category().trim();
        job.setCategory(category);
        job.setTitle(
                req.title() != null && !req.title().isBlank()
                        ? req.title().trim()
                        : category + " Service Request"
        );
        job.setDistrict(
                req.district() != null && !req.district().isBlank()
                        ? req.district().trim()
                        : (customer.getDistrict() != null ? customer.getDistrict() : "Sri Lanka")
        );
        job.setTown(req.town() != null && !req.town().isBlank() ? req.town().trim() : null);
        job.setCustomerLat(req.customerLat());
        job.setCustomerLng(req.customerLng());
        job.setBudgetLkr(req.budgetLkr() != null && !req.budgetLkr().isBlank() ? req.budgetLkr().trim() : null);
        job.setDescription(req.description() != null && !req.description().isBlank() ? req.description().trim() : null);
        job.setStatus(ServiceJobStatus.OPEN);

        TechnicianApplication targetApp = null;
        if (req.targetTechnicianId() != null) {
            targetApp = applicationRepository.findById(req.targetTechnicianId())
                    .orElseThrow(() -> new IllegalArgumentException("Selected technician not found."));
            if (targetApp.getUser() != null) {
                if (targetApp.getUser().getId().equals(customer.getId())) {
                    throw new IllegalArgumentException("You cannot request your own service.");
                }
                long techOngoing = serviceJobRepository.countByTechnicianAndStatus(
                        targetApp.getUser(), ServiceJobStatus.ACCEPTED);
                if (techOngoing >= MAX_ONGOING_JOBS) {
                    throw new IllegalArgumentException(
                            targetApp.getFullName() + " currently has " + MAX_ONGOING_JOBS
                                    + " ongoing jobs. They must complete at least 1 ongoing job before taking a new request.");
                }
                job.setTargetTechnician(targetApp.getUser());
                job.setTargetTechnicianName(targetApp.getFullName());
            }
            if (targetApp.getMobileNumber() != null && !targetApp.getMobileNumber().isBlank()) {
                job.setTechnicianPhone(targetApp.getMobileNumber());
            }
        }

        ServiceJob savedJob = serviceJobRepository.save(job);
        if (targetApp != null) {
            AdminActivityLog log = new AdminActivityLog();
            log.setActorEmail(customer.getEmail());
            log.setAction("TECHNICIAN_HIRED");
            log.setTargetSummary(
                    customer.getFullName() + " picked " + targetApp.getFullName()
                            + " (" + targetApp.getBusinessName() + ")"
            );
            log.setDetails(
                    "Service: " + category + " | Location: "
                            + (savedJob.getTown() != null ? savedJob.getTown() + ", " : "")
                            + savedJob.getDistrict()
            );
            activityLogRepository.save(log);
        }

        return ServiceJobDto.from(savedJob);
    }

    @Transactional(readOnly = true)
    public List<ServiceJobDto> getMyRequests(String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        return serviceJobRepository.findAllByCustomerOrderByCreatedAtDesc(customer)
                .stream()
                .map(ServiceJobDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceJobDto> getAvailableJobs(String techEmail) {
        User tech = techEmail != null ? userRepository.findByEmail(techEmail).orElse(null) : null;
        Long techId = tech != null ? tech.getId() : null;

        return serviceJobRepository.findAllByStatusOrderByCreatedAtDesc(ServiceJobStatus.OPEN)
                .stream()
                .filter(job -> job.getTargetTechnician() == null
                        || (techId != null && job.getTargetTechnician().getId().equals(techId)))
                .filter(job -> techId == null || !job.hasDeclinedTechnician(techId))
                .sorted(Comparator.comparing((ServiceJob j) -> j.getTargetTechnician() == null ? 1 : 0))
                .map(ServiceJobDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceJobDto> getMyAcceptedJobs(String techEmail) {
        User tech = userRepository.findByEmail(techEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        return serviceJobRepository.findAllByTechnicianOrderByAcceptedAtDesc(tech)
                .stream()
                .map(ServiceJobDto::from)
                .toList();
    }

    @Transactional
    public ServiceJobDto acceptJob(Long jobId, String techEmail) {
        User tech = userRepository.findByEmail(techEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        if (tech.getRole() != UserRole.TECHNICIAN && tech.getRole() != UserRole.ADMIN) {
            throw new IllegalArgumentException("Only verified technicians can accept service jobs.");
        }

        ServiceJob job = serviceJobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Service job not found."));
        if (job.getStatus() != ServiceJobStatus.OPEN) {
            throw new IllegalArgumentException("This job has already been accepted.");
        }

        long ongoingCount = serviceJobRepository.countByTechnicianAndStatus(tech, ServiceJobStatus.ACCEPTED);
        if (ongoingCount >= MAX_ONGOING_JOBS) {
            throw new IllegalArgumentException(
                    "Maximum limit of " + MAX_ONGOING_JOBS
                            + " ongoing jobs reached. Complete at least 1 ongoing work before accepting another job.");
        }

        job.setTechnician(tech);
        job.setTechnicianName(tech.getFullName());
        String techPhone = applicationRepository.findTopByUserOrderBySubmittedAtDesc(tech)
                .map(TechnicianApplication::getMobileNumber)
                .filter(p -> p != null && !p.isBlank())
                .orElse(tech.getMobileNumber());
        if (techPhone != null && !techPhone.isBlank()) {
            job.setTechnicianPhone(techPhone);
        }
        job.setStatus(ServiceJobStatus.ACCEPTED);
        job.setAcceptedAt(Instant.now());

        return ServiceJobDto.from(serviceJobRepository.save(job));
    }

    @Transactional
    public ServiceJobDto declineJob(Long jobId, String techEmail) {
        User tech = userRepository.findByEmail(techEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        if (tech.getRole() != UserRole.TECHNICIAN && tech.getRole() != UserRole.ADMIN) {
            throw new IllegalArgumentException("Only verified technicians can decline service jobs.");
        }
        ServiceJob job = serviceJobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Service job not found."));
        if (job.getTargetTechnician() != null && job.getTargetTechnician().getId().equals(tech.getId())) {
            job.setStatus(ServiceJobStatus.DECLINED);
        } else {
            job.addDeclinedTechnician(tech.getId());
        }
        return ServiceJobDto.from(serviceJobRepository.save(job));
    }

    @Transactional
    public ServiceJobDto completeJob(Long jobId, String techEmail, CompleteJobRequest req) {
        User tech = userRepository.findByEmail(techEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        ServiceJob job = serviceJobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Service job not found."));
        if (job.getTechnician() == null || !job.getTechnician().getId().equals(tech.getId())) {
            throw new IllegalArgumentException("You can only complete jobs you accepted.");
        }

        if (req == null || req.workPhoto() == null || req.workPhoto().isBlank()) {
            throw new IllegalArgumentException(
                    "Please upload a photo of the completed work before marking this job as completed.");
        }

        job.setStatus(ServiceJobStatus.COMPLETED);
        job.setCompletedAt(Instant.now());
        job.setWorkPhoto(req.workPhoto());

        return ServiceJobDto.from(serviceJobRepository.save(job));
    }

    private List<Long> resolvePairJobIds(ServiceJob baseJob) {
        User customer = baseJob.getCustomer();
        User tech = baseJob.getTechnician() != null ? baseJob.getTechnician() : baseJob.getTargetTechnician();
        if (customer == null || tech == null) {
            return List.of(baseJob.getId());
        }
        List<Long> pairIds = new ArrayList<>();
        for (ServiceJob j : serviceJobRepository.findAllByCustomerOrderByCreatedAtDesc(customer)) {
            User jTech = j.getTechnician() != null ? j.getTechnician() : j.getTargetTechnician();
            if (jTech != null && jTech.getId().equals(tech.getId())) {
                pairIds.add(j.getId());
            }
        }
        if (pairIds.isEmpty()) {
            pairIds.add(baseJob.getId());
        }
        return pairIds;
    }

    private String resolveUserChatPhoto(User partner, boolean partnerIsTech) {
        if (partner == null) return null;
        if (partnerIsTech) {
            var appOpt = applicationRepository.findTopByUserOrderBySubmittedAtDesc(partner);
            if (appOpt.isPresent()) {
                TechnicianApplication app = appOpt.get();
                if (app.getTechnicianPhoto() != null && !app.getTechnicianPhoto().isBlank()) {
                    return app.getTechnicianPhoto();
                }
                if (partner.getAvatarUrl() != null && !partner.getAvatarUrl().isBlank()) {
                    return partner.getAvatarUrl();
                }
                if (app.getProfilePicture() != null && !app.getProfilePicture().isBlank()) {
                    return app.getProfilePicture();
                }
            }
        }
        return partner.getAvatarUrl();
    }

    @Transactional
    public List<JobMessageDto> getJobMessages(Long jobId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        user.setLastActiveAt(Instant.now());
        userRepository.save(user);

        ServiceJob job = serviceJobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Service job not found."));
        ensureChatParticipant(job, user);

        List<Long> pairJobIds = resolvePairJobIds(job);
        List<JobMessage> messages = jobMessageRepository.findAllByJobIdInOrderByCreatedAtAsc(pairJobIds);
        List<JobMessage> unreadFromOther = new ArrayList<>();
        for (JobMessage m : messages) {
            if (!m.getSender().getId().equals(user.getId()) && !m.isSeenByRecipient()) {
                m.setSeenByRecipient(true);
                unreadFromOther.add(m);
            }
        }
        if (!unreadFromOther.isEmpty()) {
            jobMessageRepository.saveAll(unreadFromOther);
        }

        return messages.stream()
                .map(JobMessageDto::from)
                .toList();
    }

    @Transactional
    public List<JobChatSummaryDto> getChatSummaries(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        Instant now = Instant.now();
        user.setLastActiveAt(now);
        userRepository.save(user);

        Map<Long, ServiceJob> userJobs = new LinkedHashMap<>();
        for (ServiceJob j : serviceJobRepository.findAllByCustomerOrderByCreatedAtDesc(user)) {
            userJobs.put(j.getId(), j);
        }
        for (ServiceJob j : serviceJobRepository.findAllByTechnicianOrderByAcceptedAtDesc(user)) {
            userJobs.put(j.getId(), j);
        }
        for (ServiceJob j : serviceJobRepository.findAllByTargetTechnician(user)) {
            userJobs.put(j.getId(), j);
        }
        if (userJobs.isEmpty()) {
            return List.of();
        }

        List<Long> jobIds = new ArrayList<>(userJobs.keySet());
        List<JobMessage> allMessages = jobMessageRepository.findAllByJobIdInOrderByCreatedAtAsc(jobIds);

        Map<Long, List<JobMessage>> byJob = new LinkedHashMap<>();
        for (JobMessage m : allMessages) {
            byJob.computeIfAbsent(m.getJob().getId(), k -> new ArrayList<>()).add(m);
        }

        Instant onlineCutoff = now.minusSeconds(25);
        Map<Long, String> photoCache = new LinkedHashMap<>();
        List<JobChatSummaryDto> summaries = new ArrayList<>();
        for (ServiceJob j : userJobs.values()) {
            Long jobId = j.getId();
            boolean viewerIsCustomer = j.getCustomer() != null && j.getCustomer().getId().equals(user.getId());
            User partner = viewerIsCustomer
                    ? (j.getTechnician() != null ? j.getTechnician() : j.getTargetTechnician())
                    : j.getCustomer();
            boolean partnerIsTech = viewerIsCustomer;

            Long partnerId = partner != null ? partner.getId() : null;
            String partnerName = partner != null
                    ? partner.getFullName()
                    : (viewerIsCustomer ? (j.getTechnicianName() != null ? j.getTechnicianName() : j.getTargetTechnicianName()) : j.getCustomerName());
            String partnerPhoto = partnerId != null
                    ? photoCache.computeIfAbsent(partnerId, id -> resolveUserChatPhoto(partner, partnerIsTech))
                    : null;
            boolean partnerOnline = partner != null
                    && partner.getLastActiveAt() != null
                    && partner.getLastActiveAt().isAfter(onlineCutoff);

            List<JobMessage> msgs = byJob.getOrDefault(jobId, List.of());
            long unread = msgs.stream()
                    .filter(m -> !m.getSender().getId().equals(user.getId()) && !m.isSeenByRecipient())
                    .count();
            JobMessage last = msgs.isEmpty() ? null : msgs.get(msgs.size() - 1);
            String lastPreview = null;
            if (last != null) {
                if (last.getContent() != null && !last.getContent().isBlank()) {
                    lastPreview = last.getContent();
                } else if (last.getAttachmentType() != null && last.getAttachmentType().startsWith("image/")) {
                    lastPreview = "Photo attachment";
                } else if (last.getAttachmentName() != null && !last.getAttachmentName().isBlank()) {
                    lastPreview = "File: " + last.getAttachmentName();
                } else if (last.getAttachmentData() != null && !last.getAttachmentData().isBlank()) {
                    lastPreview = "Attachment";
                }
            }
            summaries.add(new JobChatSummaryDto(
                    jobId,
                    partnerId,
                    partnerName,
                    partnerPhoto,
                    partnerOnline,
                    unread,
                    lastPreview,
                    last != null ? last.getSenderName() : null,
                    last != null ? last.getCreatedAt() : null
            ));
        }
        return summaries;
    }

    @Transactional
    public JobMessageDto sendJobMessage(Long jobId, String userEmail, SendMessageRequest req) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        user.setLastActiveAt(Instant.now());
        userRepository.save(user);

        ServiceJob job = serviceJobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Service job not found."));
        ensureChatParticipant(job, user);

        String trimmed = req.content() != null ? req.content().trim() : "";
        boolean hasAttachment = req.attachmentData() != null && !req.attachmentData().isBlank();
        if (trimmed.isEmpty() && !hasAttachment) {
            throw new IllegalArgumentException("Message or attachment cannot be empty.");
        }

        JobMessage msg = new JobMessage();
        msg.setJob(job);
        msg.setSender(user);
        msg.setSenderName(user.getFullName());
        boolean isTechSender = job.getTechnician() != null && job.getTechnician().getId().equals(user.getId());
        msg.setSenderRole(isTechSender ? "TECHNICIAN" : "CUSTOMER");
        msg.setContent(trimmed);
        if (hasAttachment) {
            msg.setAttachmentName(req.attachmentName() != null && !req.attachmentName().isBlank()
                    ? req.attachmentName().trim() : "attachment");
            msg.setAttachmentType(req.attachmentType() != null && !req.attachmentType().isBlank()
                    ? req.attachmentType().trim() : "application/octet-stream");
            msg.setAttachmentData(req.attachmentData());
        }
        msg.setSeenByRecipient(false);

        return JobMessageDto.from(jobMessageRepository.save(msg));
    }

    private void ensureChatParticipant(ServiceJob job, User user) {
        if (user.getRole() == UserRole.ADMIN) return;
        Long uid = user.getId();
        boolean isCustomer = job.getCustomer() != null && job.getCustomer().getId().equals(uid);
        boolean isTech = job.getTechnician() != null && job.getTechnician().getId().equals(uid);
        boolean isTargetTech = job.getTargetTechnician() != null && job.getTargetTechnician().getId().equals(uid);
        if (!isCustomer && !isTech && !isTargetTech) {
            throw new IllegalArgumentException("You do not have access to this job chat.");
        }
    }
}
