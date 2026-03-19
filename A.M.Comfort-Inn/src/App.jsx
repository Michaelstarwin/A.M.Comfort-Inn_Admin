import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminDashboard from './pages/Admin/AdminDashboard.jsx';

function App() {
  return (
    <div className="app">
      <Routes>
        <Route path="/admin/*" element={<AdminDashboard />} />
        {/* Redirect root and all other paths to /admin */}
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </div>
  );
}

export default App;
