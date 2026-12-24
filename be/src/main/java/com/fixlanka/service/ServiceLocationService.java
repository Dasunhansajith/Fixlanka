package com.fixlanka.service;

import com.fixlanka.dto.ServiceLocationDto;
import com.fixlanka.entity.AdminActivityLog;
import com.fixlanka.entity.ServiceLocation;
import com.fixlanka.repository.AdminActivityLogRepository;
import com.fixlanka.repository.ServiceLocationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class ServiceLocationService {

    private static final List<Map.Entry<String, List<String>>> DEFAULT_LOCATIONS = List.of(
            Map.entry("Western", List.of("Colombo", "Gampaha", "Kalutara")),
            Map.entry("Central", List.of("Kandy", "Matale", "Nuwara Eliya")),
            Map.entry("Southern", List.of("Galle", "Matara", "Hambantota")),
            Map.entry("North Western", List.of("Kurunegala", "Puttalam")),
            Map.entry("Sabaragamuwa", List.of("Ratnapura", "Kegalle")),
            Map.entry("Uva", List.of("Badulla", "Monaragala")),
            Map.entry("North Central", List.of("Anuradhapura", "Polonnaruwa")),
            Map.entry("Eastern", List.of("Trincomalee", "Batticaloa", "Ampara")),
            Map.entry("Northern", List.of("Jaffna", "Kilinochchi", "Mannar", "Mullaitivu", "Vavuniya"))
    );

    private final ServiceLocationRepository locationRepository;
    private final AdminActivityLogRepository activityLogRepository;

    public ServiceLocationService(
            ServiceLocationRepository locationRepository,
            AdminActivityLogRepository activityLogRepository) {
        this.locationRepository = locationRepository;
        this.activityLogRepository = activityLogRepository;
    }

    @Transactional
    public void seedDefaultsIfEmpty() {
        if (locationRepository.count() > 0) {
            return;
        }
        int order = 1;
        for (var entry : DEFAULT_LOCATIONS) {
            String province = entry.getKey();
            for (String district : entry.getValue()) {
                ServiceLocation loc = new ServiceLocation();
                loc.setProvince(province);
                loc.setDistrict(district);
                loc.setActive(true);
                loc.setSortOrder(order++);
                locationRepository.save(loc);
            }
        }
    }

    @Transactional(readOnly = true)
    public List<ServiceLocationDto> listAll() {
        return locationRepository.findAllByOrderBySortOrderAscIdAsc()
                .stream()
                .map(ServiceLocationDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceLocationDto> listActive() {
        return locationRepository.findByActiveTrueOrderBySortOrderAscIdAsc()
                .stream()
                .map(ServiceLocationDto::from)
                .toList();
    }

    @Transactional
    public ServiceLocationDto updateDistrictVisibility(Long id, boolean active, String adminEmail) {
        ServiceLocation loc = locationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("District not found."));
        loc.setActive(active);
        ServiceLocation saved = locationRepository.save(loc);
        logAdminAction(
                adminEmail,
                "TOGGLE_DISTRICT",
                saved.getDistrict() + " (" + saved.getProvince() + ")",
                active ? "Activated district coverage" : "Deactivated district coverage"
        );
        return ServiceLocationDto.from(saved);
    }

    @Transactional
    public List<ServiceLocationDto> updateProvinceVisibility(String province, boolean active, String adminEmail) {
        if (province == null || province.isBlank()) {
            throw new IllegalArgumentException("Province is required.");
        }
        List<ServiceLocation> rows = locationRepository.findByProvinceIgnoreCaseOrderBySortOrderAscIdAsc(province.trim());
        if (rows.isEmpty()) {
            throw new IllegalArgumentException("Province not found: " + province);
        }
        rows.forEach(r -> r.setActive(active));
        List<ServiceLocation> saved = locationRepository.saveAll(rows);
        logAdminAction(
                adminEmail,
                "TOGGLE_PROVINCE",
                rows.get(0).getProvince() + " Province",
                active ? "Activated all districts in province" : "Deactivated all districts in province"
        );
        return saved.stream().map(ServiceLocationDto::from).toList();
    }

    private void logAdminAction(String actorEmail, String action, String targetSummary, String details) {
        AdminActivityLog log = new AdminActivityLog();
        log.setActorEmail(actorEmail);
        log.setAction(action);
        log.setTargetSummary(targetSummary);
        log.setDetails(details);
        activityLogRepository.save(log);
    }
}
