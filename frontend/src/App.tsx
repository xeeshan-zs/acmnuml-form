import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import JoinPage from './pages/JoinPage';
import CreateFormPage from './pages/CreateFormPage';
import FormResponsePage from './pages/FormResponsePage';
import DashboardPage from './pages/DashboardPage';
import AnalyticsPage from './pages/AnalyticsPage';
import TeamPage from './pages/TeamPage';

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;

  return <>{children}</>;
};

function Dashboard() {
  return <DashboardPage />;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/join" element={<JoinPage />} />
          <Route path="/create" element={
            <PrivateRoute>
              <CreateFormPage />
            </PrivateRoute>
          } />
          <Route path="/forms/:formId" element={<FormResponsePage />} />
          <Route path="/analytics/:formId" element={
            <PrivateRoute>
              <AnalyticsPage />
            </PrivateRoute>
          } />
          <Route path="/team" element={
            <PrivateRoute>
              <TeamPage />
            </PrivateRoute>
          } />
          <Route path="/" element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
