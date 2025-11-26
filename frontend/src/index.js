import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/index.css';
import App from './App';

console.log('React app starting...');
console.log('API URL:', process.env.REACT_APP_API_URL);
console.log('Google Client ID:', process.env.REACT_APP_GOOGLE_CLIENT_ID);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
