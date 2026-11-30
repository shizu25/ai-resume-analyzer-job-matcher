import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FileText,
  Briefcase,
  ShieldCheck,
  User,
  ArrowRight,
  CheckCircle2,
  Layers,
  Compass,
  FileCheck,
  Building2,
  TrendingUp,
} from 'lucide-react';
import Button from '../../components/common/Button';

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm shadow-indigo-200">
              <Briefcase className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-slate-900 text-xl tracking-tight">
              HireMe<span className="text-indigo-600">.in</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-2.5">
                <span className="text-xs text-slate-500 hidden sm:inline">
                  Signed in as <strong className="text-slate-700">{user?.fullName || user?.email}</strong>
                </span>
                <Button
                  onClick={() =>
                    navigate(user?.role === 'ROLE_ADMIN' ? '/admin/dashboard' : '/resumes')
                  }
                  size="sm"
                  className="flex items-center gap-1.5"
                >
                  Go to {user?.role === 'ROLE_ADMIN' ? 'Admin Console' : 'Dashboard'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="outline" size="sm" className="text-xs">
                    Applicant Login
                  </Button>
                </Link>
                <Link to="/admin/login">
                  <Button
                    size="sm"
                    className="text-xs bg-slate-900 hover:bg-slate-800 text-white border border-slate-800"
                  >
                    Admin Login
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              <Building2 className="w-3.5 h-3.5" />
              Employment & Career Management Platform
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Connecting Talent with Opportunity
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Select your portal below to access recruitment management or applicant career tools.
            </p>
          </div>

          {/* Two Portals Selection Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mt-12">
            {/* Applicant Portal Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-600" />

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <User className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
                    Candidates
                  </span>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                    Applicant Portal
                  </h2>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    Upload and manage resumes, explore available job openings, create tailored resume versions, and monitor your submitted job applications.
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <div className="flex items-start gap-2.5 text-xs text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Upload & organize multiple resume documents</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Browse and apply to verified corporate job postings</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Generate structured skill roadmaps for target positions</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Track real-time hiring progress across your applications</span>
                  </div>
                </div>
              </div>

              <div className="pt-8 space-y-3">
                <Button
                  onClick={() => navigate('/login')}
                  className="w-full justify-center py-2.5 text-sm font-semibold flex items-center gap-2 shadow-sm"
                >
                  Applicant Login
                  <ArrowRight className="w-4 h-4" />
                </Button>

                <p className="text-center text-xs text-slate-500">
                  New to HireMe.in?{' '}
                  <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700">
                    Create an applicant account
                  </Link>
                </p>
              </div>
            </div>

            {/* Administrator Portal Card */}
            <div className="bg-slate-900 rounded-2xl border border-slate-800 p-8 shadow-sm hover:shadow-xl hover:border-slate-700 transition-all flex flex-col justify-between text-white relative overflow-hidden group">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-500" />

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 text-indigo-400 flex items-center justify-center border border-slate-700 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300 bg-slate-800 px-2.5 py-1 rounded-full border border-slate-700">
                    Administrators
                  </span>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">
                    Administrator Portal
                  </h2>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    Dedicated hiring dashboard to manage job postings, review applicant submissions, inspect candidate resumes, and manage pipeline decisions.
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-800">
                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Create, update, and manage job listings</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Review all candidate submissions with attached resumes</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Update hiring stages: Shortlisted, In Review, Accepted</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Monitor recruitment statistics and candidate volume</span>
                  </div>
                </div>
              </div>

              <div className="pt-8 space-y-3">
                <button
                  onClick={() => navigate('/admin/login')}
                  className="w-full justify-center py-2.5 text-sm font-semibold flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors shadow-md shadow-indigo-950"
                >
                  Admin Login
                  <ArrowRight className="w-4 h-4" />
                </button>

                <p className="text-center text-[11px] text-slate-400">
                  Secured area. Requires verified administrator credentials.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Platform Overview Highlights */}
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto pt-10 border-t border-slate-200/80">
            <div className="text-center p-4">
              <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-2.5">
                <FileCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Structured Resume Parsing</h3>
              <p className="text-xs text-slate-500 mt-1">
                Parse and structure candidate experience, education, and skills cleanly.
              </p>
            </div>

            <div className="text-center p-4">
              <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-2.5">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Tailored Resume Versions</h3>
              <p className="text-xs text-slate-500 mt-1">
                Maintain and export dedicated variants for different target job roles.
              </p>
            </div>

            <div className="text-center p-4">
              <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-2.5">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">End-to-End Tracking</h3>
              <p className="text-xs text-slate-500 mt-1">
                Transparent application lifecycle from initial submission to final placement.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">HireMe.in</span>
            <span>&bull;</span>
            <span>Employment & Recruitment Platform</span>
          </div>
          <div>
            &copy; {new Date().getFullYear()} HireMe.in. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
