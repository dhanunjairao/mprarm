import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AlertCircle, Shield, Clock, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LandingPage = () => {
  const { user } = useAuth();

  // If user is already logged in, maybe we don't force redirect, but we can offer a button to Dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-surface-50 flex flex-col font-sans">
      <header className="bg-white/80 backdrop-blur-md border-b border-surface-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
              <span className="text-white font-bold text-lg">P</span>
            </div>
            <span className="text-xl font-bold text-primary-900">PotholeFix</span>
          </div>
          <div className="flex gap-4">
            <Link to="/login" className="text-surface-600 hover:text-surface-900 font-medium px-4 py-2">Sign in</Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center -mt-16 text-center px-4">
        <div className="max-w-3xl space-y-8">
          <h1 className="text-5xl md:text-6xl font-extrabold text-surface-900 tracking-tight">
            Fixing our roads <span className="text-primary-600">together.</span>
          </h1>
          <p className="text-xl text-surface-600 max-w-2xl mx-auto leading-relaxed">
            PotholeFix is the leading municipal tracking system connecting citizens, engineers, and supervisors to repair infrastructure actively and safely.
          </p>
          
          <div className="flex justify-center gap-4 pt-8">
            <Link to="/login" className="btn-primary text-lg px-8 py-3 rounded-full">
              Sign In
            </Link>
            <Link to="/register" className="btn-secondary text-lg px-8 py-3 rounded-full bg-white shadow-sm ring-1 ring-surface-300">
              Create an Account
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto w-full mt-24">
          <div className="glass-card p-6 flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-surface-900">Report Instantly</h3>
            <p className="text-surface-600 mt-2">Citizens can mark pothole damage and severity dynamically on municipal grids.</p>
          </div>

          <div className="glass-card p-6 flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-4">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-surface-900">Smart Triage</h3>
            <p className="text-surface-600 mt-2">Officers and supervisors assign tasks effectively ensuring safety comes first.</p>
          </div>

          <div className="glass-card p-6 flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center mb-4">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-surface-900">Rapid Repairs</h3>
            <p className="text-surface-600 mt-2">Engineers get live work-orders helping them fulfill service level agreements faster.</p>
          </div>
        </div>
      </main>
    </div>
  );
};
