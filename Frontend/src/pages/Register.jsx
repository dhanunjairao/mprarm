import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus } from 'lucide-react';

export const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'CITIZEN'
  });
  const { register } = useAuth();
  const navigate = useNavigate();

  const roles = [
    { id: 'CITIZEN', label: 'Citizen (Report Potholes)' },
    { id: 'MUNICIPAL_OFFICER', label: 'Municipal Officer' },
    { id: 'SUPERVISOR', label: 'Supervisor' },
    { id: 'ENGINEER', label: 'Engineer' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = register(formData);
    
    if (user.isApproved) {
      navigate('/');
    } else {
      navigate('/pending');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="flex min-h-screen flex-1 flex-col justify-center px-6 py-12 lg:px-8 bg-surface-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 mx-auto text-white shadow-lg">
          <UserPlus className="w-6 h-6" />
        </div>
        <h2 className="mt-6 text-center text-2xl font-bold leading-9 tracking-tight text-surface-900">
          Create an account
        </h2>
        <p className="mt-2 text-center text-sm text-surface-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold leading-6 text-primary-600 hover:text-primary-500 transition-colors">
            Sign in
          </Link>
        </p>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-[480px]">
        <div className="glass-card px-6 py-12 sm:px-12">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="name" className="label-text">
                Full Name
              </label>
              <div className="mt-2">
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="label-text">
                Email address
              </label>
              <div className="mt-2">
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="john@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label-text">
                Password
              </label>
              <div className="mt-2">
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label htmlFor="role" className="label-text">
                Role
              </label>
              <div className="mt-2">
                <select
                  id="role"
                  name="role"
                  className="input-field"
                  value={formData.role}
                  onChange={handleChange}
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>{r.label}</option>
                  ))}
                </select>
              </div>
              <p className="mt-2 text-xs text-surface-500">
                Note: Non-citizen roles require admin approval before accessing the platform.
              </p>
            </div>

            <div>
              <button type="submit" className="btn-primary w-full mt-4">
                Register
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
