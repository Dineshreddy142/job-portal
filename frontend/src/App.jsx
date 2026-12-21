import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import ProtectedRoute from './components/common/ProtectedRoute';
const Login = React.lazy(() => import('./pages/Login'));
const ForgotPassword = React.lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = React.lazy(() => import('./pages/ResetPassword'));
const Register = React.lazy(() => import('./pages/Register'));

const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
import RecruiterLayout from './layouts/RecruiterLayout';
const RecruiterOverview = React.lazy(() => import('./pages/RecruiterOverview'));
const SavedJobs = React.lazy(() => import('./pages/SavedJobs'));
const RecruiterJobs = React.lazy(() => import('./pages/RecruiterJobs'));
const RecruiterApplicants = React.lazy(() => import('./pages/RecruiterApplicants'));
const Profile = React.lazy(() => import('./pages/Profile'));
const Jobs = React.lazy(() => import('./pages/Jobs'));
const MyApplications = React.lazy(() => import('./pages/MyApplications'));
const Notifications = React.lazy(() => import('./pages/Notifications'));
const MailInbox = React.lazy(() => import('./pages/MailInbox'));
import MainLayout from './layouts/MainLayout';
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const JobDetails = React.lazy(() => import('./pages/JobDetails'));


import Home from './pages/Home';
const Interviews = React.lazy(() => import('./pages/Interviews'));
const AiMatcher = React.lazy(() => import('./pages/AiMatcher'));
const SecurityDashboard = React.lazy(() => import('./pages/SecurityDashboard'));
const Companies = React.lazy(() => import('./pages/Companies'));
const Resources = React.lazy(() => import('./pages/Resources'));
const Contact = React.lazy(() => import('./pages/Contact'));
const NotFound = React.lazy(() => import('./pages/NotFound'));



const App = () => {
  return (
    <BrowserRouter>
      <React.Suspense fallback={<div className="p-12 text-center" role="status">Loading page…</div>}>
      <Routes>
        {/* Public Routes (no auth required) */}
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/register" element={<Register />} />

        {/* Recruiter Dashboard Routes (Sidebar Layout) â€” Recruiter & Security Admin only */}
        <Route path="/recruiter" element={
          <ProtectedRoute allowedRoles={['RECRUITER', 'SECURITY_ADMIN', 'ADMIN']}>
            <RecruiterLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<RecruiterOverview />} />
          <Route path="jobs" element={<RecruiterJobs key="list" />} />
          <Route path="post-job" element={<RecruiterJobs key="create" create />} />
          <Route path="applicants" element={<RecruiterApplicants />} />
          <Route path="ai-matcher" element={<AiMatcher />} />
          <Route path="security/dashboard" element={
            <ProtectedRoute allowedRoles={['SECURITY_ADMIN', 'ADMIN']}>
              <SecurityDashboard />
            </ProtectedRoute>
          } />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* Main Layout Routes â€” require authentication */}
        <Route element={<MainLayout />}>
          {/* Public pages */}
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/companies" element={<Companies />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/contact" element={<Contact />} />

          {/* Protected routes â€” any authenticated user */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/notifications" element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          } />
          <Route path="/inbox" element={
            <ProtectedRoute>
              <MailInbox />
            </ProtectedRoute>
          } />

          {/* Job Seeker routes */}
          <Route path="/my-applications" element={
            <ProtectedRoute allowedRoles={['JOB_SEEKER']}>
              <MyApplications />
            </ProtectedRoute>
          } />
          <Route path="/saved-jobs" element={
            <ProtectedRoute allowedRoles={['JOB_SEEKER']}>
              <SavedJobs />
            </ProtectedRoute>
          } />
          <Route path="/resume-upload" element={
            <ProtectedRoute allowedRoles={['JOB_SEEKER']}>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/interviews" element={
            <ProtectedRoute>
              <Interviews />
            </ProtectedRoute>
          } />

          {/* Admin routes */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/jobs" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/reports" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/security" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <SecurityDashboard />
            </ProtectedRoute>
          } />

          {/* Recruiter analytics */}
          <Route path="/recruiter/analytics" element={
            <ProtectedRoute allowedRoles={['RECRUITER']}>
              <RecruiterOverview />
            </ProtectedRoute>
          } />
        </Route>
        
        {/* Catch-all 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      </React.Suspense>

    </BrowserRouter>
  );
};

const AppWrapper = () => (
  <AuthProvider>
    <ThemeProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </ThemeProvider>
  </AuthProvider>
);

export default AppWrapper;
