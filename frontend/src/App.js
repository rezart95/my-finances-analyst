import React, { useContext, useState } from 'react';
import DocumentProcessor from './components/DocumentProcessor';
import './App.css';
import { AuthContext, AuthProvider } from './AuthContext';
import LoginPage from './LoginPage';
import ResultTable from './ResultTable';
import axios from 'axios';

function Dashboard() {
  return (
    <div className="bg-white shadow-xl rounded-xl border border-gray-100 p-8 flex flex-col items-center justify-center min-h-[400px]">
      <h2 className="text-2xl font-bold text-[#0078D4] mb-4">Dashboard</h2>
      <p className="text-gray-500">Data visualizations will appear here.</p>
    </div>
  );
}

function MainApp() {
  const { token, user, logout } = useContext(AuthContext);
  const [tableData, setTableData] = useState(null);
  const [lastFile, setLastFile] = useState(null);
  const [activeTab, setActiveTab] = useState('processor');

  // Called by DocumentProcessor after upload
  const handleShowTable = async (filename) => {
    setTableData(null); // Reset table before fetching new data
    setLastFile(filename);
    try {
      const res = await axios.get(`http://localhost:8000/api/table/${filename}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTableData(res.data);
    } catch (e) {
      setTableData(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eaf1fb] to-[#f6fafd]">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-[#0078D4]">Bank Transactions Scraper</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">{user}</span>
              <button onClick={logout} className="px-3 py-1 rounded bg-[#0078D4] text-white font-semibold hover:bg-[#005A9E] transition-colors">Logout</button>
            </div>
          </div>
          {/* Minimalistic pill tab switcher */}
          <div className="flex justify-center mt-2">
            <div className="flex bg-[#eaf1fb] rounded-full p-1 shadow-inner">
              <button
                className={`px-5 py-1 rounded-full font-semibold transition-colors duration-200 focus:outline-none ${
                  activeTab === 'processor'
                    ? 'bg-[#0078D4] text-white shadow-lg'
                    : 'text-[#0078D4] hover:bg-[#dbeafe]'
                }`}
                onClick={() => setActiveTab('processor')}
              >
                Document Processor
              </button>
              <button
                className={`px-5 py-1 rounded-full font-semibold transition-colors duration-200 focus:outline-none ml-2 ${
                  activeTab === 'dashboard'
                    ? 'bg-[#0078D4] text-white shadow-lg'
                    : 'text-[#0078D4] hover:bg-[#dbeafe]'
                }`}
                onClick={() => setActiveTab('dashboard')}
              >
                Dashboard
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {activeTab === 'processor' && (
          <>
            <DocumentProcessor onShowTable={handleShowTable} />
            {tableData && (
              <ResultTable
                columns={tableData.columns}
                rows={tableData.rows}
                filename={lastFile}
                token={token}
              />
            )}
          </>
        )}
        {activeTab === 'dashboard' && <Dashboard />}
      </main>
    </div>
  );
}

function App() {
  const { token } = useContext(AuthContext);
  return token ? <MainApp /> : <LoginPage />;
}

export default function AppWithProvider() {
  return <AuthProvider><App /></AuthProvider>;
}
