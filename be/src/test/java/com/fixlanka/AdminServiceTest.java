package com.fixlanka;

import com.fixlanka.dto.CreateJobRequest;
import com.fixlanka.dto.CreateServiceCategoryRequest;
import com.fixlanka.dto.LoginRequest;
import com.fixlanka.dto.RegisterRequest;
import com.fixlanka.dto.TechnicianApplicationRequest;
import com.fixlanka.dto.UpdateProfileRequest;
import com.fixlanka.entity.ApplicationStatus;
import com.fixlanka.entity.UserRole;
import com.fixlanka.service.AdminService;
import com.fixlanka.service.AuthService;
import com.fixlanka.service.JobService;
import com.fixlanka.service.ServiceCategoryService;
import com.fixlanka.service.ServiceLocationService;
import com.fixlanka.service.TechnicianService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class AdminServiceTest {

    @Autowired
    private AuthService authService;

    @Autowired
    private TechnicianService technicianService;

    @Autowired
    private AdminService adminService;

    @Autowired
    private JobService jobService;

    @Autowired
    private ServiceCategoryService categoryService;

    @Autowired
    private ServiceLocationService locationService;

    @Test
    void adminSeededAndCanApproveTechnicianApplication() {
        var adminLogin = authService.login(new LoginRequest("adminfixlanka@gmail.com", "fix123"));
        assertEquals(UserRole.ADMIN, adminLogin.user().role());

        var applicant = authService.register(new RegisterRequest(
                "Ruwan Fernando",
                "774455667",
                "ruwan.tech@fixlanka.lk",
                "secret123",
                "secret123",
                true
        ));

        var app = technicianService.submitApplication("ruwan.tech@fixlanka.lk", new TechnicianApplicationRequest(
                null,
                "Ruwan Fernando",
                "774455667",
                "ruwan.tech@fixlanka.lk",
                "199412345678",
                "Ruwan Electricals",
                null,
                5,
                "Licensed residential electrician.",
                "Wiring, DB Panel, Lighting",
                List.of("Electrical Services"),
                List.of(),
                "Western",
                "Colombo",
                "Maharagama",
                null,
                "Mon-Sat (08:00 AM - 06:00 PM)",
                "nic.jpg::data:image/jpeg;base64,NICDATA",
                List.of(),
                List.of(),
                true
        ));

        var approved = adminService.updateApplicationStatus(app.id(), ApplicationStatus.APPROVED, "adminfixlanka@gmail.com");
        assertEquals(ApplicationStatus.APPROVED, approved.status());

        var updatedApplicant = authService.getCurrentUser("ruwan.tech@fixlanka.lk");
        assertEquals(UserRole.TECHNICIAN, updatedApplicant.role());

        var logs = adminService.listActivityLogs();
        assertFalse(logs.isEmpty());
        assertEquals("APPLICATION_APPROVED", logs.get(0).getAction());

        var overview = adminService.getOverview();
        assertTrue(overview.approvedCategoryCounts().getOrDefault("Electrical Services", 0L) >= 1L);

        var hireRecord = jobService.createJob("adminfixlanka@gmail.com", new CreateJobRequest(
                "Electrical Services Request",
                "Electrical Services",
                "Colombo",
                "Maharagama",
                null,
                null,
                app.id(),
                6.85,
                79.92
        ));
        var adminJobs = adminService.listAllJobs();
        assertTrue(adminJobs.stream().anyMatch(j ->
                j.id().equals(hireRecord.id())
                        && "adminfixlanka@gmail.com".equals(j.customerEmail())
                        && "ruwan.tech@fixlanka.lk".equals(j.targetTechnicianEmail())));
        assertEquals("TECHNICIAN_HIRED", adminService.listActivityLogs().get(0).getAction());

        // Updating profile in My Profile syncs phone & NIC to Admin applications & public directory
        authService.updateProfile("ruwan.tech@fixlanka.lk", new UpdateProfileRequest(
                "Ruwan Fernando Updated",
                "779998888",
                "Western",
                "Gampaha",
                "199499998888",
                null
        ));
        var syncedApp = adminService.listApplications().stream()
                .filter(a -> a.id().equals(app.id()))
                .findFirst()
                .orElseThrow();
        assertEquals("+94779998888", syncedApp.mobileNumber());
        assertEquals("199499998888", syncedApp.nicNumber());
        assertEquals("Ruwan Fernando Updated", syncedApp.fullName());
    }

    @Test
    void adminCanAddHideAndDeleteServiceCategories() {
        var created = categoryService.createCategory(
                new CreateServiceCategoryRequest(
                        "Solar Panel Repair",
                        "data:image/jpeg;base64,SOLARICON",
                        true
                ),
                "adminfixlanka@gmail.com"
        );
        assertTrue(created.active());
        assertTrue(categoryService.listActiveCategories().stream()
                .anyMatch(c -> c.id().equals(created.id())));

        var hidden = categoryService.updateVisibility(created.id(), false, "adminfixlanka@gmail.com");
        assertFalse(hidden.active());
        assertTrue(categoryService.listActiveCategories().stream()
                .noneMatch(c -> c.id().equals(created.id())));
        assertTrue(categoryService.listAllCategories().stream()
                .anyMatch(c -> c.id().equals(created.id()) && !c.active()));

        categoryService.deleteCategory(created.id(), "adminfixlanka@gmail.com");
        assertTrue(categoryService.listAllCategories().stream()
                .noneMatch(c -> c.id().equals(created.id())));
    }

    @Test
    void adminCanActivateAndDeactivateDistrictsAndProvinces() {
        var all = locationService.listAll();
        assertEquals(25, all.size());
        var colombo = all.stream()
                .filter(l -> "Colombo".equals(l.district()))
                .findFirst()
                .orElseThrow();

        var deactivated = locationService.updateDistrictVisibility(colombo.id(), false, "adminfixlanka@gmail.com");
        assertFalse(deactivated.active());
        assertTrue(locationService.listActive().stream().noneMatch(l -> "Colombo".equals(l.district())));

        var reactivated = locationService.updateDistrictVisibility(colombo.id(), true, "adminfixlanka@gmail.com");
        assertTrue(reactivated.active());
        assertTrue(locationService.listActive().stream().anyMatch(l -> "Colombo".equals(l.district())));

        var northernUpdated = locationService.updateProvinceVisibility("Northern", false, "adminfixlanka@gmail.com");
        assertEquals(5, northernUpdated.size());
        assertTrue(northernUpdated.stream().noneMatch(l -> l.active()));
    }
}
