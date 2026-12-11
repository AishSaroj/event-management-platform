
import { useEffect, useState } from 'react';

import Login from './Login';
import Signup from './Signup';
import ForgotPassword from './ForgotPassword';
import ResetPassword from './ResetPassword';

import Events from './Events';
import Attendees from './Attendees';
import Registrations from './Registrations';
import PublicRegistration from './PublicRegistration';
import PublicLandingPage from './PublicLandingPage';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Settings from './Settings';

import api from './api/axios';

function App() {
  const pathname = window.location.pathname;

  // Public visitor registration URL
  // /events/:id/register
  const publicRegistrationMatch = pathname.match(
    /^\/events\/([^/]+)\/register\/?$/
  );

  const publicRegistrationId = publicRegistrationMatch
    ? decodeURIComponent(publicRegistrationMatch[1])
    : null;

  // Public visitor landing page URL
  // /events/:id
  const publicEventMatch = pathname.match(
    /^\/events\/([^/]+)\/?$/
  );

  const publicEventId = publicEventMatch
    ? decodeURIComponent(publicEventMatch[1])
    : null;

  // Password reset URL
  const isResetPasswordPage =
    pathname.replace(/\/+$/, '') === '/reset-password';

  const resetToken = new URLSearchParams(
    window.location.search
  ).get('token');

  // Authentication
  const [token, setToken] = useState(
    localStorage.getItem('token')
  );

  const [authPage, setAuthPage] = useState('Login');

  // Navigation
  const [activePage, setActivePage] = useState('Dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Organization
  const [organization, setOrganization] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('organization') || 'null'
      );
    } catch {
      return null;
    }
  });

  // Dashboard data
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Navigate to Login
  const goToLogin = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('organization');

    window.location.assign('/');
  };

  // Organization Login
  const handleLogin = (data) => {
    localStorage.setItem('token', data.token);

    localStorage.setItem(
      'organization',
      JSON.stringify(data.organization)
    );

    setOrganization(data.organization);
    setToken(data.token);
  };

  // Organization Logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('organization');

    setToken(null);
    setOrganization(null);
    setDashboardData(null);
    setActivePage('Dashboard');
    setAuthPage('Login');
  };

  // Fetch organization dashboard data
  useEffect(() => {
    if (
      !token ||
      publicEventId ||
      publicRegistrationId ||
      isResetPasswordPage
    ) {
      return;
    }

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get('/dashboard');

        setDashboardData(response.data);
      } catch (err) {
        if (err.response?.status === 401) {
          handleLogout();
          return;
        }

        setError(
          err.response?.data?.message ||
          'Unable to load dashboard data.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [
    token,
    publicEventId,
    publicRegistrationId,
    isResetPasswordPage,
  ]);

  // =====================================
  // PUBLIC VISITOR PAGES
  // =====================================

  // Visitor Registration Form
  if (publicRegistrationId) {
    return (
      <PublicRegistration
        eventId={publicRegistrationId}
      />
    );
  }

  // Visitor Event Landing Page
  if (publicEventId) {
    return (
      <PublicLandingPage
        eventId={publicEventId}
      />
    );
  }

  // =====================================
  // PASSWORD RESET
  // =====================================

  if (isResetPasswordPage) {
    return (
      <ResetPassword
        token={resetToken}
        onLoginClick={goToLogin}
      />
    );
  }

  // =====================================
  // ORGANIZATION AUTHENTICATION
  // =====================================

  if (!token) {
    if (authPage === 'Signup') {
      return (
        <Signup
          onLoginClick={() => setAuthPage('Login')}
        />
      );
    }

    if (authPage === 'ForgotPassword') {
      return (
        <ForgotPassword
          onLoginClick={() => setAuthPage('Login')}
        />
      );
    }

    return (
      <Login
        onLogin={handleLogin}
        onSignupClick={() => setAuthPage('Signup')}
        onForgotPasswordClick={() =>
          setAuthPage('ForgotPassword')
        }
      />
    );
  }

  // =====================================
  // ORGANIZATION DASHBOARD
  // =====================================

  const organizationName =
    organization?.organizationName || 'Organization Admin';

  const handleNavigation = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const renderPage = () => {
    switch (activePage) {
      case 'Dashboard':
        return (
          <Dashboard
            organizationName={organizationName}
            dashboardData={dashboardData}
            loading={loading}
            error={error}
            handleNavigation={handleNavigation}
          />
        );

      case 'Events':
        return (
          <div className="mx-auto max-w-7xl p-4 md:p-8">
            <Events />
          </div>
        );

      case 'Attendees':
        return (
          <div className="mx-auto max-w-7xl p-4 md:p-8">
            <Attendees />
          </div>
        );

      case 'Registrations':
        return (
          <div className="mx-auto max-w-7xl p-4 md:p-8">
            <Registrations />
          </div>
        );

      case 'Settings':
        return (
          <div className="mx-auto max-w-7xl p-4 md:p-8">
            <Settings />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        organizationName={organizationName}
        handleLogout={handleLogout}
      />

      <main className="min-h-screen md:ml-64">
        <Header
          activePage={activePage}
          setMobileMenuOpen={setMobileMenuOpen}
        />

        {renderPage()}
      </main>
    </div>
  );
}

export default App;
