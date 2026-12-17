package com.fixlanka.controller;

import com.fixlanka.dto.CompleteJobRequest;
import com.fixlanka.dto.CreateJobRequest;
import com.fixlanka.dto.ServiceJobDto;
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

    public JobController(JobService jobService) {
        this.jobService = jobService;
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
}
