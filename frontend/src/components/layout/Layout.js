/**
 * @fileoverview Main layout component for the application
 * @author My Finances Analyst Team
 * @version 1.0.0
 */

import React, { useContext, useState } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import Header from './Header';
import AboutPage from '../../pages/AboutPage';

/**
 * Layout Component
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 * @returns {JSX.Element} Layout component
 */
export default function Layout({ children, currentTab, onTabChange, userInfo }) {
  const { logout } = useContext(AuthContext);
  const [showAbout, setShowAbout] = useState(false);

  const tabs = [
    'Document Processor',
    'Analytics Dashboard'
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header 
        userName={userInfo?.name || 'User'} 
        onAboutClick={() => setShowAbout(true)}
        onLogout={logout}
      />
      
      <div className="bg-white w-full">
        <div className="flex justify-center py-4">
          <div className="bg-[#0078D4] bg-opacity-10 rounded-full p-1 shadow-inner">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => onTabChange(tab)}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-colors duration-200 ${
                  currentTab === tab
                    ? 'bg-[#0078D4] text-white shadow-md'
                    : 'text-[#0078D4] hover:bg-[#0078D4] hover:bg-opacity-20'
                }`}
                style={{ marginRight: tab !== tabs[tabs.length - 1] ? '4px' : '0' }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="flex-1 px-4 py-6">
        {children}
      </main>

      {/* About Page Modal */}
      {showAbout && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="relative max-w-5xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowAbout(false)}
              className="absolute top-4 right-4 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition-colors"
              aria-label="Close About page"
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <AboutPage />
          </div>
        </div>
      )}
    </div>
  );
}
