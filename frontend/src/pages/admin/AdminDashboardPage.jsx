import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import ErrorMessage from '../../components/common/ErrorMessage';
import {
  Users,
  Briefcase,
  CheckCircle2,
  FileSpreadsheet,
  Clock,
  Sparkles,
  Award,
  XCircle,
  RefreshCw,
  Plus,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getStats();
      if (res?.success && res?.data) {
        setStats(res.data);
      } else {
        setError('Failed to retrieve administrative statistics from the server.');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error connecting to database stats.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const totalApps = stats?.totalApplications || 0;
  const appliedCount = stats?.applicationsByStatus?.APPLIED || 0;
  const interviewingCount = stats?.applicationsByStatus?.INTERVIEWING || 0;
  const offerCount = stats?.applicationsByStatus?.OFFER || 0;
  const rejectedCount = stats?.applicationsByStatus?.REJECTED || 0;

  const getPercentage = (count) => {
    if (!totalApps) return 0;
    return Math.round((count / totalApps) * 100);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Admin Overview</h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              Live Database
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            onClick={fetchStats}
            disabled={loading}
            className="flex items-center gap-2 text-slate-700"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
          <Link to="/admin/jobs?create=true">
            <Button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700">
              <Plus className="w-4 h-4" />
              <span>New Job Posting</span>
            </Button>
          </Link>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {/* Primary KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Users */}
        <Card className="p-6 border-slate-200/80 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Registered Users
            </span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            {loading ? (
              <div className="h-8 w-16 bg-slate-100 rounded animate-pulse" />
            ) : (
              <h3 className="text-3xl font-extrabold text-slate-900">{stats?.totalUsers ?? 0}</h3>
            )}
            <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1">
              <span>Candidate accounts registered in PostgreSQL</span>
            </p>
          </div>
        </Card>

        {/* Total Jobs */}
        <Card className="p-6 border-slate-200/80 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Job Postings
            </span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            {loading ? (
              <div className="h-8 w-16 bg-slate-100 rounded animate-pulse" />
            ) : (
              <h3 className="text-3xl font-extrabold text-slate-900">{stats?.totalJobs ?? 0}</h3>
            )}
            <p className="text-xs text-slate-500 mt-1.5">
              Across all categories and work modes
            </p>
          </div>
        </Card>

        {/* Active Jobs */}
        <Card className="p-6 border-slate-200/80 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active Job Postings
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            {loading ? (
              <div className="h-8 w-16 bg-slate-100 rounded animate-pulse" />
            ) : (
              <h3 className="text-3xl font-extrabold text-emerald-600">{stats?.activeJobs ?? 0}</h3>
            )}
            <p className="text-xs text-slate-500 mt-1.5">
              Available for candidate applications
            </p>
          </div>
        </Card>

        {/* Total Applications */}
        <Card className="p-6 border-slate-200/80 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Applications
            </span>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            {loading ? (
              <div className="h-8 w-16 bg-slate-100 rounded animate-pulse" />
            ) : (
              <h3 className="text-3xl font-extrabold text-slate-900">{stats?.totalApplications ?? 0}</h3>
            )}
            <p className="text-xs text-slate-500 mt-1.5">
              Submitted candidate submissions
            </p>
          </div>
        </Card>
      </div>

      {/* Application Status Distribution Breakdown */}
      <Card className="p-6 border-slate-200/80 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              <span>Application Pipeline Status Breakdown</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Current state of all candidate submissions tracked in the system.
            </p>
          </div>
          <Link
            to="/admin/applications"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <span>Manage All Applications</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Status Grid Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* APPLIED */}
          <Link
            to="/admin/applications?status=APPLIED"
            className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 hover:bg-blue-50/80 transition-colors group"
          >
            <div className="flex items-center justify-between text-blue-700">
              <span className="text-xs font-bold uppercase tracking-wider">Applied (New)</span>
              <Clock className="w-4 h-4 text-blue-600" />
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-slate-900">{appliedCount}</span>
              <span className="text-xs font-semibold text-blue-600">{getPercentage(appliedCount)}%</span>
            </div>
            <div className="w-full bg-blue-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
              <div
                className="bg-blue-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${getPercentage(appliedCount)}%` }}
              />
            </div>
          </Link>

          {/* INTERVIEWING */}
          <Link
            to="/admin/applications?status=INTERVIEWING"
            className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 hover:bg-amber-50/80 transition-colors group"
          >
            <div className="flex items-center justify-between text-amber-700">
              <span className="text-xs font-bold uppercase tracking-wider">Interviewing</span>
              <Sparkles className="w-4 h-4 text-amber-600" />
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-slate-900">{interviewingCount}</span>
              <span className="text-xs font-semibold text-amber-600">{getPercentage(interviewingCount)}%</span>
            </div>
            <div className="w-full bg-amber-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
              <div
                className="bg-amber-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${getPercentage(interviewingCount)}%` }}
              />
            </div>
          </Link>

          {/* OFFER */}
          <Link
            to="/admin/applications?status=OFFER"
            className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50/80 transition-colors group"
          >
            <div className="flex items-center justify-between text-emerald-700">
              <span className="text-xs font-bold uppercase tracking-wider">Offer Extended</span>
              <Award className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-slate-900">{offerCount}</span>
              <span className="text-xs font-semibold text-emerald-600">{getPercentage(offerCount)}%</span>
            </div>
            <div className="w-full bg-emerald-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
              <div
                className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${getPercentage(offerCount)}%` }}
              />
            </div>
          </Link>

          {/* REJECTED */}
          <Link
            to="/admin/applications?status=REJECTED"
            className="p-4 rounded-xl border border-rose-200 bg-rose-50/40 hover:bg-rose-50/80 transition-colors group"
          >
            <div className="flex items-center justify-between text-rose-700">
              <span className="text-xs font-bold uppercase tracking-wider">Rejected</span>
              <XCircle className="w-4 h-4 text-rose-600" />
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-slate-900">{rejectedCount}</span>
              <span className="text-xs font-semibold text-rose-600">{getPercentage(rejectedCount)}%</span>
            </div>
            <div className="w-full bg-rose-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
              <div
                className="bg-rose-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${getPercentage(rejectedCount)}%` }}
              />
            </div>
          </Link>
        </div>
      </Card>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-6 border-slate-200/80 flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Briefcase className="w-6 h-6" />
          </div>
          <div className="flex-1 space-y-2">
            <h3 className="font-bold text-slate-900 text-base">Job Postings Management</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Create, edit, search, and activate/deactivate job listings on the platform. Changes are reflected instantaneously in the user-side Job Board.
            </p>
            <div className="pt-2">
              <Link to="/admin/jobs">
                <Button variant="outline" className="text-xs text-indigo-600 border-indigo-200 hover:bg-indigo-50">
                  Open Job Management &rarr;
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        <Card className="p-6 border-slate-200/80 flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div className="flex-1 space-y-2">
            <h3 className="font-bold text-slate-900 text-base">Candidate Applications Review</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Inspect candidate submissions, view AI match scores and resume extractions, and update hiring statuses with candidate-visible notes.
            </p>
            <div className="pt-2">
              <Link to="/admin/applications">
                <Button variant="outline" className="text-xs text-purple-600 border-purple-200 hover:bg-purple-50">
                  Open Applications &rarr;
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
