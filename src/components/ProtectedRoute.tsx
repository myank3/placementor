import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({
  children,
  adminOnly = false,
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="glass-panel px-5 py-3.5 rounded-xl flex items-center gap-3 text-xs font-mono text-sky-300 animate-fade-up">
          <span className="h-2 w-2 rounded-full bg-sky-400 animate-ping" />
          <span>Syncing session & permissions...</span>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'Admin') return <Navigate to="/" replace />;

  return <>{children}</>;
};