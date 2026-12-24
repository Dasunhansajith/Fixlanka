package com.fixlanka.controller;

import com.fixlanka.dto.BroadcastNotificationDto;
import com.fixlanka.service.BroadcastNotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class BroadcastController {

    private final BroadcastNotificationService broadcastService;

    public BroadcastController(BroadcastNotificationService broadcastService) {
        this.broadcastService = broadcastService;
    }

    @GetMapping("/broadcasts")
    public ResponseEntity<List<BroadcastNotificationDto>> myBroadcasts(Authentication authentication) {
        return ResponseEntity.ok(broadcastService.listForUser(authentication.getName()));
    }
}
