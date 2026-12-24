package com.fixlanka.service;

import com.fixlanka.dto.PublicTechnicianDto;
import com.fixlanka.dto.TechnicianApplicationRequest;
import com.fixlanka.dto.TechnicianApplicationResponse;
import com.fixlanka.dto.TechnicianWorkItemDto;
import com.fixlanka.dto.TechnicianWorkItemRequest;
import com.fixlanka.entity.ApplicationStatus;
import com.fixlanka.entity.ServiceJobStatus;
import com.fixlanka.entity.TechnicianApplication;
import com.fixlanka.entity.TechnicianWorkItem;
import com.fixlanka.entity.User;
import com.fixlanka.entity.JobReview;
import com.fixlanka.repository.JobReviewRepository;
import com.fixlanka.repository.ServiceJobRepository;
import com.fixlanka.repository.TechnicianApplicationRepository;
import com.fixlanka.repository.TechnicianWorkItemRepository;
import com.fixlanka.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class TechnicianService {

    private final TechnicianApplicationRepository applicationRepository;
    private final TechnicianWorkItemRepository workItemRepository;
    private final ServiceJobRepository serviceJobRepository;
    private final JobReviewRepository jobReviewRepository;
    private final UserRepository userRepository;

    public TechnicianService(
            TechnicianApplicationRepository applicationRepository,
            TechnicianWorkItemRepository workItemRepository,
            ServiceJobRepository serviceJobRepository,
            JobReviewRepository jobReviewRepository,
            UserRepository userRepository) {
        this.applicationRepository = applicationRepository;
        this.workItemRepository = workItemRepository;
        this.serviceJobRepository = serviceJobRepository;
        this.jobReviewRepository = jobReviewRepository;
        this.userRepository = userRepository;
    }

    public TechnicianApplicationResponse submitApplication(String userEmail, TechnicianApplicationRequest req) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        String cleanNic = req.nicNumber().trim().toUpperCase().replaceAll("\\s+", "");
        if (!cleanNic.matches("^([0-9]{9}[VX]|[0-9]{12})$")) {
            throw new IllegalArgumentException("Enter a valid Sri Lankan NIC number.");
        }

        String cleanedMobile = req.mobileNumber().replaceAll("[\\s\\-()]", "");
        if (cleanedMobile.startsWith("+94")) cleanedMobile = cleanedMobile.substring(3);
        else if (cleanedMobile.startsWith("0")) cleanedMobile = cleanedMobile.substring(1);
        if (!cleanedMobile.matches("^[1-9]\\d{8}$")) {
            throw new IllegalArgumentException("Enter a valid 9-digit Sri Lankan mobile number.");
        }
        String normalizedMobile = "+94" + cleanedMobile;

        TechnicianApplication app = new TechnicianApplication();
        app.setUser(user);
        app.setProfilePicture(req.profilePicture());
        app.setFullName(req.fullName().trim());
        app.setMobileNumber(normalizedMobile);
        app.setEmail(req.email().trim().toLowerCase());
        app.setNicNumber(cleanNic);

        app.setBusinessName(req.businessName().trim());
        app.setTechnicianPhoto(req.technicianPhoto());
        app.setExperienceYears(req.experienceYears());
        app.setDescription(req.description().trim());
        app.setSkills(req.skills().trim());

        app.setServiceCategories(new ArrayList<>(req.serviceCategories()));
        app.setSubcategories(req.subcategories() != null ? new ArrayList<>(req.subcategories()) : new ArrayList<>());
        app.setProvince(req.province().trim());
        app.setDistrict(req.district().trim());
        app.setCity(req.city() != null && !req.city().isBlank() ? req.city().trim() : null);
        app.setServiceAreas(req.serviceAreas() != null && !req.serviceAreas().isBlank() ? req.serviceAreas().trim() : null);
        app.setAvailability(req.availability().trim());

        app.setNicDocument(req.nicDocument());
        app.setCertificates(req.certificates() != null ? new ArrayList<>(req.certificates()) : new ArrayList<>());
        app.setWorkPhotos(req.workPhotos() != null ? new ArrayList<>(req.workPhotos()) : new ArrayList<>());
        app.setAcceptedTerms(true);
        app.setStatus(ApplicationStatus.PENDING);

        TechnicianApplication saved = applicationRepository.save(app);
        return TechnicianApplicationResponse.from(saved);
    }

    public Optional<TechnicianApplicationResponse> getMyApplication(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        return applicationRepository.findTopByUserOrderBySubmittedAtDesc(user)
                .map(TechnicianApplicationResponse::from);
    }

    public List<TechnicianWorkItemDto> getWorkHistory(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        return workItemRepository.findAllByUserOrderByCreatedAtDesc(user)
                .stream()
                .map(TechnicianWorkItemDto::from)
                .toList();
    }

    public TechnicianWorkItemDto addWorkItem(String userEmail, TechnicianWorkItemRequest req) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        TechnicianWorkItem item = new TechnicianWorkItem();
        item.setUser(user);
        item.setTitle(req.title().trim());
        item.setCategory(req.category().trim());
        item.setDistrict(req.district().trim());
        item.setTown(req.town() != null && !req.town().isBlank() ? req.town().trim() : null);
        item.setCompletedDate(
                req.completedDate() != null && !req.completedDate().isBlank()
                        ? req.completedDate().trim()
                        : LocalDate.now().toString()
        );
        item.setPhotoData(req.photoData() != null && !req.photoData().isBlank() ? req.photoData() : null);
        item.setNotes(req.notes() != null && !req.notes().isBlank() ? req.notes().trim() : null);

        return TechnicianWorkItemDto.from(workItemRepository.save(item));
    }

    @Transactional
    public void deleteWorkItem(String userEmail, Long itemId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        TechnicianWorkItem item = workItemRepository.findByIdAndUser(itemId, user)
                .orElseThrow(() -> new IllegalArgumentException("Work history record not found."));
        workItemRepository.delete(item);
    }

    @Transactional
    public void updateLiveLocation(String userEmail, Double lat, Double lng) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        user.setLiveLat(lat);
        user.setLiveLng(lng);
        user.setLocationUpdatedAt(Instant.now());
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public List<PublicTechnicianDto> getVerifiedDirectory(String category) {
        String filter = category == null ? "" : category.trim().toLowerCase();
        return applicationRepository.findAllByStatusOrderBySubmittedAtDesc(ApplicationStatus.APPROVED)
                .stream()
                .filter(app -> filter.isEmpty() || (app.getServiceCategories() != null
                        && app.getServiceCategories().stream().anyMatch(c -> c.equalsIgnoreCase(filter))))
                .map(app -> {
                    User u = app.getUser();
                    if (u == null) {
                        return PublicTechnicianDto.from(app, 0L, 0L, List.of(), 0.0, 0L);
                    }
                    long completedCount = serviceJobRepository.countByTechnicianAndStatus(u, ServiceJobStatus.COMPLETED);
                    long ongoingCount = serviceJobRepository.countByTechnicianAndStatus(u, ServiceJobStatus.ACCEPTED);
                    List<TechnicianWorkItemDto> works = new ArrayList<>();
                    var portfolioItems = workItemRepository.findAllByUserOrderByCreatedAtDesc(u);
                    for (TechnicianWorkItem item : portfolioItems) {
                        works.add(TechnicianWorkItemDto.from(item));
                    }
                    long portfolioCount = portfolioItems.size();
                    serviceJobRepository.findAllByTechnicianOrderByAcceptedAtDesc(u).stream()
                            .filter(job -> job.getStatus() == ServiceJobStatus.COMPLETED)
                            .forEach(job -> works.add(new TechnicianWorkItemDto(
                                    job.getId(),
                                    job.getTitle(),
                                    job.getCategory(),
                                    job.getDistrict(),
                                    job.getTown(),
                                    job.getCompletedAt() != null ? job.getCompletedAt().toString().substring(0, 10) : null,
                                    job.getWorkPhoto(),
                                    job.getDescription(),
                                    job.getCompletedAt() != null ? job.getCompletedAt() : job.getCreatedAt()
                            )));
                    List<JobReview> publishedReviews = jobReviewRepository.findByTechnicianIdAndStatus(u.getId(), "Published");
                    long reviewCount = publishedReviews.size();
                    double avgRating = reviewCount > 0
                            ? publishedReviews.stream().mapToInt(JobReview::getRating).average().orElse(0.0)
                            : 0.0;
                    return PublicTechnicianDto.from(app, completedCount + portfolioCount, ongoingCount, works, avgRating, reviewCount);
                })
                .toList();
    }
}
