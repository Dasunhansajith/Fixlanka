package com.fixlanka.controller;

import com.fixlanka.dto.LiveLocationRequest;
import com.fixlanka.dto.PublicTechnicianDto;
import com.fixlanka.dto.TechnicianApplicationRequest;
import com.fixlanka.dto.TechnicianApplicationResponse;
import com.fixlanka.dto.TechnicianWorkItemDto;
import com.fixlanka.dto.TechnicianWorkItemRequest;
import com.fixlanka.service.TechnicianService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/technician")
public class TechnicianController {

    private final TechnicianService technicianService;

    public TechnicianController(TechnicianService technicianService) {
        this.technicianService = technicianService;
    }

    @PostMapping("/apply")
    public ResponseEntity<TechnicianApplicationResponse> apply(
            Authentication authentication,
            @Valid @RequestBody TechnicianApplicationRequest request) {
        TechnicianApplicationResponse response = technicianService.submitApplication(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/my-application")
    public ResponseEntity<TechnicianApplicationResponse> myApplication(Authentication authentication) {
        return technicianService.getMyApplication(authentication.getName())
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @GetMapping("/work-history")
    public ResponseEntity<List<TechnicianWorkItemDto>> workHistory(Authentication authentication) {
        return ResponseEntity.ok(technicianService.getWorkHistory(authentication.getName()));
    }

    @PostMapping("/work-history")
    public ResponseEntity<TechnicianWorkItemDto> addWorkHistory(
            Authentication authentication,
            @Valid @RequestBody TechnicianWorkItemRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(technicianService.addWorkItem(authentication.getName(), request));
    }

    @DeleteMapping("/work-history/{id}")
    public ResponseEntity<Map<String, String>> deleteWorkHistory(
            Authentication authentication,
            @PathVariable Long id) {
        technicianService.deleteWorkItem(authentication.getName(), id);
        return ResponseEntity.ok(Map.of("message", "Work history item removed."));
    }

    @PutMapping("/live-location")
    public ResponseEntity<Map<String, String>> updateLiveLocation(
            Authentication authentication,
            @Valid @RequestBody LiveLocationRequest request) {
        technicianService.updateLiveLocation(authentication.getName(), request.lat(), request.lng());
        return ResponseEntity.ok(Map.of("message", "Live location synced."));
    }

    @GetMapping("/directory")
    public ResponseEntity<List<PublicTechnicianDto>> directory(
            @RequestParam(required = false) String category) {
        return ResponseEntity.ok(technicianService.getVerifiedDirectory(category));
    }
}
