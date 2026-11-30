package com.resumematcher.admin.dto;

import com.resumematcher.application.entity.ApplicationStatus;
import com.resumematcher.job.entity.JobType;
import com.resumematcher.job.entity.WorkMode;
import com.resumematcher.resume.dto.ResumeDetailDto;

import java.time.OffsetDateTime;
import java.util.UUID;

public class AdminApplicationDto {
    private UUID id;
    private UUID userId;
    private String applicantName;
    private String applicantEmail;
    private UUID jobId;
    private String jobTitle;
    private String company;
    private String jobLocation;
    private WorkMode workMode;
    private JobType jobType;
    private Boolean isJobActive;
    private UUID resumeId;
    private String resumeFileName;
    private ApplicationStatus status;
    private Double matchScoreSnapshot;
    private String notes;
    private OffsetDateTime appliedAt;
    private OffsetDateTime updatedAt;
    private ResumeDetailDto resumeDetail;

    public AdminApplicationDto() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public String getApplicantName() { return applicantName; }
    public void setApplicantName(String applicantName) { this.applicantName = applicantName; }

    public String getApplicantEmail() { return applicantEmail; }
    public void setApplicantEmail(String applicantEmail) { this.applicantEmail = applicantEmail; }

    public UUID getJobId() { return jobId; }
    public void setJobId(UUID jobId) { this.jobId = jobId; }

    public String getJobTitle() { return jobTitle; }
    public void setJobTitle(String jobTitle) { this.jobTitle = jobTitle; }

    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }

    public String getJobLocation() { return jobLocation; }
    public void setJobLocation(String jobLocation) { this.jobLocation = jobLocation; }

    public WorkMode getWorkMode() { return workMode; }
    public void setWorkMode(WorkMode workMode) { this.workMode = workMode; }

    public JobType getJobType() { return jobType; }
    public void setJobType(JobType jobType) { this.jobType = jobType; }

    public Boolean getIsJobActive() { return isJobActive; }
    public void setIsJobActive(Boolean isJobActive) { this.isJobActive = isJobActive; }

    public UUID getResumeId() { return resumeId; }
    public void setResumeId(UUID resumeId) { this.resumeId = resumeId; }

    public String getResumeFileName() { return resumeFileName; }
    public void setResumeFileName(String resumeFileName) { this.resumeFileName = resumeFileName; }

    public ApplicationStatus getStatus() { return status; }
    public void setStatus(ApplicationStatus status) { this.status = status; }

    public Double getMatchScoreSnapshot() { return matchScoreSnapshot; }
    public void setMatchScoreSnapshot(Double matchScoreSnapshot) { this.matchScoreSnapshot = matchScoreSnapshot; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public OffsetDateTime getAppliedAt() { return appliedAt; }
    public void setAppliedAt(OffsetDateTime appliedAt) { this.appliedAt = appliedAt; }

    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }

    public ResumeDetailDto getResumeDetail() { return resumeDetail; }
    public void setResumeDetail(ResumeDetailDto resumeDetail) { this.resumeDetail = resumeDetail; }
}
