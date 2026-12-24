package com.fixlanka.repository;

import com.fixlanka.entity.JobReview;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface JobReviewRepository extends JpaRepository<JobReview, Long> {
    List<JobReview> findAllByOrderByCreatedAtDesc();
    List<JobReview> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<JobReview> findByTechnicianIdAndStatus(Long technicianId, String status);
    Optional<JobReview> findByJobId(Long jobId);
    boolean existsByJobId(Long jobId);
}
