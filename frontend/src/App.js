/**
 * @fileoverview Main application component with authentication and dashboard routing
 * @author My Finances Analyst Team
 * @version 1.0.0
 */

import React, { useContext, useState } from 'react';
import { AuthContext, AuthProvider } from './contexts/AuthContext';
import Layout from './components/layout/Layout';
import LoginPage from './pages/LoginPage';
import DocumentUpload from './components/upload/DocumentUpload';
import Dashboard from './components/dashboard/Dashboard';
import LoadingSpinner from './components/ui/LoadingSpinner';
import './styles/App.css';

/**
 * Main App Component (authenticated portion)
 * @returns {JSX.Element} The main application component
 */
function MainApp() {
  const { user, loading, token } = useContext(AuthContext);
  const [currentTab, setCurrentTab] = useState('Document Processor');

  console.log('MainApp render - user:', user, 'loading:', loading, 'token:', token);

  // Show loading spinner while authentication is initializing
  if (loading) {
    console.log('Showing loading spinner');
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner />
      </div>
    );
  }

  // Show login page if user is not authenticated
  if (!user && !token) {
    console.log('Showing login page - no user or token');
    return <LoginPage />;
  }

  /**
   * Handle tab change
   * @param {string} tab - The tab to switch to
   */
  const handleTabChange = (tab) => {
    setCurrentTab(tab);
  };

  /**
   * Render the main content based on current tab
   * @returns {JSX.Element} The appropriate component for the current tab
   */
  const renderMainContent = () => {
    switch (currentTab) {
      case 'Document Processor':
        return (
          <div className="w-full">
            <DocumentUpload />
          </div>
        );
      case 'Analytics Dashboard':
        return (
          <div className="w-full">
            <Dashboard />
          </div>
        );
      default:
        return (
          <div className="w-full">
            <DocumentUpload />
          </div>
        );
    }
  };

  return (
    <Layout 
      currentTab={currentTab}
      onTabChange={handleTabChange}
      userInfo={user}
    >
      {renderMainContent()}
    </Layout>
  );
}

/**
 * App Component with AuthProvider wrapper
 * @returns {JSX.Element} The root application component
 */
export default function App() {
  console.log('App component rendering');
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
