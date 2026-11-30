package com.resumematcher.admin;

import com.resumematcher.admin.dto.AdminApplicationDto;
import com.resumematcher.admin.dto.AdminDashboardStatsDto;
import com.resumematcher.admin.service.AdminService;
import com.resumematcher.application.entity.ApplicationStatus;
import com.resumematcher.application.entity.JobApplication;
import com.resumematcher.application.repository.JobApplicationRepository;
import com.resumematcher.job.dto.JobResponseDto;
import com.resumematcher.job.entity.Job;
import com.resumematcher.job.entity.WorkMode;
import com.resumematcher.job.repository.JobRepository;
import com.resumematcher.job.service.JobService;
import com.resumematcher.resume.service.ResumeService;
import com.resumematcher.user.User;
import com.resumematcher.user.UserProfile;
import com.resumematcher.user.UserProfileRepository;
import com.resumematcher.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.time.OffsetDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AdminServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserProfileRepository userProfileRepository;

    @Mock
    private JobRepository jobRepository;

    @Mock
    private JobApplicationRepository applicationRepository;

    @Mock
    private JobService jobService;

    @Mock
    private ResumeService resumeService;

    private AdminService adminService;

    @BeforeEach
    void setUp() {
        adminService = new AdminService(
                userRepository,
                userProfileRepository,
                jobRepository,
                applicationRepository,
                jobService,
                resumeService
        );
    }

    @Test
    void testGetDashboardStats() {
        when(userRepository.count()).thenReturn(15L);
        when(jobRepository.count()).thenReturn(8L);
        when(jobRepository.countByIsActiveTrue()).thenReturn(6L);
        when(applicationRepository.count()).thenReturn(20L);
        when(applicationRepository.countByStatus(ApplicationStatus.APPLIED)).thenReturn(10L);
        when(applicationRepository.countByStatus(ApplicationStatus.INTERVIEWING)).thenReturn(4L);
        when(applicationRepository.countByStatus(ApplicationStatus.OFFER)).thenReturn(2L);
        when(applicationRepository.countByStatus(ApplicationStatus.REJECTED)).thenReturn(4L);

        AdminDashboardStatsDto stats = adminService.getDashboardStats();

        assertNotNull(stats);
        assertEquals(15L, stats.getTotalUsers());
        assertEquals(8L, stats.getTotalJobs());
        assertEquals(6L, stats.getActiveJobs());
        assertEquals(20L, stats.getTotalApplications());
        assertEquals(4, stats.getApplicationsByStatus().size());
        assertEquals(10L, stats.getApplicationsByStatus().get("APPLIED"));
        assertEquals(4L, stats.getApplicationsByStatus().get("INTERVIEWING"));
        assertEquals(2L, stats.getApplicationsByStatus().get("OFFER"));
        assertEquals(4L, stats.getApplicationsByStatus().get("REJECTED"));
    }

    @Test
    void testListAllJobs() {
        Job j1 = new Job();
        j1.setId(UUID.randomUUID());
        j1.setTitle("Backend Engineer");
        j1.setCompany("TechCorp");
        j1.setLocation("Remote");
        j1.setWorkMode(WorkMode.REMOTE);
        j1.setIsActive(true);
        j1.setCreatedAt(OffsetDateTime.now());

        Job j2 = new Job();
        j2.setId(UUID.randomUUID());
        j2.setTitle("Frontend Dev");
        j2.setCompany("AppStudio");
        j2.setLocation("Bangalore");
        j2.setWorkMode(WorkMode.ONSITE);
        j2.setIsActive(false);
        j2.setCreatedAt(OffsetDateTime.now().minusDays(1));

        when(jobRepository.findAll(any(Sort.class))).thenReturn(List.of(j1, j2));

        List<JobResponseDto> all = adminService.listAllJobs(null, null, null);
        assertEquals(2, all.size());

        List<JobResponseDto> activeOnly = adminService.listAllJobs(null, null, true);
        assertEquals(1, activeOnly.size());
        assertEquals("Backend Engineer", activeOnly.get(0).getTitle());

        List<JobResponseDto> searchFilter = adminService.listAllJobs("Backend", null, null);
        assertEquals(1, searchFilter.size());
        assertEquals("Backend Engineer", searchFilter.get(0).getTitle());
    }

    @Test
    void testToggleJobStatus() {
        UUID jobId = UUID.randomUUID();
        Job job = new Job();
        job.setId(jobId);
        job.setTitle("Cloud Architect");
        job.setIsActive(true);

        when(jobRepository.findById(jobId)).thenReturn(Optional.of(job));
        when(jobRepository.save(any(Job.class))).thenAnswer(inv -> inv.getArgument(0));

        JobResponseDto toggled = adminService.toggleJobStatus(jobId, false);
        assertNotNull(toggled);
        assertFalse(toggled.getIsActive());
        verify(jobRepository).save(job);
    }

    @Test
    void testListAllApplications() {
        UUID userId = UUID.randomUUID();
        User user = new User();
        user.setId(userId);
        user.setEmail("candidate@test.com");

        UserProfile profile = new UserProfile();
        profile.setFullName("John Candidate");

        Job job = new Job();
        job.setId(UUID.randomUUID());
        job.setTitle("Full Stack Engineer");
        job.setCompany("Innovate Inc");

        JobApplication app = new JobApplication();
        app.setId(UUID.randomUUID());
        app.setUser(user);
        app.setJob(job);
        app.setStatus(ApplicationStatus.APPLIED);
        app.setMatchScoreSnapshot(88.5);
        app.setAppliedAt(OffsetDateTime.now());
        app.setUpdatedAt(OffsetDateTime.now());

        when(applicationRepository.findAllByOrderByAppliedAtDesc()).thenReturn(List.of(app));
        when(userProfileRepository.findByUserId(userId)).thenReturn(Optional.of(profile));

        List<AdminApplicationDto> apps = adminService.listAllApplications(null, null, null);
        assertEquals(1, apps.size());
        assertEquals("John Candidate", apps.get(0).getApplicantName());
        assertEquals("candidate@test.com", apps.get(0).getApplicantEmail());
        assertEquals("Full Stack Engineer", apps.get(0).getJobTitle());
        assertEquals(ApplicationStatus.APPLIED, apps.get(0).getStatus());
    }

    @Test
    void testUpdateApplicationStatus() {
        UUID appId = UUID.randomUUID();
        JobApplication app = new JobApplication();
        app.setId(appId);
        app.setStatus(ApplicationStatus.APPLIED);

        when(applicationRepository.findById(appId)).thenReturn(Optional.of(app));
        when(applicationRepository.save(any(JobApplication.class))).thenAnswer(inv -> inv.getArgument(0));

        AdminApplicationDto updated = adminService.updateApplicationStatus(appId, ApplicationStatus.INTERVIEWING, "Scheduled round 1");
        assertNotNull(updated);
        assertEquals(ApplicationStatus.INTERVIEWING, updated.getStatus());
        assertEquals("Scheduled round 1", updated.getNotes());
        verify(applicationRepository).save(app);
    }
}
