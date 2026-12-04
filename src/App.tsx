import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { ProblemsPage } from './pages/ProblemsPage';
import { FreeCompilerPage } from './pages/FreeCompilerPage';
import { WorkspacePage } from './pages/WorkspacePage';
import { RoadmapPage } from './pages/RoadmapPage';
import { TheoryPage } from './pages/TheoryPage';
import { AskHelpPage } from './pages/AskHelpPage';
import { AdminStudioPage } from './pages/AdminStudioPage';
import { AboutPage } from './pages/AboutPage';
import { TermsPage } from './pages/TermsPage';
import {
  ConfirmEmailPage,
  ForgotPasswordPage,
  GoogleSuccessPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
} from './pages/AuthPages';

const ScrollManager: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return null;
};

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="m-6 p-6 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-200 font-mono text-xs space-y-2">
          <div className="font-bold text-sm">Runtime Render Error</div>
          <pre className="whitespace-pre-wrap">{this.state.error.message}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <ScrollManager />
            <div className="min-h-screen flex flex-col bg-[#f2ece1] text-[#181512] dark:bg-[#0c0a09] dark:text-stone-100 transition-colors duration-200">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                  <Route path="/problems" element={<ProblemsPage />} />
                  <Route path="/compiler" element={<FreeCompilerPage />} />
                  <Route path="/workspace" element={<WorkspacePage />} />
                  <Route path="/workspace/:slug" element={<WorkspacePage />} />
                  <Route path="/roadmap" element={<ProtectedRoute><RoadmapPage /></ProtectedRoute>} />
                  <Route path="/theory/:slug" element={<ProtectedRoute><TheoryPage /></ProtectedRoute>} />
                  <Route path="/ask-help" element={<ProtectedRoute><AskHelpPage /></ProtectedRoute>} />
                  <Route path="/admin" element={<Navigate to="/admin/problems" replace />} />
                  <Route path="/admin/problems" element={<ProtectedRoute adminOnly><AdminStudioPage /></ProtectedRoute>} />
                  <Route path="/admin/roadmap" element={<ProtectedRoute adminOnly><AdminStudioPage /></ProtectedRoute>} />
                  <Route path="/admin/help-desk" element={<ProtectedRoute adminOnly><AdminStudioPage /></ProtectedRoute>} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/confirm-email" element={<ConfirmEmailPage />} />
                  <Route path="/auth/google/success" element={<GoogleSuccessPage />} />
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}