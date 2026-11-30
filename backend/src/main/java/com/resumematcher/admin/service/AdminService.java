package com.resumematcher.admin.service;

import com.resumematcher.admin.dto.AdminApplicationDto;
import com.resumematcher.admin.dto.AdminDashboardStatsDto;
import com.resumematcher.application.entity.ApplicationStatus;
import com.resumematcher.application.entity.JobApplication;
import com.resumematcher.application.repository.JobApplicationRepository;
import com.resumematcher.common.ResourceNotFoundException;
import com.resumematcher.job.dto.CreateJobRequest;
import com.resumematcher.job.dto.JobResponseDto;
import com.resumematcher.job.dto.UpdateJobRequest;
import com.resumematcher.job.entity.Job;
import com.resumematcher.job.entity.WorkMode;
import com.resumematcher.job.repository.JobRepository;
import com.resumematcher.job.service.JobService;
import com.resumematcher.resume.dto.ResumeDetailDto;
import com.resumematcher.resume.service.ResumeService;
import com.resumematcher.user.User;
import com.resumematcher.user.UserProfile;
import com.resumematcher.user.UserProfileRepository;
import com.resumematcher.user.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final JobService jobService;
    private final ResumeService resumeService;

    public AdminService(UserRepository userRepository,
                        UserProfileRepository userProfileRepository,
                        JobRepository jobRepository,
                        JobApplicationRepository applicationRepository,
                        JobService jobService,
                        ResumeService resumeService) {
        this.userRepository = userRepository;
        this.userProfileRepository = userProfileRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.jobService = jobService;
        this.resumeService = resumeService;
    }

    @Transactional(readOnly = true)
    public AdminDashboardStatsDto getDashboardStats() {
        long totalUsers = userRepository.count();
        long totalJobs = jobRepository.count();
        long activeJobs = jobRepository.countByIsActiveTrue();
        long totalApplications = applicationRepository.count();

        Map<String, Long> applicationsByStatus = new LinkedHashMap<>();
        for (ApplicationStatus status : ApplicationStatus.values()) {
            applicationsByStatus.put(status.name(), applicationRepository.countByStatus(status));
        }

        return new AdminDashboardStatsDto(totalUsers, totalJobs, activeJobs, totalApplications, applicationsByStatus);
    }

    @Transactional(readOnly = true)
    public List<JobResponseDto> listAllJobs(String search, WorkMode workMode, Boolean isActive) {
        List<Job> allJobs = jobRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
        return allJobs.stream()
                .filter(j -> {
                    if (isActive != null && !isActive.equals(j.getIsActive())) {
                        return false;
                    }
                    if (workMode != null && j.getWorkMode() != workMode) {
                        return false;
                    }
                    if (search != null && !search.isBlank()) {
                        String s = search.trim().toLowerCase(Locale.ROOT);
                        boolean matchesTitle = j.getTitle() != null && j.getTitle().toLowerCase(Locale.ROOT).contains(s);
                        boolean matchesCompany = j.getCompany() != null && j.getCompany().toLowerCase(Locale.ROOT).contains(s);
                        boolean matchesLocation = j.getLocation() != null && j.getLocation().toLowerCase(Locale.ROOT).contains(s);
                        if (!matchesTitle && !matchesCompany && !matchesLocation) {
                            return false;
                        }
                    }
                    return true;
                })
                .map(this::mapJobToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public JobResponseDto getJobById(UUID jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + jobId));
        return mapJobToDto(job);
    }

    @Transactional
    public JobResponseDto createJob(CreateJobRequest request, String adminEmail) {
        return jobService.createJob(request, adminEmail);
    }

    @Transactional
    public JobResponseDto updateJob(UUID jobId, UpdateJobRequest request) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + jobId));

        if (request.getTitle() != null) {
            if (request.getTitle().isBlank()) {
                throw new IllegalArgumentException("Job title cannot be blank");
            }
            job.setTitle(request.getTitle().trim());
        }
        if (request.getCompany() != null) {
            if (request.getCompany().isBlank()) {
                throw new IllegalArgumentException("Company name cannot be blank");
            }
            job.setCompany(request.getCompany().trim());
        }
        if (request.getLocation() != null) {
            if (request.getLocation().isBlank()) {
                throw new IllegalArgumentException("Location cannot be blank");
            }
            job.setLocation(request.getLocation().trim());
        }
        if (request.getWorkMode() != null) {
            job.setWorkMode(request.getWorkMode());
        }
        if (request.getJobType() != null) {
            job.setJobType(request.getJobType());
        }
        if (request.getExperienceLevel() != null) {
            job.setExperienceLevel(request.getExperienceLevel());
        }

        Integer nextMin = request.getSalaryMin() != null ? request.getSalaryMin() : job.getSalaryMin();
        Integer nextMax = request.getSalaryMax() != null ? request.getSalaryMax() : job.getSalaryMax();
        if (nextMin != null && nextMax != null && nextMin > nextMax) {
            throw new IllegalArgumentException("Minimum salary cannot exceed maximum salary");
        }
        job.setSalaryMin(nextMin);
        job.setSalaryMax(nextMax);

        if (request.getSalaryCurrency() != null && !request.getSalaryCurrency().isBlank()) {
            job.setSalaryCurrency(request.getSalaryCurrency().trim().toUpperCase(Locale.ROOT));
        }
        if (request.getSalaryPeriod() != null) {
            job.setSalaryPeriod(request.getSalaryPeriod());
        }
        if (request.getDescription() != null) {
            if (request.getDescription().isBlank()) {
                throw new IllegalArgumentException("Job description cannot be blank");
            }
            job.setDescription(request.getDescription().trim());
        }
        if (request.getRequiredSkills() != null) {
            List<String> normalizedRequired = normalizeSkills(request.getRequiredSkills());
            if (normalizedRequired.isEmpty()) {
                throw new IllegalArgumentException("At least one required skill is required");
            }
            job.setRequiredSkills(normalizedRequired);
        }
        if (request.getPreferredSkills() != null) {
            job.setPreferredSkills(normalizeSkills(request.getPreferredSkills()));
        }
        if (request.getApplicationUrl() != null) {
            job.setApplicationUrl(request.getApplicationUrl().trim().isEmpty() ? null : request.getApplicationUrl().trim());
        }

        Job saved = jobRepository.save(job);
        return mapJobToDto(saved);
    }

    @Transactional
    public JobResponseDto toggleJobStatus(UUID jobId, boolean active) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + jobId));
        job.setIsActive(active);
        Job saved = jobRepository.save(job);
        return mapJobToDto(saved);
    }

    @Transactional
    public void deleteJob(UUID jobId) {
        // Soft deactivate to protect relational integrity with user applications
        toggleJobStatus(jobId, false);
    }

    @Transactional(readOnly = true)
    public List<AdminApplicationDto> listAllApplications(UUID jobId, ApplicationStatus status, String search) {
        List<JobApplication> applications;
        if (jobId != null && status != null) {
            applications = applicationRepository.findAllByJobIdAndStatusOrderByAppliedAtDesc(jobId, status);
        } else if (jobId != null) {
            applications = applicationRepository.findAllByJobIdOrderByAppliedAtDesc(jobId);
        } else if (status != null) {
            applications = applicationRepository.findAllByStatusOrderByAppliedAtDesc(status);
        } else {
            applications = applicationRepository.findAllByOrderByAppliedAtDesc();
        }

        return applications.stream()
                .map(this::mapApplicationToDto)
                .filter(dto -> {
                    if (search != null && !search.isBlank()) {
                        String s = search.trim().toLowerCase(Locale.ROOT);
                        boolean matchesName = dto.getApplicantName() != null && dto.getApplicantName().toLowerCase(Locale.ROOT).contains(s);
                        boolean matchesEmail = dto.getApplicantEmail() != null && dto.getApplicantEmail().toLowerCase(Locale.ROOT).contains(s);
                        boolean matchesJob = dto.getJobTitle() != null && dto.getJobTitle().toLowerCase(Locale.ROOT).contains(s);
                        boolean matchesCompany = dto.getCompany() != null && dto.getCompany().toLowerCase(Locale.ROOT).contains(s);
                        return matchesName || matchesEmail || matchesJob || matchesCompany;
                    }
                    return true;
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AdminApplicationDto getApplicationById(UUID applicationId, boolean includeResumeDetail) {
        JobApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + applicationId));
        AdminApplicationDto dto = mapApplicationToDto(application);
        if (includeResumeDetail && application.getResume() != null) {
            try {
                ResumeDetailDto resumeDetail = resumeService.getResumeDetailsForAdmin(application.getResume().getId());
                dto.setResumeDetail(resumeDetail);
            } catch (Exception ignored) {
                // Resume might be deleted or unparsed
            }
        }
        return dto;
    }

    @Transactional
    public AdminApplicationDto updateApplicationStatus(UUID applicationId, ApplicationStatus newStatus, String notes) {
        JobApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + applicationId));

        application.setStatus(newStatus);
        if (notes != null) {
            application.setNotes(notes.trim().isEmpty() ? null : notes.trim());
        }
        JobApplication saved = applicationRepository.save(application);
        return mapApplicationToDto(saved);
    }

    private JobResponseDto mapJobToDto(Job job) {
        JobResponseDto dto = new JobResponseDto();
        dto.setId(job.getId());
        dto.setCreatedById(job.getCreatedBy() != null ? job.getCreatedBy().getId() : null);
        dto.setTitle(job.getTitle());
        dto.setCompany(job.getCompany());
        dto.setLocation(job.getLocation());
        dto.setWorkMode(job.getWorkMode());
        dto.setJobType(job.getJobType());
        dto.setExperienceLevel(job.getExperienceLevel());
        dto.setSalaryMin(job.getSalaryMin());
        dto.setSalaryMax(job.getSalaryMax());
        dto.setSalaryCurrency(job.getSalaryCurrency());
        dto.setSalaryPeriod(job.getSalaryPeriod());
        dto.setDescription(job.getDescription());
        dto.setRequiredSkills(job.getRequiredSkills() != null ? new ArrayList<>(job.getRequiredSkills()) : List.of());
        dto.setPreferredSkills(job.getPreferredSkills() != null ? new ArrayList<>(job.getPreferredSkills()) : List.of());
        dto.setApplicationUrl(job.getApplicationUrl());
        dto.setIsActive(job.getIsActive());
        dto.setCanEdit(true); // Admins can always edit
        dto.setCreatedAt(job.getCreatedAt());
        dto.setUpdatedAt(job.getUpdatedAt());
        return dto;
    }

    private AdminApplicationDto mapApplicationToDto(JobApplication app) {
        AdminApplicationDto dto = new AdminApplicationDto();
        dto.setId(app.getId());

        if (app.getUser() != null) {
            dto.setUserId(app.getUser().getId());
            dto.setApplicantEmail(app.getUser().getEmail());
            UserProfile profile = userProfileRepository.findByUserId(app.getUser().getId()).orElse(null);
            dto.setApplicantName(profile != null && profile.getFullName() != null && !profile.getFullName().isBlank()
                    ? profile.getFullName()
                    : app.getUser().getEmail());
        }

        if (app.getJob() != null) {
            dto.setJobId(app.getJob().getId());
            dto.setJobTitle(app.getJob().getTitle());
            dto.setCompany(app.getJob().getCompany());
            dto.setJobLocation(app.getJob().getLocation());
            dto.setWorkMode(app.getJob().getWorkMode());
            dto.setJobType(app.getJob().getJobType());
            dto.setIsJobActive(app.getJob().getIsActive());
        }

        if (app.getResume() != null) {
            dto.setResumeId(app.getResume().getId());
            dto.setResumeFileName(app.getResume().getFileName());
        }

        dto.setStatus(app.getStatus());
        dto.setMatchScoreSnapshot(app.getMatchScoreSnapshot());
        dto.setNotes(app.getNotes());
        dto.setAppliedAt(app.getAppliedAt());
        dto.setUpdatedAt(app.getUpdatedAt());

        return dto;
    }

    private List<String> normalizeSkills(List<String> skills) {
        if (skills == null) {
            return new ArrayList<>();
        }
        Map<String, String> deduplicated = new LinkedHashMap<>();
        for (String skill : skills) {
            if (skill != null) {
                String trimmed = skill.trim();
                if (!trimmed.isEmpty()) {
                    deduplicated.putIfAbsent(trimmed.toLowerCase(Locale.ROOT), trimmed);
                }
            }
        }
        return new ArrayList<>(deduplicated.values());
    }
}
