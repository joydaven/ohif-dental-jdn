import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Use direct backend URL as proxy isn't working
      // TODO: Fix proxy configuration in rsbuild.config.ts
      const response = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Backend server is not responding. Please ensure the backend is running on port 3001.');
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Login failed');
      }

      // Store token in localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Navigate to local DICOM upload for dental imaging
      // This allows dentists to drag & drop their dental images
      // After upload, it will automatically open in dental mode
      navigate('/');
    } catch (err) {
      setError(err.message || 'An error occurred during login');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setEmail('demo@dental.com');
    setPassword('demo123');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-primary-dark p-8 shadow-xl">
        {/* Logo/Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-primary-light">
            Dental OHIF Viewer
          </h1>
          <p className="mt-2 text-sm text-common-light">
            Sign in to access your dental imaging platform
          </p>
        </div>

        {/* Login Form */}
        <form
          className="mt-8 space-y-6"
          onSubmit={handleSubmit}
        >
          <div className="space-y-4">
            {/* Email Input */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-common-bright"
              >
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="mt-1 w-full rounded border border-inputfield-main bg-black px-3 py-2 text-white placeholder-inputfield-placeholder shadow-sm transition duration-300 focus:border-inputfield-focus focus:outline-none disabled:border-inputfield-disabled"
                placeholder="demo@dental.com"
              />
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-common-bright"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="mt-1 w-full rounded border border-inputfield-main bg-black px-3 py-2 text-white placeholder-inputfield-placeholder shadow-sm transition duration-300 focus:border-inputfield-focus focus:outline-none disabled:border-inputfield-disabled"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded border border-red-500 bg-red-900/20 p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded bg-primary-active px-4 py-2 font-medium text-white transition duration-300 hover:bg-primary-light focus:outline-none focus:ring-2 focus:ring-primary-light focus:ring-offset-2 focus:ring-offset-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </div>

          {/* Demo Credentials Button */}
          <div className="text-center">
            <button
              type="button"
              onClick={handleDemoLogin}
              className="text-sm text-primary-light hover:text-primary-active"
            >
              Use Demo Credentials
            </button>
          </div>
        </form>

        {/* Demo Info */}
        <div className="mt-6 rounded border border-secondary-light bg-secondary-main/20 p-4">
          <p className="text-xs font-semibold text-common-bright">
            Demo Credentials:
          </p>
          <div className="mt-2 space-y-1 text-xs text-common-light">
            <p>
              <span className="font-medium">Email:</span> demo@dental.com
            </p>
            <p>
              <span className="font-medium">Password:</span> demo123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

