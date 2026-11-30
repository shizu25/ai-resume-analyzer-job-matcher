package com.resumematcher.admin;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.resumematcher.admin.dto.UpdateApplicationStatusRequest;
import com.resumematcher.application.dto.CreateApplicationRequest;
import com.resumematcher.application.entity.ApplicationStatus;
import com.resumematcher.auth.dto.LoginRequest;
import com.resumematcher.job.dto.CreateJobRequest;
import com.resumematcher.job.dto.UpdateJobRequest;
import com.resumematcher.job.entity.ExperienceLevel;
import com.resumematcher.job.entity.JobType;
import com.resumematcher.job.entity.SalaryPeriod;
import com.resumematcher.job.entity.WorkMode;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class AdminIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private static String adminToken;
    private static String candidateToken;
    private static UUID createdJobId;
    private static UUID createdApplicationId;

    @Test
    @Order(1)
    void testAdminLoginSuccess() throws Exception {
        LoginRequest req = new LoginRequest();
        req.setEmail("admin@resumematcher.com");
        req.setPassword("Admin@123");

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.role").value("ROLE_ADMIN"))
                .andReturn();

        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        adminToken = root.path("data").path("token").asText();
        assertNotNull(adminToken);
        assertFalse(adminToken.isBlank());
    }

    @Test
    @Order(2)
    void testCandidateLoginSuccess() throws Exception {
        // Register or login candidate
        String candidateEmail = "candidate.admin.test@resumematcher.com";
        try {
            mockMvc.perform(post("/api/auth/register")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"email\":\"" + candidateEmail + "\",\"password\":\"Candidate@123\",\"fullName\":\"Test Candidate\"}"));
        } catch (Exception ignored) {}

        LoginRequest req = new LoginRequest();
        req.setEmail(candidateEmail);
        req.setPassword("Candidate@123");
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("ROLE_USER"))
                .andReturn();

        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        candidateToken = root.path("data").path("token").asText();
        assertNotNull(candidateToken);
    }

    @Test
    @Order(3)
    void testCandidateAttemptingToCallAdminApiGetsForbidden() throws Exception {
        // Ordinary user attempting to call /api/admin/stats
        mockMvc.perform(get("/api/admin/stats")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isForbidden());

        // Ordinary user attempting to call /api/admin/jobs
        mockMvc.perform(get("/api/admin/jobs")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isForbidden());

        // Ordinary user attempting to call /api/admin/applications
        mockMvc.perform(get("/api/admin/applications")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isForbidden());
    }

    @Test
    @Order(4)
    void testAdminAccessStatsSuccess() throws Exception {
        mockMvc.perform(get("/api/admin/stats")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.totalUsers").isNumber())
                .andExpect(jsonPath("$.data.totalJobs").isNumber())
                .andExpect(jsonPath("$.data.activeJobs").isNumber())
                .andExpect(jsonPath("$.data.totalApplications").isNumber())
                .andExpect(jsonPath("$.data.applicationsByStatus").isMap());
    }

    @Test
    @Order(5)
    void testAdminCreateJobAndVerifySyncToCandidate() throws Exception {
        CreateJobRequest createReq = new CreateJobRequest();
        createReq.setTitle("Staff DevOps Architect");
        createReq.setCompany("CloudFlow Technologies");
        createReq.setLocation("Bengaluru, India");
        createReq.setWorkMode(WorkMode.HYBRID);
        createReq.setJobType(JobType.FULL_TIME);
        createReq.setExperienceLevel(ExperienceLevel.LEAD);
        createReq.setSalaryMin(3500000);
        createReq.setSalaryMax(5000000);
        createReq.setSalaryCurrency("INR");
        createReq.setSalaryPeriod(SalaryPeriod.ANNUAL);
        createReq.setDescription("Lead cloud infrastructure automation and container orchestration pipelines.");
        createReq.setRequiredSkills(List.of("Kubernetes", "Terraform", "AWS", "CI/CD"));
        createReq.setPreferredSkills(List.of("Golang", "Prometheus"));

        MvcResult createResult = mockMvc.perform(post("/api/admin/jobs")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.title").value("Staff DevOps Architect"))
                .andExpect(jsonPath("$.data.isActive").value(true))
                .andReturn();

        JsonNode root = objectMapper.readTree(createResult.getResponse().getContentAsString());
        createdJobId = UUID.fromString(root.path("data").path("id").asText());

        // Verify Candidate side can immediately see this job in /api/jobs!
        mockMvc.perform(get("/api/jobs")
                        .header("Authorization", "Bearer " + candidateToken)
                        .param("q", "Staff DevOps Architect"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(createdJobId.toString()))
                .andExpect(jsonPath("$.data[0].title").value("Staff DevOps Architect"));
    }

    @Test
    @Order(6)
    void testAdminEditJobAndVerifySyncToCandidate() throws Exception {
        UpdateJobRequest updateReq = new UpdateJobRequest();
        updateReq.setTitle("Principal Cloud Platform Architect");
        updateReq.setCompany("CloudFlow Technologies");
        updateReq.setLocation("Bengaluru, India");

        mockMvc.perform(put("/api/admin/jobs/{id}", createdJobId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("Principal Cloud Platform Architect"));

        // Candidate side verifies updated title
        mockMvc.perform(get("/api/jobs/{id}", createdJobId)
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("Principal Cloud Platform Architect"));
    }

    @Test
    @Order(7)
    void testCandidateAppliesToJobAndAppearsInAdminApplications() throws Exception {
        CreateApplicationRequest applyReq = new CreateApplicationRequest();
        applyReq.setJobId(createdJobId);

        MvcResult applyResult = mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + candidateToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(applyReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("APPLIED"))
                .andReturn();

        JsonNode root = objectMapper.readTree(applyResult.getResponse().getContentAsString());
        createdApplicationId = UUID.fromString(root.path("data").path("id").asText());

        // Verify Admin sees this application in /api/admin/applications
        mockMvc.perform(get("/api/admin/applications")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("jobId", createdJobId.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(createdApplicationId.toString()))
                .andExpect(jsonPath("$.data[0].applicantEmail").value("candidate.admin.test@resumematcher.com"))
                .andExpect(jsonPath("$.data[0].status").value("APPLIED"));
    }

    @Test
    @Order(8)
    void testAdminUpdatesApplicationStatusAndReflectsInCandidateTracker() throws Exception {
        UpdateApplicationStatusRequest statusReq = new UpdateApplicationStatusRequest(
                ApplicationStatus.INTERVIEWING,
                "Strong profile. Scheduled for technical discussion."
        );

        mockMvc.perform(patch("/api/admin/applications/{id}/status", createdApplicationId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(statusReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("INTERVIEWING"))
                .andExpect(jsonPath("$.data.notes").value("Strong profile. Scheduled for technical discussion."));

        // Candidate checks their application tracker (/api/applications)
        mockMvc.perform(get("/api/applications/{id}", createdApplicationId)
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("INTERVIEWING"))
                .andExpect(jsonPath("$.data.notes").value("Strong profile. Scheduled for technical discussion."));
    }

    @Test
    @Order(9)
    void testAdminDeactivatesJobAndCandidateCanNoLongerSeeIt() throws Exception {
        // Deactivate job
        mockMvc.perform(patch("/api/admin/jobs/{id}/status", createdJobId)
                        .header("Authorization", "Bearer " + adminToken)
                        .param("active", "false"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.isActive").value(false));

        // Candidate requests active jobs with query -> job is omitted!
        mockMvc.perform(get("/api/jobs")
                        .header("Authorization", "Bearer " + candidateToken)
                        .param("q", "Principal Cloud Platform Architect"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isEmpty());

        // Existing application record still intact in admin applications
        mockMvc.perform(get("/api/admin/applications/{id}", createdApplicationId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(createdApplicationId.toString()));
    }
}
