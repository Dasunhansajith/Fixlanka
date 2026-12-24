package com.fixlanka.controller;

import com.fixlanka.dto.*;
import com.fixlanka.entity.AdminActivityLog;
import com.fixlanka.service.AdminService;
import com.fixlanka.service.BroadcastNotificationService;
import com.fixlanka.service.DisputeService;
import com.fixlanka.service.JobReviewService;
import com.fixlanka.service.ServiceCategoryService;
import com.fixlanka.service.ServiceLocationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;
    private final ServiceCategoryService categoryService;
    private final ServiceLocationService locationService;
    private final JobReviewService reviewService;
    private final DisputeService disputeService;
    private final BroadcastNotificationService broadcastService;

    public AdminController(
            AdminService adminService,
            ServiceCategoryService categoryService,
            ServiceLocationService locationService,
            JobReviewService reviewService,
            DisputeService disputeService,
            BroadcastNotificationService broadcastService) {
        this.adminService = adminService;
        this.categoryService = categoryService;
        this.locationService = locationService;
        this.reviewService = reviewService;
        this.disputeService = disputeService;
        this.broadcastService = broadcastService;
    }

    @GetMapping("/overview")
    public ResponseEntity<AdminOverviewDto> overview() {
        return ResponseEntity.ok(adminService.getOverview());
    }

    @GetMapping("/users")
    public ResponseEntity<List<AdminUserDto>> users() {
        return ResponseEntity.ok(adminService.listUsers());
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<AdminUserDto> updateUserRole(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRoleRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(adminService.updateUserRole(id, request.role(), authentication.getName()));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Map<String, String>> deleteUser(
            @PathVariable Long id,
            Authentication authentication) {
        adminService.deleteUser(id, authentication.getName());
        return ResponseEntity.ok(Map.of("message", "User deleted successfully."));
    }

    @GetMapping("/applications")
    public ResponseEntity<List<AdminApplicationDto>> applications() {
        return ResponseEntity.ok(adminService.listApplications());
    }

    @PutMapping("/applications/{id}/status")
    public ResponseEntity<AdminApplicationDto> updateApplicationStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateApplicationStatusRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(
                adminService.updateApplicationStatus(id, request.status(), authentication.getName())
        );
    }

    @GetMapping("/technicians")
    public ResponseEntity<List<AdminApplicationDto>> technicians() {
        return ResponseEntity.ok(adminService.listApprovedTechnicians());
    }

    @GetMapping("/jobs")
    public ResponseEntity<List<ServiceJobDto>> jobs() {
        return ResponseEntity.ok(adminService.listAllJobs());
    }

    @GetMapping("/logs")
    public ResponseEntity<List<AdminActivityLog>> logs() {
        return ResponseEntity.ok(adminService.listActivityLogs());
    }

    @PostMapping("/logs")
    public ResponseEntity<AdminActivityLog> createLog(
            @Valid @RequestBody AdminLogRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(
                adminService.recordLog(
                        authentication.getName(),
                        request.action(),
                        request.targetSummary(),
                        request.details()
                )
        );
    }

    @GetMapping("/categories")
    public ResponseEntity<List<ServiceCategoryDto>> categories() {
        return ResponseEntity.ok(categoryService.listAllCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<ServiceCategoryDto> createCategory(
            @Valid @RequestBody CreateServiceCategoryRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(categoryService.createCategory(request, authentication.getName()));
    }

    @PatchMapping("/categories/{id}/visibility")
    public ResponseEntity<ServiceCategoryDto> updateCategoryVisibility(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body,
            Authentication authentication) {
        boolean active = body != null && Boolean.TRUE.equals(body.get("active"));
        return ResponseEntity.ok(categoryService.updateVisibility(id, active, authentication.getName()));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Map<String, String>> deleteCategory(
            @PathVariable Long id,
            Authentication authentication) {
        categoryService.deleteCategory(id, authentication.getName());
        return ResponseEntity.ok(Map.of("message", "Category deleted successfully."));
    }

    @GetMapping("/locations")
    public ResponseEntity<List<ServiceLocationDto>> locations() {
        return ResponseEntity.ok(locationService.listAll());
    }

    @PatchMapping("/locations/district/{id}/visibility")
    public ResponseEntity<ServiceLocationDto> updateDistrictVisibility(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body,
            Authentication authentication) {
        boolean active = body != null && Boolean.TRUE.equals(body.get("active"));
        return ResponseEntity.ok(locationService.updateDistrictVisibility(id, active, authentication.getName()));
    }

    @PatchMapping("/locations/province/visibility")
    public ResponseEntity<List<ServiceLocationDto>> updateProvinceVisibility(
            @RequestBody Map<String, Object> body,
            Authentication authentication) {
        String province = body != null && body.get("province") != null ? body.get("province").toString() : "";
        boolean active = body != null && Boolean.TRUE.equals(body.get("active"));
        return ResponseEntity.ok(locationService.updateProvinceVisibility(province, active, authentication.getName()));
    }

    @GetMapping("/reviews")
    public ResponseEntity<List<JobReviewDto>> reviews() {
        return ResponseEntity.ok(reviewService.listAllReviews());
    }

    @PatchMapping("/reviews/{id}/status")
    public ResponseEntity<JobReviewDto> updateReviewStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication authentication) {
        String status = body != null ? body.getOrDefault("status", "Published") : "Published";
        return ResponseEntity.ok(reviewService.updateReviewStatus(id, status, authentication.getName()));
    }

    @GetMapping("/disputes")
    public ResponseEntity<List<DisputeReportDto>> disputes() {
        return ResponseEntity.ok(disputeService.listAllForAdmin());
    }

    @PatchMapping("/disputes/{id}/resolution")
    public ResponseEntity<DisputeReportDto> updateDisputeResolution(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication authentication) {
        String status = body != null ? body.getOrDefault("status", "Open") : "Open";
        return ResponseEntity.ok(disputeService.updateResolution(id, status, authentication.getName()));
    }

    @GetMapping("/broadcasts")
    public ResponseEntity<List<BroadcastNotificationDto>> broadcasts() {
        return ResponseEntity.ok(broadcastService.listAllForAdmin());
    }

    @PostMapping("/broadcasts")
    public ResponseEntity<BroadcastNotificationDto> sendBroadcast(
            @Valid @RequestBody CreateBroadcastRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(broadcastService.sendBroadcast(authentication.getName(), request));
    }

    @DeleteMapping("/broadcasts/{id}")
    public ResponseEntity<Map<String, String>> deleteBroadcast(
            @PathVariable Long id,
            Authentication authentication) {
        broadcastService.deleteBroadcast(id, authentication.getName());
        return ResponseEntity.ok(Map.of("message", "Broadcast deleted successfully."));
    }
}
