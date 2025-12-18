import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { Dashboard } from './pages/dashboard/Dashboard';
import { NetworkCreate } from './pages/dashboard/NetworkCreate';
import { NetworkDetail } from './pages/dashboard/NetworkDetail';
import { MyNetworks } from './pages/dashboard/MyNetworks';
import { Settings } from './pages/dashboard/Settings';
import { Login } from './pages/auth/Login';
import { Signup } from './pages/auth/Signup';
import { BlogRoot } from './pages/blog/BlogRoot';
import { BlogHomeDispatcher } from './pages/blog/BlogHomeDispatcher';
import { BlogArticleDispatcher } from './pages/blog/BlogArticleDispatcher';
import { AuthProvider } from './context/AuthContext';

import { ProtectedRoute } from './components/auth/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/register" element={<Navigate to="/signup" replace />} />
          
          {/* Blog Routes */}
          <Route path="/blog/:domain" element={<BlogRoot />}>
            <Route index element={<BlogHomeDispatcher />} />
            <Route path="article/:articleSlug" element={<BlogArticleDispatcher />} />
          </Route>

          {/* Protected Dashboard Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="create" element={<NetworkCreate />} />
            <Route path="network/:id" element={<NetworkDetail />} />
            <Route path="networks" element={<MyNetworks />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Redirect root to dashboard (or landing page later) */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
