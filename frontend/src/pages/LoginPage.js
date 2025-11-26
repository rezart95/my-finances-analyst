import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext';
import GoogleLoginButton from '../components/auth/GoogleLoginButton';

const azureBlue = 'bg-[#0078D4]';
const azureBlueHover = 'hover:bg-[#005A9E]';

export default function LoginPage() {
  const { login } = useContext(AuthContext);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const apiUrl = window.location.hostname === 'localhost'
        ? 'http://localhost:8001/api/auth/login'
        : '/api/auth/login';

      const res = await axios.post(apiUrl, {
        username,
        password
      }, {
        headers: { 'Content-Type': 'application/json' }
      });
      login(res.data.access_token, res.data.user);
    } catch (err) {
      console.error('Login error:', err.response?.data || err.message);
      setError('Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  // Google login handler
  const handleGoogleSuccess = async (id_token) => {
    setLoading(true);
    setError(null);
    try {
      console.log('Starting Google login with token length:', id_token?.length);

      const apiUrl = window.location.hostname === 'localhost'
        ? 'http://localhost:8001/api/auth/google'
        : '/api/auth/google';

      const res = await axios.post(apiUrl, { id_token });
      console.log('Google login successful:', res.data);
      login(res.data.access_token, res.data.user);
    } catch (err) {
      console.error('Google login error:', err.response?.data || err.message);
      setError(`Google login failed: ${err.response?.data?.detail || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#eaf1fb] via-[#f6fafd] to-white py-8 sm:py-12 px-4">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-center">

        {/* Left Side - Branding & Information */}
        <div className="space-y-6 sm:space-y-8">
          {/* Header with Logos */}
          <div className="space-y-4 sm:space-y-6">
            <div className="flex items-center justify-center lg:justify-start space-x-3 sm:space-x-4">
              <img src="/millennium-logo.png" alt="Millennium Bank" className="h-10 sm:h-14 w-auto" />
              <div className="h-8 sm:h-10 w-px bg-gray-300"></div>
              <img src="/azure-logo.png" alt="Azure Document Intelligence" className="h-8 sm:h-10 w-auto" />
            </div>
            <div className="text-center lg:text-left">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0078D4] leading-tight mb-2 sm:mb-3">
                My Finances Analyst
              </h1>
              <p className="text-lg sm:text-xl text-gray-600 font-medium">
                Powered by Azure AI Foundry
              </p>
            </div>
          </div>

          {/* Key Features */}
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-[#eaf1fb] p-6 sm:p-8 space-y-4 sm:space-y-6">
            <h3 className="text-xl sm:text-2xl font-bold text-[#b8004c] mb-3 sm:mb-4">Application Capabilities</h3>

            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-1">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-[#0078D4]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 text-sm sm:text-base">AI-Powered Document Processing</h4>
                  <p className="text-xs sm:text-sm text-gray-600">Azure Document Intelligence extracts structured data from bank statements with 99%+ accuracy</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-1">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-[#0078D4]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 text-sm sm:text-base">Advanced Analytics & Visualizations</h4>
                  <p className="text-xs sm:text-sm text-gray-600">Interactive charts, trend analysis, and category insights across 1,300+ transactions</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-1">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-[#0078D4]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 text-sm sm:text-base">Secure & Scalable Architecture</h4>
                  <p className="text-xs sm:text-sm text-gray-600">Enterprise-grade security with Google OAuth, MySQL database, and FastAPI backend</p>
                </div>
              </div>
            </div>

            {/* Tech Stack Pills */}
            <div className="pt-4 border-t border-gray-200">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Technology Stack</p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full">Azure AI</span>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full">FastAPI</span>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full">MySQL</span>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full">OCR</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Card */}
        <div className="w-full max-w-md mx-auto lg:mx-0">
          <div className="bg-white shadow-2xl rounded-xl sm:rounded-2xl p-6 sm:p-8 border border-gray-100">
            <div className="text-center mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0078D4] mb-2">Welcome Back</h2>
              <p className="text-sm sm:text-base text-gray-600">Sign in with your Google account to access your financial dashboard</p>
            </div>

            {/* Google Sign In */}
            <div className="mb-6">
              <GoogleLoginButton onSuccess={handleGoogleSuccess} />
            </div>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-700 text-sm text-center">{error}</p>
              </div>
            )}

            {loading && (
              <div className="flex items-center justify-center py-4">
                <svg className="animate-spin h-8 w-8 text-[#0078D4]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
            )}

            {/* Security Note */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center justify-center space-x-2 text-xs text-gray-500">
                <svg className="w-4 h-4 text-[#0078D4]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
                <p className="text-center">
                  Secured with <span className="font-semibold text-[#0078D4]">Azure Cloud</span> & <span className="font-semibold text-[#0078D4]">Google OAuth</span>
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
