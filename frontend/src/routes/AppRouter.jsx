import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';

const Login = lazy(() => import('../pages/auth/Login'));
const Register = lazy(() => import('../pages/auth/Register'));
const StoreList = lazy(() => import('../pages/stores/StoreList'));
const StoreDetail = lazy(() => import('../pages/stores/StoreDetail'));
const Profile = lazy(() => import('../pages/shared/Profile'));
const UserDashboard = lazy(() => import('../pages/user/UserDashboard'));
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const UserManagement = lazy(() => import('../pages/admin/UserManagement'));
const StoreManagement = lazy(() => import('../pages/admin/StoreManagement'));
const OwnerDashboard = lazy(() => import('../pages/owner/OwnerDashboard'));

export default function AppRouter() {
  return (
    <Router>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
        <Routes>
          <Route path="/" element={<Navigate to="/stores" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/stores" element={<StoreList />} />
          <Route path="/stores/:id" element={<StoreDetail />} />

          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
          <Route path="/ratings/my" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />

          <Route path="/admin/dashboard" element={<RoleRoute roles={[ 'admin' ]}><AdminDashboard /></RoleRoute>} />
          <Route path="/admin/users" element={<RoleRoute roles={[ 'admin' ]}><UserManagement /></RoleRoute>} />
          <Route path="/admin/stores" element={<RoleRoute roles={[ 'admin' ]}><StoreManagement /></RoleRoute>} />
          <Route path="/ratings" element={<RoleRoute roles={[ 'owner' ]}><OwnerDashboard /></RoleRoute>} />

          <Route path="/owner/dashboard" element={<RoleRoute roles={[ 'owner' ]}><OwnerDashboard /></RoleRoute>} />

          <Route path="/unauthorized" element={<div className="p-6">Unauthorized</div>} />
          <Route path="*" element={<div className="p-6">404 - Not Found</div>} />
        </Routes>
      </Suspense>
    </Router>
  );
}
