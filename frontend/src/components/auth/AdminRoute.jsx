import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert } from 'lucide-react';
import Button from '../common/Button';

export default function AdminRoute({ children }) {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (user?.role !== 'ROLE_ADMIN') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl p-8 border border-slate-200 shadow-xl text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Access Restricted</h2>
          <p className="text-sm text-slate-600">
            You are signed in as <span className="font-semibold text-slate-800">{user?.email}</span> (Candidate account).
            Administrative privileges are required to access the Admin Console.
          </p>
          <div className="pt-2 flex flex-col gap-2.5">
            <Button
              variant="outline"
              onClick={() => {
                window.location.href = '/resumes';
              }}
              className="w-full"
            >
              Return to Candidate Portal
            </Button>
            <Button
              onClick={async () => {
                await logout();
                window.location.href = '/admin/login';
              }}
              className="w-full bg-slate-900 hover:bg-slate-800"
            >
              Sign In as Administrator
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
