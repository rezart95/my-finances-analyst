import React from 'react';
import DocumentProcessor from './components/DocumentProcessor';
import './App.css';

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                Bank Statement Processor
              </h1>
            </div>
            <div className="text-sm text-gray-500">
              Extract transaction data from PDF statements
            </div>
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <DocumentProcessor />
      </main>
    </div>
  );
}

export default App;
