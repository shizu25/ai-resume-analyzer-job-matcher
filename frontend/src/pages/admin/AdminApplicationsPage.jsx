import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import {
  FileSpreadsheet,
  Search,
  Filter,
  User,
  Briefcase,
  Calendar,
  Sparkles,
  Edit3,
  Eye,
  RefreshCw,
  Clock,
  Award,
  XCircle,
  FileText,
} from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'APPLIED', label: 'Applied (New)', badge: 'info', icon: Clock },
  { value: 'INTERVIEWING', label: 'Interviewing', badge: 'warning', icon: Sparkles },
  { value: 'OFFER', label: 'Offer Extended', badge: 'success', icon: Award },
  { value: 'REJECTED', label: 'Rejected', badge: 'danger', icon: XCircle },
];

export default function AdminApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [applications, setApplications] = useState([]);
  const [jobsList, setJobsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get('status') || '');
  const [selectedJobId, setSelectedJobId] = useState(searchParams.get('jobId') || '');

  // Status Update Modal
  const [updatingApp, setUpdatingApp] = useState(null);
  const [nextStatus, setNextStatus] = useState('APPLIED');
  const [statusNotes, setStatusNotes] = useState('');
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState(null);

  useEffect(() => {
    // Sync URL search params
    const statusParam = searchParams.get('status');
    if (statusParam) setSelectedStatus(statusParam);
    const jobParam = searchParams.get('jobId');
    if (jobParam) setSelectedJobId(jobParam);
  }, [searchParams]);

  const loadJobsList = async () => {
    try {
      const res = await adminService.getJobs();
      if (res?.success && Array.isArray(res?.data)) {
        setJobsList(res.data);
      }
    } catch {
      // Ignore background jobs load failure
    }
  };

  const loadApplications = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (searchQuery.trim()) params.q = searchQuery.trim();
      if (selectedStatus) params.status = selectedStatus;
      if (selectedJobId) params.jobId = selectedJobId;

      const res = await adminService.getApplications(params);
      if (res?.success && Array.isArray(res?.data)) {
        setApplications(res.data);
      } else {
        setApplications([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobsList();
  }, []);

  useEffect(() => {
    loadApplications();
  }, [selectedStatus, selectedJobId]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadApplications();
  };

  const handleOpenStatusModal = (app) => {
    setUpdatingApp(app);
    setNextStatus(app.status || 'APPLIED');
    setStatusNotes(app.notes || '');
    setUpdateError(null);
  };

  const handleSaveStatus = async (e) => {
    e.preventDefault();
    if (!updatingApp) return;
    setUpdating(true);
    setUpdateError(null);
    try {
      await adminService.updateApplicationStatus(updatingApp.id, nextStatus, statusNotes);
      setUpdatingApp(null);
      await loadApplications();
    } catch (err) {
      setUpdateError(err.response?.data?.message || err.message || 'Failed to update application status.');
    } finally {
      setUpdating(false);
    }
  };

  const renderStatusBadge = (status) => {
    switch (status) {
      case 'APPLIED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Clock className="w-3.5 h-3.5" />
            <span>Applied</span>
          </span>
        );
      case 'INTERVIEWING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interviewing</span>
          </span>
        );
      case 'OFFER':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Award className="w-3.5 h-3.5" />
            <span>Offer Extended</span>
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5" />
            <span>Rejected</span>
          </span>
        );
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  const renderMatchScore = (score) => {
    if (score == null) {
      return <span className="text-xs text-slate-400">N/A</span>;
    }
    const rounded = Math.round(score);
    let color = 'bg-slate-100 text-slate-700 border-slate-200';
    if (rounded >= 80) color = 'bg-emerald-50 text-emerald-700 border-emerald-200 font-bold';
    else if (rounded >= 60) color = 'bg-indigo-50 text-indigo-700 border-indigo-200 font-bold';
    else color = 'bg-amber-50 text-amber-700 border-amber-200 font-bold';

    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs border ${color}`}>
        {rounded}% Match
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-indigo-600" />
            <span>Application Management</span>
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            onClick={loadApplications}
            disabled={loading}
            className="flex items-center gap-1.5 text-slate-700"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {/* Filter and Search Bar */}
      <Card className="p-4 border-slate-200 space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by applicant name, email, or job title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedJobId}
              onChange={(e) => {
                setSelectedJobId(e.target.value);
                const nextParams = new URLSearchParams(searchParams);
                if (e.target.value) nextParams.set('jobId', e.target.value);
                else nextParams.delete('jobId');
                setSearchParams(nextParams);
              }}
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 max-w-xs"
            >
              <option value="">All Job Postings</option>
              {jobsList.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} ({j.company})
                </option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                const nextParams = new URLSearchParams(searchParams);
                if (e.target.value) nextParams.set('status', e.target.value);
                else nextParams.delete('status');
                setSearchParams(nextParams);
              }}
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="">All Statuses</option>
              <option value="APPLIED">Applied</option>
              <option value="INTERVIEWING">Interviewing</option>
              <option value="OFFER">Offer</option>
              <option value="REJECTED">Rejected</option>
            </select>

            <Button type="submit" variant="outline" className="text-xs">
              Search
            </Button>
          </div>
        </form>

        {/* Status Filter Quick Badges */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100 text-xs">
          <span className="text-slate-500 font-medium mr-1">Filter stage:</span>
          <button
            type="button"
            onClick={() => {
              setSelectedStatus('');
              const next = new URLSearchParams(searchParams);
              next.delete('status');
              setSearchParams(next);
            }}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              !selectedStatus
                ? 'bg-slate-900 text-white font-semibold'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({applications.length})
          </button>
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                const nextVal = selectedStatus === opt.value ? '' : opt.value;
                setSelectedStatus(nextVal);
                const next = new URLSearchParams(searchParams);
                if (nextVal) next.set('status', nextVal);
                else next.delete('status');
                setSearchParams(next);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                selectedStatus === opt.value
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Applications Table */}
      <Card className="overflow-hidden border-slate-200">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-14 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : applications.length === 0 ? (
          <EmptyState
            icon={FileSpreadsheet}
            title="No applications found"
            description={
              searchQuery || selectedStatus || selectedJobId
                ? 'No candidate submissions match your current filters. Clear your filters to view all applications.'
                : 'No candidate applications have been submitted yet.'
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100/75 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Applicant</th>
                  <th className="py-3 px-4">Target Job Posting</th>
                  <th className="py-3 px-4 text-center">Match Score</th>
                  <th className="py-3 px-4">Submission Date</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Applicant */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>{app.applicantName || 'Anonymous Applicant'}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        <span>{app.applicantEmail}</span>
                      </div>
                      {app.resumeFileName && (
                        <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <FileText className="w-3 h-3 text-slate-400" />
                          <span className="truncate max-w-[180px]">{app.resumeFileName}</span>
                        </div>
                      )}
                    </td>

                    {/* Job Title & Company */}
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-900 flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                        <span>{app.jobTitle}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        <span>{app.company} &bull; {app.jobLocation}</span>
                      </div>
                    </td>

                    {/* Match Score */}
                    <td className="py-3.5 px-4 text-center">
                      {renderMatchScore(app.matchScoreSnapshot)}
                    </td>

                    {/* Submission Date */}
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4 text-center">
                      {renderStatusBadge(app.status)}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/admin/applications/${app.id}`}
                          className="px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Details</span>
                        </Link>

                        <button
                          onClick={() => handleOpenStatusModal(app)}
                          className="px-2.5 py-1 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors inline-flex items-center gap-1"
                          title="Update Status"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Update</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Quick Status Update Modal */}
      {updatingApp && (
        <Modal
          isOpen={!!updatingApp}
          onClose={() => setUpdatingApp(null)}
          title={`Update Status: ${updatingApp.applicantName}`}
        >
          <form onSubmit={handleSaveStatus} className="space-y-4">
            {updateError && <ErrorMessage message={updateError} />}

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
              <div>
                <span className="text-slate-500 font-medium">Job Position: </span>
                <span className="font-semibold text-slate-800">{updatingApp.jobTitle} ({updatingApp.company})</span>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Applicant: </span>
                <span className="font-semibold text-slate-800">{updatingApp.applicantEmail}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Hiring Stage
              </label>
              <div className="grid grid-cols-2 gap-2">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setNextStatus(opt.value)}
                    className={`flex items-center gap-2 p-3 rounded-lg border text-left text-xs font-semibold transition-all ${
                      nextStatus === opt.value
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <opt.icon className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Review Notes & Feedback (Candidate Visible)
              </label>
              <textarea
                rows={3}
                value={statusNotes}
                onChange={(e) => setStatusNotes(e.target.value)}
                placeholder="e.g., Shortlisted for technical round. Interview invitation sent via email."
                className="w-full text-xs p-3 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">
                This note will be visible in the candidate's application tracker.
              </span>
            </div>

            <div className="pt-3 border-t border-slate-200 flex justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setUpdatingApp(null)}
                disabled={updating}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updating}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
              >
                {updating ? 'Saving Status...' : 'Save & Update Candidate Tracker'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
