package com.fixlanka.controller;

import com.fixlanka.dto.ServiceLocationDto;
import com.fixlanka.service.ServiceLocationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/locations")
public class ServiceLocationController {

    private final ServiceLocationService locationService;

    public ServiceLocationController(ServiceLocationService locationService) {
        this.locationService = locationService;
    }

    @GetMapping
    public ResponseEntity<List<ServiceLocationDto>> listActive() {
        return ResponseEntity.ok(locationService.listActive());
    }
}
