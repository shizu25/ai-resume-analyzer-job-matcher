import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import JobFormModal from '../../components/jobs/JobFormModal';
import {
  Briefcase,
  Search,
  Filter,
  Plus,
  Edit,
  Power,
  Trash2,
  ExternalLink,
  MapPin,
  Building,
  CheckCircle2,
  XCircle,
  Eye,
  RefreshCw,
} from 'lucide-react';
import { formatSalary, formatWorkMode, formatJobType } from '../../utils/jobFormatters';

export default function AdminJobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [workModeFilter, setWorkModeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState(''); // 'ALL', 'ACTIVE', 'INACTIVE'

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [viewingJob, setViewingJob] = useState(null);
  const [toggleConfirmJob, setToggleConfirmJob] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState(null);

  useEffect(() => {
    if (searchParams.get('create') === 'true') {
      setShowCreateModal(true);
      searchParams.delete('create');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams]);

  const loadJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (searchQuery.trim()) params.q = searchQuery.trim();
      if (workModeFilter) params.workMode = workModeFilter;
      if (statusFilter === 'ACTIVE') params.isActive = true;
      if (statusFilter === 'INACTIVE') params.isActive = false;

      const res = await adminService.getJobs(params);
      if (res?.success && Array.isArray(res?.data)) {
        setJobs(res.data);
      } else {
        setJobs([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load jobs from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [workModeFilter, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadJobs();
  };

  const handleCreateJob = async (payload) => {
    setSubmitting(true);
    setModalError(null);
    try {
      await adminService.createJob(payload);
      setShowCreateModal(false);
      await loadJobs();
    } catch (err) {
      setModalError(err.response?.data?.message || err.message || 'Failed to create job posting.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateJob = async (payload) => {
    if (!editingJob) return;
    setSubmitting(true);
    setModalError(null);
    try {
      await adminService.updateJob(editingJob.id, payload);
      setEditingJob(null);
      await loadJobs();
    } catch (err) {
      setModalError(err.response?.data?.message || err.message || 'Failed to update job posting.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmToggleStatus = async () => {
    if (!toggleConfirmJob) return;
    try {
      await adminService.toggleJobStatus(toggleConfirmJob.id, !toggleConfirmJob.isActive);
      setToggleConfirmJob(null);
      await loadJobs();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update job status.');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-indigo-600" />
            <span>Job Postings Management</span>
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            onClick={loadJobs}
            disabled={loading}
            className="flex items-center gap-1.5 text-slate-700"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
          <Button
            onClick={() => {
              setModalError(null);
              setShowCreateModal(true);
            }}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Job</span>
          </Button>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {/* Filter and Search Bar */}
      <Card className="p-4 border-slate-200">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by job title, company name, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={workModeFilter}
              onChange={(e) => setWorkModeFilter(e.target.value)}
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="">All Work Modes</option>
              <option value="REMOTE">Remote</option>
              <option value="HYBRID">Hybrid</option>
              <option value="ONSITE">Onsite</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active Only</option>
              <option value="INACTIVE">Inactive (Deactivated)</option>
            </select>

            <Button type="submit" variant="outline" className="text-xs">
              Apply Search
            </Button>
          </div>
        </form>
      </Card>

      {/* Jobs Table */}
      <Card className="overflow-hidden border-slate-200">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-14 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No job postings found"
            description={
              searchQuery || workModeFilter || statusFilter
                ? 'Try adjusting your search criteria or clearing your active filters.'
                : 'No job postings exist in the database yet. Click "Create New Job" to post your first position.'
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100/75 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Job Title & Company</th>
                  <th className="py-3 px-4">Location & Mode</th>
                  <th className="py-3 px-4">Type & Level</th>
                  <th className="py-3 px-4">Compensation</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Title & Company */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                        <span>{job.title}</span>
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <Building className="w-3.5 h-3.5 text-slate-400" />
                        <span>{job.company}</span>
                      </div>
                    </td>

                    {/* Location & Mode */}
                    <td className="py-3.5 px-4">
                      <div className="text-xs text-slate-800 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{job.location}</span>
                      </div>
                      <span className="text-[11px] font-medium text-slate-500 mt-0.5 block">
                        {formatWorkMode(job.workMode)}
                      </span>
                    </td>

                    {/* Type & Level */}
                    <td className="py-3.5 px-4 text-xs">
                      <p className="font-medium text-slate-800">{formatJobType(job.jobType)}</p>
                      <span className="text-slate-500 text-[11px] capitalize">{job.experienceLevel?.toLowerCase()} Level</span>
                    </td>

                    {/* Compensation */}
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-700">
                      {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod)}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 text-center">
                      {job.isActive ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Active</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-300">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Inactive</span>
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        {/* View complete details modal */}
                        <button
                          onClick={() => setViewingJob(job)}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Edit job */}
                        <button
                          onClick={() => {
                            setModalError(null);
                            setEditingJob(job);
                          }}
                          className="p-1.5 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-md transition-colors"
                          title="Edit Job"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        {/* Toggle active / inactive */}
                        <button
                          onClick={() => setToggleConfirmJob(job)}
                          className={`p-1.5 rounded-md transition-colors ${
                            job.isActive
                              ? 'text-rose-600 hover:text-rose-800 hover:bg-rose-50'
                              : 'text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50'
                          }`}
                          title={job.isActive ? 'Deactivate Job' : 'Activate Job'}
                        >
                          <Power className="w-4 h-4" />
                        </button>

                        {/* Open in Candidate View */}
                        <Link
                          to={`/jobs/${job.id}`}
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
                          title="Preview in Candidate Board"
                          target="_blank"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Create Job Modal */}
      {showCreateModal && (
        <JobFormModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateJob}
          initialJob={null}
          submitting={submitting}
          serverError={modalError}
        />
      )}

      {/* Edit Job Modal */}
      {editingJob && (
        <JobFormModal
          isOpen={!!editingJob}
          onClose={() => setEditingJob(null)}
          onSubmit={handleUpdateJob}
          initialJob={editingJob}
          submitting={submitting}
          serverError={modalError}
        />
      )}

      {/* View Job Details Modal */}
      {viewingJob && (
        <Modal
          isOpen={!!viewingJob}
          onClose={() => setViewingJob(null)}
          title={`Job Details: ${viewingJob.title}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold block">Company</span>
                <span className="font-bold text-slate-900">{viewingJob.company}</span>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold block">Location</span>
                <span className="font-bold text-slate-900">{viewingJob.location}</span>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold block">Work Mode</span>
                <span className="font-bold text-slate-900">{formatWorkMode(viewingJob.workMode)}</span>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold block">Status</span>
                <span className={`font-bold ${viewingJob.isActive ? 'text-emerald-600' : 'text-slate-500'}`}>
                  {viewingJob.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Description</h4>
              <p className="text-slate-700 whitespace-pre-line text-sm leading-relaxed p-3 bg-slate-50 rounded-lg border border-slate-100 max-h-60 overflow-y-auto">
                {viewingJob.description}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Required Skills</h4>
              <div className="flex flex-wrap gap-1.5">
                {(viewingJob.requiredSkills || []).map((skill, idx) => (
                  <Badge key={idx} variant="primary">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            {(viewingJob.preferredSkills || []).length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Preferred Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {viewingJob.preferredSkills.map((skill, idx) => (
                    <Badge key={idx} variant="neutral">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-slate-200 flex justify-between items-center">
              <span className="text-xs text-slate-400">
                Created: {new Date(viewingJob.createdAt).toLocaleDateString()}
              </span>
              <Button
                variant="outline"
                onClick={() => setViewingJob(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Confirmation Modal for Deactivate / Activate */}
      {toggleConfirmJob && (
        <Modal
          isOpen={!!toggleConfirmJob}
          onClose={() => setToggleConfirmJob(null)}
          title={toggleConfirmJob.isActive ? 'Deactivate Job Posting' : 'Reactivate Job Posting'}
        >
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              {toggleConfirmJob.isActive ? (
                <>
                  Are you sure you want to deactivate <span className="font-semibold text-slate-900">"{toggleConfirmJob.title}"</span> at <span className="font-semibold text-slate-900">{toggleConfirmJob.company}</span>?
                  <br />
                  <span className="text-xs text-slate-500 mt-2 block">
                    Note: Deactivation will hide this job from candidates on the public job board, but will <strong>safely preserve</strong> all existing candidate applications and match records.
                  </span>
                </>
              ) : (
                <>
                  Are you sure you want to reactivate <span className="font-semibold text-slate-900">"{toggleConfirmJob.title}"</span>?
                  This job will immediately become visible to candidates for new applications.
                </>
              )}
            </p>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200">
              <Button variant="outline" onClick={() => setToggleConfirmJob(null)}>
                Cancel
              </Button>
              <Button
                onClick={handleConfirmToggleStatus}
                className={toggleConfirmJob.isActive ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}
              >
                {toggleConfirmJob.isActive ? 'Deactivate Job' : 'Reactivate Job'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
