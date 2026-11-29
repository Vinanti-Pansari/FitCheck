import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import Navbar from './components/Navbar/Navbar';
import ScrollToTop from './components/ScrollToTop';
import Welcome from './pages/Welcome';
import About from './pages/About';
import Contact from './pages/Contact';
import SignIn from './pages/SignIn';
import SignUp from "./pages/SignUp";
import Home from "./pages/Home";
import UploadOutfit from "./pages/UploadOutfit";
import MyFits from "./pages/MyFits";
import StyleAnalysis from "./pages/StyleAnalysis";
import WeeklyTips from "./pages/WeeklyTips";
import Favorites from "./pages/Favorites";
import Profile from "./pages/Profile";

import App_Page from './pages/App';
import { useTheme } from './redux/reduxHooks';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import './App.css';
import { trackPageView } from './services/analytics';
import { logToCloud, LOG_LEVELS } from './services/logger';

// Counts a page view for every screen the visitor opens
const PageViewTracker = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    trackPageView(pathname);
    logToCloud(LOG_LEVELS.INFO, 'page_view', { path: pathname });
  }, [pathname]);

  return null;
};

// Sends visitors without a signed-in user to the sign-in page
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return null; // wait until Firebase has restored the session
  if (!user) {
    return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  }
  return children;
};

// Sends signed-in users away from the landing, sign-in and sign-up pages to Home
const PublicOnlyRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return null;
  return user ? <Navigate to="/home" replace /> : children;
};

// Shows the navbar on every page except the landing, sign-in and sign-up pages
const NavbarUnlessHome = () => {
  const { pathname } = useLocation();
  const hiddenPaths = ['/', '/signin', '/signup'];
  return hiddenPaths.includes(pathname) ? null : <Navbar />;
};

const App = () => {
  // Access theme from Redux
  const { theme } = useTheme();

  return (
    <AuthProvider>
      <ToastProvider>
      <div className={`app ${theme}`}>
        <Router>
          <ScrollToTop />
          <PageViewTracker />
          <NavbarUnlessHome />
          <main className="main-content">
            <Routes>
              {/* Public pages */}
              <Route path="/" element={<PublicOnlyRoute><Welcome /></PublicOnlyRoute>} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/signin" element={<PublicOnlyRoute><SignIn /></PublicOnlyRoute>} />
              <Route path="/signup" element={<PublicOnlyRoute><SignUp /></PublicOnlyRoute>} />

              {/* Signed-in pages */}
              <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
              <Route path="/upload" element={<ProtectedRoute><UploadOutfit /></ProtectedRoute>} />
              <Route path="/fits" element={<ProtectedRoute><MyFits /></ProtectedRoute>} />
              <Route path="/analysis" element={<ProtectedRoute><StyleAnalysis /></ProtectedRoute>} />
              <Route path="/tips" element={<ProtectedRoute><WeeklyTips /></ProtectedRoute>} />
              <Route path="/favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
              <Route path="/inspiration" element={<Navigate to="/favorites" replace />} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/app" element={<ProtectedRoute><App_Page /></ProtectedRoute>} />
            </Routes>
          </main>
          <footer className="app-footer">
            <p>&copy; 2026 FitCheck. All rights reserved. | CS 651 Project 1</p>
          </footer>
        </Router>
      </div>
      </ToastProvider>
    </AuthProvider>
  );
};

export default App;
