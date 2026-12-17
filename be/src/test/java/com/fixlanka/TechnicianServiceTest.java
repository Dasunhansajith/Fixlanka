package com.fixlanka;

import com.fixlanka.dto.CompleteJobRequest;
import com.fixlanka.dto.CreateJobRequest;
import com.fixlanka.dto.RegisterRequest;
import com.fixlanka.dto.TechnicianApplicationRequest;
import com.fixlanka.dto.TechnicianWorkItemRequest;
import com.fixlanka.entity.ApplicationStatus;
import com.fixlanka.entity.ServiceJobStatus;
import com.fixlanka.service.AdminService;
import com.fixlanka.service.AuthService;
import com.fixlanka.service.JobService;
import com.fixlanka.service.TechnicianService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class TechnicianServiceTest {

    @Autowired
    private AuthService authService;

    @Autowired
    private TechnicianService technicianService;

    @Autowired
    private AdminService adminService;

    @Autowired
    private JobService jobService;

    @Test
    void submitTechnicianApplicationPersistsAndLoads() {
        authService.register(new RegisterRequest(
                "Sunil Silva",
                "771112233",
                "sunil@fixlanka.lk",
                "secret123",
                "secret123",
                true
        ));

        var saved = technicianService.submitApplication("sunil@fixlanka.lk", new TechnicianApplicationRequest(
                null,
                "Sunil Silva",
                "771112233",
                "sunil@fixlanka.lk",
                "199512345678",
                "Sunil Plumbing & Repairs",
                null,
                6,
                "Experienced residential and commercial plumber.",
                "Pipe fitting, Pump repair, Leak detection",
                List.of("Plumbing"),
                List.of("Pipe Leak Repair", "Water Pump Installation"),
                "Western",
                "Colombo",
                "Nugegoda",
                "Nugegoda, Maharagama, Nawala",
                "Mon-Sat (08:00 AM - 06:00 PM)",
                "nic-front.jpg::data:image/jpeg;base64,ABC",
                List.of("nvq-level-4.pdf::data:application/pdf;base64,XYZ"),
                List.of(),
                true
        ));

        assertNotNull(saved.id());
        assertEquals("Sunil Plumbing & Repairs", saved.businessName());
        assertEquals("+94771112233", saved.mobileNumber());
        assertEquals(ApplicationStatus.PENDING, saved.status());

        var fetched = technicianService.getMyApplication("sunil@fixlanka.lk");
        assertTrue(fetched.isPresent());
        assertEquals(saved.id(), fetched.get().id());

        var workItem = technicianService.addWorkItem("sunil@fixlanka.lk", new TechnicianWorkItemRequest(
                "Main Pipe Repair",
                "Plumbing",
                "Colombo",
                "Nugegoda",
                "2026-12-17",
                "data:image/jpeg;base64,WORKPHOTO",
                "Replaced damaged PVC joint."
        ));
        assertNotNull(workItem.id());
        assertEquals(1, technicianService.getWorkHistory("sunil@fixlanka.lk").size());

        adminService.updateApplicationStatus(saved.id(), ApplicationStatus.APPROVED, "adminfixlanka@gmail.com");
        technicianService.updateLiveLocation("sunil@fixlanka.lk", 6.8649, 79.8997);

        var plumbingPros = technicianService.getVerifiedDirectory("Plumbing");
        assertTrue(plumbingPros.stream().anyMatch(p ->
                p.id().equals(saved.id())
                        && p.liveLat() != null
                        && p.completedWorks() != null
                        && !p.completedWorks().isEmpty()));

        var customerReq = jobService.createJob("sunil@fixlanka.lk", new CreateJobRequest(
                "Tap Replacement",
                "Plumbing",
                "Kurunegala",
                "Wariyapola",
                "LKR 3,500",
                "Kitchen sink tap leak",
                saved.id(),
                7.6246,
                80.2464
        ));
        assertNotNull(customerReq.targetTechnicianId());
        var accepted = jobService.acceptJob(customerReq.id(), "sunil@fixlanka.lk");
        assertEquals(ServiceJobStatus.ACCEPTED, accepted.status());
        assertEquals("+94771112233", accepted.technicianPhone());
        assertEquals("+94771112233", accepted.customerPhone());

        var completed = jobService.completeJob(accepted.id(), "sunil@fixlanka.lk", new CompleteJobRequest("data:image/jpeg;base64,DONE"));
        assertEquals(ServiceJobStatus.COMPLETED, completed.status());
        assertEquals(1, jobService.getMyAcceptedJobs("sunil@fixlanka.lk").size());

        // Targeted request can be declined and disappears from available requests
        var targetedDeclineReq = jobService.createJob("sunil@fixlanka.lk", new CreateJobRequest(
                "Shower Valve Check",
                "Plumbing",
                "Colombo",
                "Nugegoda",
                null,
                "Minor valve drip",
                saved.id(),
                6.8649,
                79.8997
        ));
        var declinedTargeted = jobService.declineJob(targetedDeclineReq.id(), "sunil@fixlanka.lk");
        assertEquals(ServiceJobStatus.DECLINED, declinedTargeted.status());

        // Untargeted open request declined by this tech is hidden from this tech's available list
        var openReq = jobService.createJob("sunil@fixlanka.lk", new CreateJobRequest(
                "Open Pipe Inspection",
                "Plumbing",
                "Colombo",
                "Maharagama",
                null,
                "General quote",
                null,
                6.8500,
                79.9200
        ));
        jobService.declineJob(openReq.id(), "sunil@fixlanka.lk");
        assertTrue(jobService.getAvailableJobs("sunil@fixlanka.lk").stream()
                .noneMatch(j -> j.id().equals(openReq.id()) || j.id().equals(targetedDeclineReq.id())));
    }
}
