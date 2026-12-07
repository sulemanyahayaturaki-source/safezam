/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { ToastContainer } from './components/common/ToastContainer';
import { AppLayout } from './components/layout/AppLayout';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { LoginPage } from './pages/auth/LoginPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { SignUpPage } from './pages/auth/SignUpPage';
import { HomePage } from './pages/home/HomePage';
import { ArticleDetailPage } from './pages/learn/ArticleDetailPage';
import { LearnPage } from './pages/learn/LearnPage';
import { OnboardingPage } from './pages/onboarding/OnboardingPage';
import { PreventionPage } from './pages/prevention/PreventionPage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { RisksPage } from './pages/risks/RisksPage';
import { SupportPage } from './pages/support/SupportPage';
import { ZamfaraResourcesPage } from './pages/zamfara/ZamfaraResourcesPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <p className="font-mono text-xs text-[#166534]">404</p>
      <h1 className="mt-2 text-3xl font-semibold text-slate-900">Page not found</h1>
      <p className="mt-3 text-sm text-slate-600 leading-relaxed">
        The page you requested does not exist or may have moved. Explore our public drug abuse
        prevention guides from the Home page.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg bg-[#166534] text-white text-sm font-medium hover:bg-[#14532D]"
      >
        Return to Home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <ScrollToTop />
            <Routes>
              {/* Standalone distraction-free flows */}
              <Route path="/onboarding" element={<OnboardingPage />} />
              <Route path="/auth/login" element={<LoginPage />} />
              <Route path="/auth/signup" element={<SignUpPage />} />
              <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/auth/reset-password" element={<ResetPasswordPage />} />

              {/* Main SafeZam layout */}
              <Route element={<AppLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/learn" element={<LearnPage />} />
                <Route path="/learn/:slug" element={<ArticleDetailPage />} />
                <Route path="/risks" element={<RisksPage />} />
                <Route path="/prevention" element={<PreventionPage />} />
                <Route path="/support" element={<SupportPage />} />
                <Route path="/zamfara" element={<ZamfaraResourcesPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
            <ToastContainer />
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
