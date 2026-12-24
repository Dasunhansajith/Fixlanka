package com.fixlanka.controller;

import com.fixlanka.dto.CreateDisputeRequest;
import com.fixlanka.dto.DisputePartyOptionDto;
import com.fixlanka.dto.DisputeReportDto;
import com.fixlanka.service.DisputeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/disputes")
public class DisputeController {

    private final DisputeService disputeService;

    public DisputeController(DisputeService disputeService) {
        this.disputeService = disputeService;
    }

    @GetMapping("/parties")
    public ResponseEntity<List<DisputePartyOptionDto>> searchParties(
            Authentication authentication,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q) {
        return ResponseEntity.ok(
                disputeService.searchParties(authentication.getName(), role, category, q)
        );
    }

    @GetMapping("/my")
    public ResponseEntity<List<DisputeReportDto>> myDisputes(Authentication authentication) {
        return ResponseEntity.ok(disputeService.listMyDisputes(authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<DisputeReportDto> createDispute(
            Authentication authentication,
            @Valid @RequestBody CreateDisputeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(disputeService.createDispute(authentication.getName(), request));
    }
}
