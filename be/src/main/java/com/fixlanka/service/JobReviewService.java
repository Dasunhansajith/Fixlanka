package com.fixlanka.service;

import com.fixlanka.dto.CreateReviewRequest;
import com.fixlanka.dto.JobReviewDto;
import com.fixlanka.entity.AdminActivityLog;
import com.fixlanka.entity.JobReview;
import com.fixlanka.entity.ServiceJob;
import com.fixlanka.entity.ServiceJobStatus;
import com.fixlanka.entity.User;
import com.fixlanka.repository.AdminActivityLogRepository;
import com.fixlanka.repository.JobReviewRepository;
import com.fixlanka.repository.ServiceJobRepository;
import com.fixlanka.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class JobReviewService {

    private final JobReviewRepository reviewRepository;
    private final ServiceJobRepository serviceJobRepository;
    private final UserRepository userRepository;
    private final AdminActivityLogRepository activityLogRepository;

    public JobReviewService(
            JobReviewRepository reviewRepository,
            ServiceJobRepository serviceJobRepository,
            UserRepository userRepository,
            AdminActivityLogRepository activityLogRepository) {
        this.reviewRepository = reviewRepository;
        this.serviceJobRepository = serviceJobRepository;
        this.userRepository = userRepository;
        this.activityLogRepository = activityLogRepository;
    }

    @Transactional
    public JobReviewDto submitReview(String userEmail, Long jobId, CreateReviewRequest request) {
        User customer = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        ServiceJob job = serviceJobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Service job not found."));

        if (job.getCustomer() == null || !job.getCustomer().getId().equals(customer.getId())) {
            throw new IllegalArgumentException("You can only review your own service requests.");
        }
        if (job.getStatus() != ServiceJobStatus.COMPLETED) {
            throw new IllegalArgumentException("You can submit a review only after the job is completed.");
        }
        if (reviewRepository.existsByJobId(jobId)) {
            throw new IllegalArgumentException("You have already reviewed this completed job.");
        }

        JobReview review = new JobReview();
        review.setJobId(job.getId());
        review.setCustomerId(customer.getId());
        review.setCustomerName(customer.getFullName() != null && !customer.getFullName().isBlank()
                ? customer.getFullName()
                : job.getCustomerName());
        review.setTechnicianId(job.getTechnician() != null ? job.getTechnician().getId() : null);
        String techName = job.getTechnicianName() != null && !job.getTechnicianName().isBlank()
                ? job.getTechnicianName()
                : (job.getTargetTechnicianName() != null ? job.getTargetTechnicianName() : "Technician");
        review.setTechnicianName(techName);
        review.setCategory(job.getCategory());
        review.setRating(request.rating());
        review.setComment(request.comment() != null ? request.comment().trim() : "");
        review.setStatus("Published");

        return JobReviewDto.from(reviewRepository.save(review));
    }

    @Transactional(readOnly = true)
    public List<JobReviewDto> listMyReviews(String userEmail) {
        User customer = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        return reviewRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId())
                .stream()
                .map(JobReviewDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public java.util.Map<String, Object> getTechnicianRatingSummary(String userEmail) {
        User tech = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        List<JobReview> published = reviewRepository.findByTechnicianIdAndStatus(tech.getId(), "Published");
        long count = published.size();
        double avg = count > 0
                ? published.stream().mapToInt(JobReview::getRating).average().orElse(0.0)
                : 0.0;
        double rounded = count > 0 ? Math.round(avg * 10.0) / 10.0 : 0.0;
        return java.util.Map.of("averageRating", rounded, "reviewCount", count);
    }

    @Transactional(readOnly = true)
    public List<JobReviewDto> listAllReviews() {
        return reviewRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(JobReviewDto::from)
                .toList();
    }

    @Transactional
    public JobReviewDto updateReviewStatus(Long reviewId, String status, String adminEmail) {
        String normalized = "Flagged".equalsIgnoreCase(status) ? "Flagged" : "Published";
        JobReview review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Review not found."));
        review.setStatus(normalized);
        JobReview saved = reviewRepository.save(review);

        AdminActivityLog log = new AdminActivityLog();
        log.setActorEmail(adminEmail);
        log.setAction("REVIEW_STATUS_UPDATE");
        log.setTargetSummary(saved.getTechnicianName() + " (#" + saved.getId() + ")");
        log.setDetails("Set review status to " + normalized);
        activityLogRepository.save(log);

        return JobReviewDto.from(saved);
    }
}
