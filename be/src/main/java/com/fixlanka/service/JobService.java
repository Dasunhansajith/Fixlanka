package com.fixlanka.service;

import com.fixlanka.dto.CompleteJobRequest;
import com.fixlanka.dto.CreateJobRequest;
import com.fixlanka.dto.ServiceJobDto;
import com.fixlanka.entity.*;
import com.fixlanka.repository.AdminActivityLogRepository;
import com.fixlanka.repository.ServiceJobRepository;
import com.fixlanka.repository.TechnicianApplicationRepository;
import com.fixlanka.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;

@Service
public class JobService {

    private final ServiceJobRepository serviceJobRepository;
    private final TechnicianApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final AdminActivityLogRepository activityLogRepository;

    public JobService(
            ServiceJobRepository serviceJobRepository,
            TechnicianApplicationRepository applicationRepository,
            UserRepository userRepository,
            AdminActivityLogRepository activityLogRepository) {
        this.serviceJobRepository = serviceJobRepository;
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

        job.setStatus(ServiceJobStatus.COMPLETED);
        job.setCompletedAt(Instant.now());
        if (req != null && req.workPhoto() != null && !req.workPhoto().isBlank()) {
            job.setWorkPhoto(req.workPhoto());
        }

        return ServiceJobDto.from(serviceJobRepository.save(job));
    }
}
