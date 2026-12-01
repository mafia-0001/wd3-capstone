import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import Dashboard from './pages/Dashboard';
import { OpportunitiesPage, OpportunityDetailPage, SavedOpportunitiesPage } from './pages/Opportunities';
import { ManageOpportunitiesPage, ApplicantsPage } from './pages/RecruiterPages';
import { ApplicationsPage, ProfilePage } from './pages/StudentPages';
import ChatPage from './pages/ChatPage';
import AdminUsersPage from './pages/AdminUsers';
import AdminOpportunitiesPage from './pages/AdminOpportunities';
import NotesPage from './pages/NotesPage';
import { Loading } from './components/UI';

function Protected({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/app" replace />;
  return children;
}

function Workspace({ children, roles }) {
  return <Protected roles={roles}><Layout /></Protected>;
}

function AppRoutes() {
  return <Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route element={<Workspace />}>
      <Route path="/app" element={<Dashboard />} />
      <Route path="/opportunities" element={<OpportunitiesPage />} />
      <Route path="/opportunities/:id" element={<OpportunityDetailPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/notes" element={<NotesPage />} />
      <Route path="/chat/:applicationId" element={<ChatPage />} />
    </Route>
    <Route element={<Workspace roles={['student']} />} >
      <Route path="/saved" element={<SavedOpportunitiesPage />} />
      <Route path="/applications" element={<ApplicationsPage />} />
    </Route>
    <Route element={<Workspace roles={['recruiter']} />}>
      <Route path="/manage" element={<ManageOpportunitiesPage />} />
      <Route path="/manage/:opportunityId/applicants" element={<ApplicantsPage />} />
    </Route>
    <Route element={<Workspace roles={['admin']} />}>
      <Route path="/admin/users" element={<AdminUsersPage />} />
      <Route path="/admin/opportunities" element={<AdminOpportunitiesPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}

export default function App() {
  return <BrowserRouter><AuthProvider><AppRoutes /></AuthProvider></BrowserRouter>;
}
