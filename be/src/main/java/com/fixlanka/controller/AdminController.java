package com.fixlanka.controller;

import com.fixlanka.dto.*;
import com.fixlanka.entity.AdminActivityLog;
import com.fixlanka.service.AdminService;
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

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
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
}
