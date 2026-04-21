import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Clock, ArrowLeft } from 'lucide-react';

export const PendingApproval = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen flex-1 flex-col justify-center px-6 py-12 lg:px-8 bg-surface-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="glass-card px-6 py-12 sm:px-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100 mb-6 border-4 border-yellow-50">
            <Clock className="w-8 h-8 text-yellow-600" />
          </div>
          
          <h2 className="text-2xl font-bold tracking-tight text-surface-900 mb-2">
            Awaiting Approval
          </h2>
          
          <p className="text-surface-600 mb-8 leading-relaxed">
            Your registration as <span className="font-semibold text-primary-600 capitalize">{user?.role?.replace('_', ' ')}</span> is currently pending approval by an Administrator. You will gain access once your account is verified.
          </p>

          <button
            onClick={handleLogout}
            className="btn-secondary w-full justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Login
          </button>
        </div>
      </div>
    </div>
  );
};
