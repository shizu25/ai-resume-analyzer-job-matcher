package com.resumematcher.admin;

import com.resumematcher.admin.dto.AdminApplicationDto;
import com.resumematcher.admin.dto.AdminDashboardStatsDto;
import com.resumematcher.admin.dto.UpdateApplicationStatusRequest;
import com.resumematcher.admin.service.AdminService;
import com.resumematcher.application.entity.ApplicationStatus;
import com.resumematcher.common.ApiResponse;
import com.resumematcher.job.dto.CreateJobRequest;
import com.resumematcher.job.dto.JobResponseDto;
import com.resumematcher.job.dto.UpdateJobRequest;
import com.resumematcher.job.entity.WorkMode;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<AdminDashboardStatsDto>> getDashboardStats() {
        AdminDashboardStatsDto stats = adminService.getDashboardStats();
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/jobs")
    public ResponseEntity<ApiResponse<List<JobResponseDto>>> listJobs(
            @RequestParam(value = "q", required = false) String search,
            @RequestParam(value = "workMode", required = false) WorkMode workMode,
            @RequestParam(value = "isActive", required = false) Boolean isActive) {
        List<JobResponseDto> jobs = adminService.listAllJobs(search, workMode, isActive);
        return ResponseEntity.ok(ApiResponse.success(jobs));
    }

    @GetMapping("/jobs/{id}")
    public ResponseEntity<ApiResponse<JobResponseDto>> getJob(@PathVariable("id") UUID id) {
        JobResponseDto job = adminService.getJobById(id);
        return ResponseEntity.ok(ApiResponse.success(job));
    }

    @PostMapping("/jobs")
    public ResponseEntity<ApiResponse<JobResponseDto>> createJob(
            @Valid @RequestBody CreateJobRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        JobResponseDto created = adminService.createJob(request, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Job created successfully", created));
    }

    @PutMapping("/jobs/{id}")
    public ResponseEntity<ApiResponse<JobResponseDto>> updateJob(
            @PathVariable("id") UUID id,
            @Valid @RequestBody UpdateJobRequest request) {
        JobResponseDto updated = adminService.updateJob(id, request);
        return ResponseEntity.ok(ApiResponse.success("Job updated successfully", updated));
    }

    @PatchMapping("/jobs/{id}/status")
    public ResponseEntity<ApiResponse<JobResponseDto>> toggleJobStatus(
            @PathVariable("id") UUID id,
            @RequestParam("active") boolean active) {
        JobResponseDto updated = adminService.toggleJobStatus(id, active);
        String msg = active ? "Job activated successfully" : "Job deactivated successfully";
        return ResponseEntity.ok(ApiResponse.success(msg, updated));
    }

    @DeleteMapping("/jobs/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteJob(@PathVariable("id") UUID id) {
        adminService.deleteJob(id);
        return ResponseEntity.ok(ApiResponse.success("Job deactivated successfully", null));
    }

    @GetMapping("/applications")
    public ResponseEntity<ApiResponse<List<AdminApplicationDto>>> listApplications(
            @RequestParam(value = "jobId", required = false) UUID jobId,
            @RequestParam(value = "status", required = false) ApplicationStatus status,
            @RequestParam(value = "q", required = false) String search) {
        List<AdminApplicationDto> applications = adminService.listAllApplications(jobId, status, search);
        return ResponseEntity.ok(ApiResponse.success(applications));
    }

    @GetMapping("/applications/{id}")
    public ResponseEntity<ApiResponse<AdminApplicationDto>> getApplication(
            @PathVariable("id") UUID id,
            @RequestParam(value = "includeResumeDetail", defaultValue = "true") boolean includeResumeDetail) {
        AdminApplicationDto application = adminService.getApplicationById(id, includeResumeDetail);
        return ResponseEntity.ok(ApiResponse.success(application));
    }

    @PatchMapping("/applications/{id}/status")
    public ResponseEntity<ApiResponse<AdminApplicationDto>> updateApplicationStatus(
            @PathVariable("id") UUID id,
            @Valid @RequestBody UpdateApplicationStatusRequest request) {
        AdminApplicationDto updated = adminService.updateApplicationStatus(id, request.getStatus(), request.getNotes());
        return ResponseEntity.ok(ApiResponse.success("Application status updated successfully", updated));
    }
}
