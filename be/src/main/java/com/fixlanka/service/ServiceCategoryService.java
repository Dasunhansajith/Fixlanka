package com.fixlanka.service;

import com.fixlanka.dto.CreateServiceCategoryRequest;
import com.fixlanka.dto.ServiceCategoryDto;
import com.fixlanka.entity.AdminActivityLog;
import com.fixlanka.entity.ServiceCategory;
import com.fixlanka.repository.AdminActivityLogRepository;
import com.fixlanka.repository.ServiceCategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class ServiceCategoryService {

    private record SeedItem(String slug, String name) {}

    private static final List<SeedItem> DEFAULT_CATEGORIES = List.of(
            new SeedItem("plumbing", "Plumbing"),
            new SeedItem("electrical", "Electrical Services"),
            new SeedItem("ac", "AC & Air Conditioning"),
            new SeedItem("carpentry", "Carpentry"),
            new SeedItem("painting", "Painting"),
            new SeedItem("masonry", "Masonry & Tiling"),
            new SeedItem("appliance", "Appliance Repair"),
            new SeedItem("construction", "Construction & Renovation"),
            new SeedItem("cleaning", "Cleaning Services"),
            new SeedItem("gardening", "Gardening & Landscaping"),
            new SeedItem("vehicle", "Vehicle Services"),
            new SeedItem("cctv", "CCTV & Security Systems")
    );

    private final ServiceCategoryRepository categoryRepository;
    private final AdminActivityLogRepository activityLogRepository;

    public ServiceCategoryService(
            ServiceCategoryRepository categoryRepository,
            AdminActivityLogRepository activityLogRepository) {
        this.categoryRepository = categoryRepository;
        this.activityLogRepository = activityLogRepository;
    }

    @Transactional
    public void seedDefaultsIfEmpty() {
        if (categoryRepository.count() > 0) {
            return;
        }
        int order = 1;
        for (SeedItem item : DEFAULT_CATEGORIES) {
            ServiceCategory cat = new ServiceCategory();
            cat.setSlug(item.slug());
            cat.setIconKey(item.slug());
            cat.setName(item.name());
            cat.setActive(true);
            cat.setSortOrder(order++);
            categoryRepository.save(cat);
        }
    }

    @Transactional(readOnly = true)
    public List<ServiceCategoryDto> listActiveCategories() {
        return categoryRepository.findByActiveTrueOrderBySortOrderAscIdAsc()
                .stream()
                .map(ServiceCategoryDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceCategoryDto> listAllCategories() {
        return categoryRepository.findAllByOrderBySortOrderAscIdAsc()
                .stream()
                .map(ServiceCategoryDto::from)
                .toList();
    }

    @Transactional
    public ServiceCategoryDto createCategory(CreateServiceCategoryRequest request, String adminEmail) {
        String trimmedName = request.name() != null ? request.name().trim() : "";
        if (trimmedName.isBlank()) {
            throw new IllegalArgumentException("Category name is required.");
        }
        if (categoryRepository.existsByNameIgnoreCase(trimmedName)) {
            throw new IllegalArgumentException("A service category with this name already exists.");
        }

        String baseSlug = trimmedName.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
        if (baseSlug.isBlank()) {
            baseSlug = "category";
        }
        if (baseSlug.length() > 60) {
            baseSlug = baseSlug.substring(0, 60);
        }
        String uniqueSlug = baseSlug;
        int suffix = 2;
        while (categoryRepository.existsBySlug(uniqueSlug)) {
            uniqueSlug = baseSlug + "-" + suffix++;
        }

        int maxSort = categoryRepository.findAllByOrderBySortOrderAscIdAsc()
                .stream()
                .mapToInt(ServiceCategory::getSortOrder)
                .max()
                .orElse(0);

        ServiceCategory cat = new ServiceCategory();
        cat.setSlug(uniqueSlug);
        cat.setName(trimmedName);
        cat.setIconData(request.iconData() != null && !request.iconData().isBlank()
                ? request.iconData().trim()
                : null);
        cat.setActive(request.active() == null || request.active());
        cat.setSortOrder(maxSort + 1);

        ServiceCategory saved = categoryRepository.save(cat);
        logAdminAction(adminEmail, "ADD_CATEGORY", saved.getName(), "Created service category #" + saved.getId());
        return ServiceCategoryDto.from(saved);
    }

    @Transactional
    public ServiceCategoryDto updateVisibility(Long id, boolean active, String adminEmail) {
        ServiceCategory cat = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Service category not found."));
        cat.setActive(active);
        ServiceCategory saved = categoryRepository.save(cat);
        logAdminAction(
                adminEmail,
                "TOGGLE_CATEGORY",
                saved.getName(),
                active ? "Set category visible (Active)" : "Set category hidden"
        );
        return ServiceCategoryDto.from(saved);
    }

    @Transactional
    public void deleteCategory(Long id, String adminEmail) {
        ServiceCategory cat = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Service category not found."));
        String name = cat.getName();
        categoryRepository.delete(cat);
        logAdminAction(adminEmail, "DELETE_CATEGORY", name, "Deleted service category #" + id);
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
