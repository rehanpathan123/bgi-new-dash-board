import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { Loader } from '../components/common/Loader.jsx';
import { MainLayout } from '../components/layouts/MainLayout.jsx';
import { AdminLayout } from '../components/layouts/AdminLayout.jsx';
import { ROUTES } from '../constants/routes.js';
import { useAuth } from '../hooks/useAuth.js';
import { isAdmin } from '../constants/roles.js';

import { ProtectedRoute } from './ProtectedRoute.jsx';

const Home = lazy(() => import('../pages/Home.jsx'));
const Login = lazy(() => import('../pages/Login.jsx'));
const Register = lazy(() => import('../pages/Register.jsx'));
const Dashboard = lazy(() => import('../pages/Dashboard.jsx'));
const ComplaintList = lazy(() => import('../pages/ComplaintList.jsx'));
const ComplaintForm = lazy(() => import('../pages/ComplaintForm.jsx'));
const ComplaintDetail = lazy(() => import('../pages/ComplaintDetail.jsx'));
const Analytics = lazy(() => import('../pages/Analytics.jsx'));
const NotFound = lazy(() => import('../pages/NotFound.jsx'));

const AdminDashboardWrapper = () => {
  const { user } = useAuth();
  return isAdmin(user?.role) ? <AdminLayout /> : <MainLayout />;
};

export const AppRoutes = () => (
  <Suspense fallback={<Loader />}>
    <Routes>
      <Route element={<MainLayout />}>
        <Route path={ROUTES.HOME} element={<Home />} />
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.REGISTER} element={<Register />} />
        
        <Route element={<ProtectedRoute />}>
          <Route path={ROUTES.COMPLAINT_NEW} element={<ComplaintForm />} />
          <Route path={ROUTES.COMPLAINT_DETAIL()} element={<ComplaintDetail />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AdminDashboardWrapper />}>
          <Route path={ROUTES.ADMIN} element={<Navigate to={ROUTES.DASHBOARD} replace />} />
          <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
          <Route path={ROUTES.COMPLAINTS} element={<ComplaintList />} />
          <Route path={ROUTES.ANALYTICS} element={<Analytics />} />
          <Route path={ROUTES.CLASSIFY} element={<Dashboard />} /> {/* Placeholder */}
          <Route path={ROUTES.PENDING} element={<ComplaintList />} /> {/* Placeholder */}
          <Route path={ROUTES.RESOLVED} element={<ComplaintList />} /> {/* Placeholder */}
          <Route path={ROUTES.HIGH_PRIORITY} element={<ComplaintList />} /> {/* Placeholder */}
        </Route>
      </Route>

      <Route path="/index" element={<Navigate to={ROUTES.HOME} replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </Suspense>
);
