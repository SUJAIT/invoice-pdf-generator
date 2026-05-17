import React from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          fontFamily: "'DM Sans', sans-serif",
          fontSize: '13px',
          background: '#1A1A2E',
          color: '#fff',
          border: '1px solid rgba(201,168,76,0.3)',
        },
        success: { iconTheme: { primary: '#C9A84C', secondary: '#1A1A2E' } },
        error:   { iconTheme: { primary: '#E74C3C', secondary: '#fff' } },
      }}
    />
  </React.StrictMode>
);
