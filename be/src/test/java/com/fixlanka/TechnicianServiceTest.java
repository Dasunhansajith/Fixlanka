package com.fixlanka;

import com.fixlanka.dto.CompleteJobRequest;
import com.fixlanka.dto.CreateJobRequest;
import com.fixlanka.dto.RegisterRequest;
import com.fixlanka.dto.SendMessageRequest;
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

        // Separate customer requests Sunil's plumbing service (self-booking is blocked)
        authService.register(new RegisterRequest("Test Customer", "778889900", "requester@fixlanka.lk", "secret123", "secret123", true));
        assertThrows(IllegalArgumentException.class, () -> jobService.createJob("sunil@fixlanka.lk", new CreateJobRequest(
                "Self Request", "Plumbing", "Kurunegala", "Wariyapola", null, null, saved.id(), 7.6246, 80.2464
        )));

        var customerReq = jobService.createJob("requester@fixlanka.lk", new CreateJobRequest(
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
        assertEquals("+94778889900", accepted.customerPhone());

        var completed = jobService.completeJob(accepted.id(), "sunil@fixlanka.lk", new CompleteJobRequest("data:image/jpeg;base64,DONE"));
        assertEquals(ServiceJobStatus.COMPLETED, completed.status());
        assertEquals(1, jobService.getMyAcceptedJobs("sunil@fixlanka.lk").size());

        // Targeted request can be declined and disappears from available requests
        var targetedDeclineReq = jobService.createJob("requester@fixlanka.lk", new CreateJobRequest(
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
        var openReq = jobService.createJob("requester@fixlanka.lk", new CreateJobRequest(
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

        // Technician can accept up to 3 ongoing jobs; 4th is blocked until 1 is completed
        var j1 = jobService.createJob("requester@fixlanka.lk", new CreateJobRequest("Ongoing 1", "Plumbing", "Colombo", "Nugegoda", null, null, saved.id(), 6.86, 79.89));
        var j2 = jobService.createJob("requester@fixlanka.lk", new CreateJobRequest("Ongoing 2", "Plumbing", "Colombo", "Nugegoda", null, null, saved.id(), 6.86, 79.89));
        var j3 = jobService.createJob("requester@fixlanka.lk", new CreateJobRequest("Ongoing 3", "Plumbing", "Colombo", "Nugegoda", null, null, saved.id(), 6.86, 79.89));
        var j4 = jobService.createJob("requester@fixlanka.lk", new CreateJobRequest("Pending 4", "Plumbing", "Colombo", "Nugegoda", null, null, null, 6.86, 79.89));

        jobService.acceptJob(j1.id(), "sunil@fixlanka.lk");
        jobService.acceptJob(j2.id(), "sunil@fixlanka.lk");
        jobService.acceptJob(j3.id(), "sunil@fixlanka.lk");

        // 4th pick or accept throws because 3 ongoing jobs are active
        assertThrows(IllegalArgumentException.class, () -> jobService.acceptJob(j4.id(), "sunil@fixlanka.lk"));
        assertThrows(IllegalArgumentException.class, () ->
                jobService.createJob("requester@fixlanka.lk", new CreateJobRequest("Blocked Pick", "Plumbing", "Colombo", "Nugegoda", null, null, saved.id(), 6.86, 79.89)));

        // Completing a job requires a completed work photo; completing 1 frees a slot so next job can be accepted
        assertThrows(IllegalArgumentException.class, () ->
                jobService.completeJob(j1.id(), "sunil@fixlanka.lk", new CompleteJobRequest(null)));
        jobService.completeJob(j1.id(), "sunil@fixlanka.lk", new CompleteJobRequest("data:image/jpeg;base64,COMPLETED_PROOF"));
        var accepted4 = jobService.acceptJob(j4.id(), "sunil@fixlanka.lk");
        assertEquals(ServiceJobStatus.ACCEPTED, accepted4.status());

        // Free 1 ongoing slot, then verify customer <-> technician chat + unread tracking
        jobService.completeJob(j2.id(), "sunil@fixlanka.lk", new CompleteJobRequest("data:image/jpeg;base64,PROOF2"));
        var customerChatUser = authService.register(new RegisterRequest("Chat Customer", "775556668", "chatcust@fixlanka.lk", "secret123", "secret123", true));
        var chatJob = jobService.createJob("chatcust@fixlanka.lk", new CreateJobRequest("Leak Check", "Plumbing", "Colombo", "Nugegoda", null, null, saved.id(), 6.86, 79.89));
        jobService.acceptJob(chatJob.id(), "sunil@fixlanka.lk");

        var sentMsg = jobService.sendJobMessage(chatJob.id(), "sunil@fixlanka.lk",
                new SendMessageRequest("On my way now!", null, null, null));
        assertEquals("On my way now!", sentMsg.content());
        var sentPhoto = jobService.sendJobMessage(chatJob.id(), "sunil@fixlanka.lk",
                new SendMessageRequest("", "repair.jpg", "image/jpeg", "data:image/jpeg;base64,IMG"));
        assertEquals("repair.jpg", sentPhoto.attachmentName());
        var summaryList = jobService.getChatSummaries(customerChatUser.user().email());
        long custUnreadBefore = summaryList.stream()
                .filter(s -> s.jobId().equals(chatJob.id()))
                .mapToLong(s -> s.unreadCount())
                .sum();
        assertEquals(2L, custUnreadBefore);
        assertTrue(summaryList.stream().anyMatch(s -> s.jobId().equals(chatJob.id()) && s.partnerOnline()));

        authService.markOffline("sunil@fixlanka.lk");
        assertFalse(jobService.getChatSummaries(customerChatUser.user().email()).stream()
                .anyMatch(s -> s.jobId().equals(chatJob.id()) && s.partnerOnline()));

        assertEquals(2, jobService.getJobMessages(chatJob.id(), customerChatUser.user().email()).size());
        long custUnreadAfter = jobService.getChatSummaries(customerChatUser.user().email()).stream()
                .filter(s -> s.jobId().equals(chatJob.id()))
                .mapToLong(s -> s.unreadCount())
                .sum();
        assertEquals(0L, custUnreadAfter);

        authService.register(new RegisterRequest("Other User", "775556667", "other@fixlanka.lk", "secret123", "secret123", true));
        assertThrows(IllegalArgumentException.class, () ->
                jobService.getJobMessages(chatJob.id(), "other@fixlanka.lk"));
    }
}
