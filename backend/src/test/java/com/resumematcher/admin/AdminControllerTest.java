package com.resumematcher.admin;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.resumematcher.admin.dto.AdminApplicationDto;
import com.resumematcher.admin.dto.AdminDashboardStatsDto;
import com.resumematcher.admin.dto.UpdateApplicationStatusRequest;
import com.resumematcher.admin.service.AdminService;
import com.resumematcher.application.entity.ApplicationStatus;
import com.resumematcher.common.GlobalExceptionHandler;
import com.resumematcher.config.SecurityConfig;
import com.resumematcher.job.dto.JobResponseDto;
import com.resumematcher.security.AuthEntryPointJwt;
import com.resumematcher.security.AuthTokenFilter;
import com.resumematcher.security.CustomUserDetailsService;
import com.resumematcher.security.JwtUtils;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = AdminController.class)
@Import({SecurityConfig.class, GlobalExceptionHandler.class, AuthEntryPointJwt.class, AuthTokenFilter.class})
public class AdminControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private AdminService adminService;

    @MockBean
    private JwtUtils jwtUtils;

    @MockBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void testUnauthenticatedReturnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/admin/stats"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "admin@test.com", roles = {"ADMIN"})
    void testGetDashboardStatsAsAdmin() throws Exception {
        AdminDashboardStatsDto stats = new AdminDashboardStatsDto(
                25L, 10L, 8L, 30L,
                Map.of("APPLIED", 15L, "INTERVIEWING", 5L, "OFFER", 3L, "REJECTED", 7L)
        );
        when(adminService.getDashboardStats()).thenReturn(stats);

        mockMvc.perform(get("/api/admin/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.totalUsers").value(25))
                .andExpect(jsonPath("$.data.totalJobs").value(10))
                .andExpect(jsonPath("$.data.activeJobs").value(8))
                .andExpect(jsonPath("$.data.totalApplications").value(30));
    }

    @Test
    @WithMockUser(username = "candidate@test.com", roles = {"USER"})
    void testGetDashboardStatsAsRegularUserForbidden() throws Exception {
        mockMvc.perform(get("/api/admin/stats"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin@test.com", roles = {"ADMIN"})
    void testListJobsAsAdmin() throws Exception {
        JobResponseDto j1 = new JobResponseDto();
        j1.setId(UUID.randomUUID());
        j1.setTitle("Backend Lead");
        j1.setIsActive(true);

        when(adminService.listAllJobs(null, null, null)).thenReturn(List.of(j1));

        mockMvc.perform(get("/api/admin/jobs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].title").value("Backend Lead"));
    }

    @Test
    @WithMockUser(username = "candidate@test.com", roles = {"USER"})
    void testListJobsAsUserForbidden() throws Exception {
        mockMvc.perform(get("/api/admin/jobs"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin@test.com", roles = {"ADMIN"})
    void testUpdateApplicationStatusAsAdmin() throws Exception {
        UUID appId = UUID.randomUUID();
        UpdateApplicationStatusRequest req = new UpdateApplicationStatusRequest(ApplicationStatus.INTERVIEWING, "Looking good");

        AdminApplicationDto response = new AdminApplicationDto();
        response.setId(appId);
        response.setStatus(ApplicationStatus.INTERVIEWING);
        response.setNotes("Looking good");

        when(adminService.updateApplicationStatus(eq(appId), eq(ApplicationStatus.INTERVIEWING), eq("Looking good")))
                .thenReturn(response);

        mockMvc.perform(patch("/api/admin/applications/{id}/status", appId)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("INTERVIEWING"));
    }

    @Test
    @WithMockUser(username = "candidate@test.com", roles = {"USER"})
    void testUpdateApplicationStatusAsUserForbidden() throws Exception {
        UUID appId = UUID.randomUUID();
        UpdateApplicationStatusRequest req = new UpdateApplicationStatusRequest(ApplicationStatus.OFFER, "Hacked");

        mockMvc.perform(patch("/api/admin/applications/{id}/status", appId)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isForbidden());
    }
}
