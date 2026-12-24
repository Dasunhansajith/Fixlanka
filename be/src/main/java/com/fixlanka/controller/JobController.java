package com.fixlanka.controller;

import com.fixlanka.dto.CompleteJobRequest;
import com.fixlanka.dto.CreateJobRequest;
import com.fixlanka.dto.CreateReviewRequest;
import com.fixlanka.dto.JobChatSummaryDto;
import com.fixlanka.dto.JobMessageDto;
import com.fixlanka.dto.JobReviewDto;
import com.fixlanka.dto.SendMessageRequest;
import com.fixlanka.dto.ServiceJobDto;
import com.fixlanka.service.JobReviewService;
import com.fixlanka.service.JobService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;
    private final JobReviewService reviewService;

    public JobController(JobService jobService, JobReviewService reviewService) {
        this.jobService = jobService;
        this.reviewService = reviewService;
    }

    @PostMapping
    public ResponseEntity<ServiceJobDto> createJob(
            Authentication authentication,
            @Valid @RequestBody CreateJobRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(jobService.createJob(authentication.getName(), request));
    }

    @GetMapping("/my-requests")
    public ResponseEntity<List<ServiceJobDto>> myRequests(Authentication authentication) {
        return ResponseEntity.ok(jobService.getMyRequests(authentication.getName()));
    }

    @GetMapping("/available")
    public ResponseEntity<List<ServiceJobDto>> availableJobs(Authentication authentication) {
        return ResponseEntity.ok(jobService.getAvailableJobs(authentication.getName()));
    }

    @GetMapping("/my-accepted")
    public ResponseEntity<List<ServiceJobDto>> myAcceptedJobs(Authentication authentication) {
        return ResponseEntity.ok(jobService.getMyAcceptedJobs(authentication.getName()));
    }

    @PostMapping("/{id}/accept")
    public ResponseEntity<ServiceJobDto> acceptJob(
            @PathVariable Long id,
            Authentication authentication) {
        return ResponseEntity.ok(jobService.acceptJob(id, authentication.getName()));
    }

    @PostMapping("/{id}/decline")
    public ResponseEntity<ServiceJobDto> declineJob(
            @PathVariable Long id,
            Authentication authentication) {
        return ResponseEntity.ok(jobService.declineJob(id, authentication.getName()));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<ServiceJobDto> completeJob(
            @PathVariable Long id,
            Authentication authentication,
            @RequestBody(required = false) CompleteJobRequest request) {
        return ResponseEntity.ok(jobService.completeJob(id, authentication.getName(), request));
    }

    @GetMapping("/messages/summary")
    public ResponseEntity<List<JobChatSummaryDto>> getChatSummaries(Authentication authentication) {
        return ResponseEntity.ok(jobService.getChatSummaries(authentication.getName()));
    }

    @GetMapping("/{id}/messages")
    public ResponseEntity<List<JobMessageDto>> getMessages(
            @PathVariable Long id,
            Authentication authentication) {
        return ResponseEntity.ok(jobService.getJobMessages(id, authentication.getName()));
    }

    @PostMapping("/{id}/messages")
    public ResponseEntity<JobMessageDto> sendMessage(
            @PathVariable Long id,
            Authentication authentication,
            @Valid @RequestBody SendMessageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(jobService.sendJobMessage(id, authentication.getName(), request));
    }

    @GetMapping("/my-reviews")
    public ResponseEntity<List<JobReviewDto>> myReviews(Authentication authentication) {
        return ResponseEntity.ok(reviewService.listMyReviews(authentication.getName()));
    }

    @GetMapping("/my-rating-summary")
    public ResponseEntity<java.util.Map<String, Object>> myRatingSummary(Authentication authentication) {
        return ResponseEntity.ok(reviewService.getTechnicianRatingSummary(authentication.getName()));
    }

    @PostMapping("/{id}/review")
    public ResponseEntity<JobReviewDto> submitReview(
            @PathVariable Long id,
            Authentication authentication,
            @Valid @RequestBody CreateReviewRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reviewService.submitReview(authentication.getName(), id, request));
    }
}
