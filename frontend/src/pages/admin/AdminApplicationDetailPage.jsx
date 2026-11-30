import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import ErrorMessage from '../../components/common/ErrorMessage';
import {
  ArrowLeft,
  User,
  Mail,
  Briefcase,
  MapPin,
  Calendar,
  Sparkles,
  Award,
  Clock,
  XCircle,
  FileText,
  Building,
  GraduationCap,
  FolderGit2,
  Phone,
  CheckCircle2,
  Save,
} from 'lucide-react';
import { formatWorkMode, formatJobType, formatSalary } from '../../utils/jobFormatters';

const STATUS_STAGES = [
  { value: 'APPLIED', label: 'Applied', icon: Clock },
  { value: 'INTERVIEWING', label: 'Interviewing', icon: Sparkles },
  { value: 'OFFER', label: 'Offer', icon: Award },
  { value: 'REJECTED', label: 'Rejected', icon: XCircle },
];

export default function AdminApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Status form state
  const [selectedStatus, setSelectedStatus] = useState('APPLIED');
  const [notes, setNotes] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);
  const [statusSuccessMessage, setStatusSuccessMessage] = useState(null);
  const [statusErrorMessage, setStatusErrorMessage] = useState(null);

  const fetchApplication = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getApplicationById(id, true);
      if (res?.success && res?.data) {
        setApplication(res.data);
        setSelectedStatus(res.data.status || 'APPLIED');
        setNotes(res.data.notes || '');
      } else {
        setError('Application record not found.');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load application details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplication();
  }, [id]);

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setSavingStatus(true);
    setStatusSuccessMessage(null);
    setStatusErrorMessage(null);
    try {
      const res = await adminService.updateApplicationStatus(id, selectedStatus, notes);
      if (res?.success && res?.data) {
        setApplication(res.data);
        setStatusSuccessMessage('Application status and review notes updated successfully!');
      }
    } catch (err) {
      setStatusErrorMessage(err.response?.data?.message || err.message || 'Failed to update status.');
    } finally {
      setSavingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-64 bg-slate-100 rounded-xl animate-pulse" />
            <div className="h-80 bg-slate-100 rounded-xl animate-pulse" />
          </div>
          <div className="h-96 bg-slate-100 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="space-y-6">
        <Link to="/admin/applications" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Applications</span>
        </Link>
        <ErrorMessage message={error || 'Application not found'} />
      </div>
    );
  }

  const resume = application.resumeDetail;

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="space-y-1">
          <Link
            to="/admin/applications"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>&larr; Back to Applications List</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <span>{application.applicantName}</span>
            <span className="text-slate-400 font-normal">&bull;</span>
            <span className="text-indigo-600 font-semibold">{application.jobTitle}</span>
          </h1>
          <p className="text-xs text-slate-500">
            Applied on {application.appliedAt ? new Date(application.appliedAt).toLocaleString() : 'N/A'}
          </p>
        </div>

        {/* Current status chip */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">Current Stage:</span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
            {application.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols): Job context & Status management */}
        <div className="lg:col-span-1 space-y-6">
          {/* Status Update Card */}
          <Card className="p-5 border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                <span>Update Hiring Stage</span>
              </h3>
            </div>

            {statusSuccessMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-medium">
                {statusSuccessMessage}
              </div>
            )}
            {statusErrorMessage && <ErrorMessage message={statusErrorMessage} />}

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Application Stage
                </label>
                <div className="space-y-1.5">
                  {STATUS_STAGES.map((stage) => (
                    <button
                      key={stage.value}
                      type="button"
                      onClick={() => setSelectedStatus(stage.value)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-lg border text-xs font-semibold transition-all ${
                        selectedStatus === stage.value
                          ? 'border-indigo-600 bg-indigo-50/80 text-indigo-900 ring-2 ring-indigo-500/20'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <stage.icon className="w-4 h-4 text-indigo-600" />
                        <span>{stage.label}</span>
                      </div>
                      {selectedStatus === stage.value && (
                        <span className="text-[10px] font-bold text-indigo-600 uppercase">Selected</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Notes for Candidate
                </label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Congratulations! We would like to invite you for a round 1 technical interview."
                  className="w-full text-xs p-3 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Notes are synced live to the candidate's tracker.
                </span>
              </div>

              <Button
                type="submit"
                disabled={savingStatus}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{savingStatus ? 'Saving...' : 'Update Application Status'}</span>
              </Button>
            </form>
          </Card>

          {/* Job Overview Card */}
          <Card className="p-5 border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-3">
              <Briefcase className="w-4 h-4 text-indigo-600" />
              <span>Target Job Position</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 uppercase tracking-wider font-semibold block">Position</span>
                <span className="font-bold text-slate-900 text-sm">{application.jobTitle}</span>
              </div>
              <div>
                <span className="text-slate-400 uppercase tracking-wider font-semibold block">Company</span>
                <span className="font-medium text-slate-800">{application.company}</span>
              </div>
              <div>
                <span className="text-slate-400 uppercase tracking-wider font-semibold block">Location</span>
                <span className="font-medium text-slate-800">{application.jobLocation}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <div>
                  <span className="text-slate-400 uppercase tracking-wider font-semibold block">Work Mode</span>
                  <span className="font-semibold text-slate-800">{formatWorkMode(application.workMode)}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase tracking-wider font-semibold block">Job Type</span>
                  <span className="font-semibold text-slate-800">{formatJobType(application.jobType)}</span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to={`/jobs/${application.jobId}`}
                target="_blank"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                <span>View Full Job Listing</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </Card>
        </div>

        {/* Right Column (2 cols): Candidate Details & Resume Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Candidate Profile Info & AI Match Score */}
          <Card className="p-5 border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
                  {application.applicantName?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{application.applicantName}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" />
                    <span>{application.applicantEmail}</span>
                  </p>
                </div>
              </div>

              {application.matchScoreSnapshot != null && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <div>
                    <span className="text-[10px] uppercase font-bold text-indigo-600 block leading-tight">
                      AI Match Score
                    </span>
                    <span className="text-sm font-extrabold text-indigo-900">
                      {Math.round(application.matchScoreSnapshot)}% Match
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Applicant details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg">
                <span className="text-slate-400 font-medium block">Applicant ID</span>
                <span className="font-mono text-slate-700 truncate block">{application.userId}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <span className="text-slate-400 font-medium block">Attached Resume</span>
                <span className="font-medium text-slate-800 truncate block">
                  {application.resumeFileName || 'None (Direct Apply)'}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <span className="text-slate-400 font-medium block">Submission Date</span>
                <span className="font-medium text-slate-800">
                  {application.appliedAt ? new Date(application.appliedAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
          </Card>

          {/* Attached Resume Parsed Content */}
          {resume ? (
            <div className="space-y-6">
              {/* Summary */}
              {resume.summary && (
                <Card className="p-5 border-slate-200 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Professional Summary
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                    {resume.summary}
                  </p>
                </Card>
              )}

              {/* Technical Skills */}
              {(resume.skills || []).length > 0 && (
                <Card className="p-5 border-slate-200 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Extracted Skills ({resume.skills.length})
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {resume.skills.map((skill) => (
                      <Badge key={skill.id || skill.name} variant="primary">
                        {skill.name}
                      </Badge>
                    ))}
                  </div>
                </Card>
              )}

              {/* Experience */}
              {(resume.experience || []).length > 0 && (
                <Card className="p-5 border-slate-200 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Building className="w-4 h-4 text-indigo-600" />
                    <span>Work Experience</span>
                  </h4>
                  <div className="space-y-3">
                    {resume.experience.map((exp, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{exp.position}</span>
                          <span className="text-slate-500">
                            {exp.startDate} - {exp.endDate || 'Present'}
                          </span>
                        </div>
                        <div className="text-slate-600">{exp.company} &bull; {exp.location}</div>
                        {exp.description && (
                          <p className="text-slate-600 pt-1 leading-relaxed">{exp.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Education */}
              {(resume.education || []).length > 0 && (
                <Card className="p-5 border-slate-200 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-indigo-600" />
                    <span>Education</span>
                  </h4>
                  <div className="space-y-2">
                    {resume.education.map((edu, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs">
                        <div className="font-bold text-slate-900">{edu.institution}</div>
                        <div className="text-slate-600">
                          {edu.degree} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''}
                        </div>
                        {edu.startYear && (
                          <div className="text-slate-400 mt-0.5">
                            {edu.startYear} - {edu.endYear || 'Present'}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Projects */}
              {(resume.projects || []).length > 0 && (
                <Card className="p-5 border-slate-200 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <FolderGit2 className="w-4 h-4 text-indigo-600" />
                    <span>Projects</span>
                  </h4>
                  <div className="space-y-2">
                    {resume.projects.map((proj, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs space-y-1">
                        <div className="font-bold text-slate-900">{proj.title}</div>
                        {proj.technologies && (
                          <div className="text-indigo-600 font-medium">Tech: {proj.technologies}</div>
                        )}
                        {proj.description && (
                          <p className="text-slate-600 leading-relaxed">{proj.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          ) : (
            <Card className="p-8 border-slate-200 text-center space-y-2">
              <FileText className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="text-sm font-bold text-slate-700">No Resume Extraction Available</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {application.resumeId
                  ? 'A resume was referenced, but its parsed sections have not been populated yet or the file is processing.'
                  : 'The candidate submitted this application directly without attaching an uploaded resume.'}
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
