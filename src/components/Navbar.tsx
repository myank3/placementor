import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const BrandMark: React.FC = () => (
  <svg
    width="34"
    height="34"
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Logo"
    className="shrink-0 transition-transform duration-200 hover:scale-105"
  >
    <rect x="1.5" y="1.5" width="33" height="33" rx="10" className="fill-[#181512] dark:fill-amber-400" />
    <path
      d="M11 13L17 18L11 23"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="stroke-[#f2ece1] dark:stroke-[#181512]"
    />
    <line
      x1="19.5"
      y1="23"
      x2="25.5"
      y2="23"
      strokeWidth="2.2"
      strokeLinecap="round"
      className="stroke-amber-400 dark:stroke-[#181512]"
    />
  </svg>
);

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const [adminOpen, setAdminOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const adminRef = useRef<HTMLDivElement | null>(null);
  const userRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setAdminOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (adminRef.current && !adminRef.current.contains(e.target as Node)) {
        setAdminOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navLink = (to: string, label: string) => {
    const active = pathname === to || (to !== '/' && pathname.startsWith(to));
    return (
      <Link
        to={to}
        className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors ${
          active
            ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
            : 'text-stone-700 hover:text-[#181512] hover:bg-stone-300/50 dark:text-stone-300 dark:hover:text-white dark:hover:bg-white/[0.06]'
        }`}
      >
        {label}
      </Link>
    );
  };

  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <header className="sticky top-0 z-40 h-14 bg-[#f2ece1]/95 dark:bg-[#0c0a09]/95 backdrop-blur-md border-b border-stone-900/10 dark:border-white/10 px-4 lg:px-8 flex items-center justify-between select-none">
      <div className="flex items-center gap-6">
        <Link to="/" className="flex items-center">
          <BrandMark />
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {user && navLink('/dashboard', 'Dashboard')}
          {navLink('/problems', 'Problems')}
          {navLink('/compiler', 'Compiler')}
          {navLink('/roadmap', 'Roadmap')}
          {navLink('/ask-help', 'Help')}

          {user?.role === 'Admin' && (
            <div className="relative" ref={adminRef}>
              <button
                type="button"
                onClick={() => setAdminOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                  isAdminRoute
                    ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                    : 'text-stone-700 hover:text-[#181512] hover:bg-stone-300/50 dark:text-stone-300 dark:hover:text-white dark:hover:bg-white/[0.06]'
                }`}
              >
                <span>Admin Studio</span>
                <i
                  className={`fa-solid fa-chevron-down text-[10px] transition-transform duration-200 ${
                    adminOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {adminOpen && (
                <div className="absolute left-0 mt-2 w-64 surface-card rounded-2xl p-2 shadow-xl z-50 space-y-1">
                  <Link
                    to="/admin/problems"
                    className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                      pathname === '/admin' || pathname === '/admin/problems'
                        ? 'surface-soft font-semibold'
                        : 'hover:bg-stone-200/60 dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <i className="fa-solid fa-code text-xs text-amber-700 dark:text-amber-300 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="text-xs font-semibold">Problem Builder</div>
                      <div className="text-[11px] text-stone-500 dark:text-stone-400">
                        Create problems, test cases & solutions
                      </div>
                    </div>
                  </Link>

                  <Link
                    to="/admin/roadmap"
                    className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                      pathname === '/admin/roadmap'
                        ? 'surface-soft font-semibold'
                        : 'hover:bg-stone-200/60 dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <i className="fa-solid fa-route text-xs text-amber-700 dark:text-amber-300 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="text-xs font-semibold">Roadmap Builder</div>
                      <div className="text-[11px] text-stone-500 dark:text-stone-400">
                        Add phases, topics & theory guides
                      </div>
                    </div>
                  </Link>

                  <Link
                    to="/admin/help-desk"
                    className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                      pathname === '/admin/help-desk'
                        ? 'surface-soft font-semibold'
                        : 'hover:bg-stone-200/60 dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <i className="fa-solid fa-headset text-xs text-amber-700 dark:text-amber-300 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="text-xs font-semibold">Help Desk</div>
                      <div className="text-[11px] text-stone-500 dark:text-stone-400">
                        Review and answer student tickets
                      </div>
                    </div>
                  </Link>
                </div>
              )}
            </div>
          )}
        </nav>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle Theme"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full surface-soft text-xs font-medium hover:opacity-85 transition-opacity cursor-pointer"
        >
          {isDark ? (
            <>
              <span className="animate-sun-emoji" aria-hidden="true">{'\u2600\uFE0F'}</span>
              <span>Light</span>
            </>
          ) : (
            <>
              <span className="animate-moon-emoji" aria-hidden="true">{'\uD83C\uDF19'}</span>
              <span>Dark</span>
            </>
          )}
        </button>

        {user ? (
          <div className="relative" ref={userRef}>
            <button
              type="button"
              onClick={() => setUserMenuOpen((v) => !v)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full surface-soft text-xs font-mono hover:opacity-85 transition-opacity cursor-pointer"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>{user.name}</span>
              <span>{'\u2022'}</span>
              <span className="font-semibold">{user.role}</span>
              <i
                className={`fa-solid fa-chevron-down text-[10px] transition-transform duration-200 ${
                  userMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 surface-card rounded-2xl p-2 shadow-xl z-50 space-y-1">
                <div className="px-3 py-2 border-b border-stone-900/10 dark:border-white/10">
                  <div className="text-xs font-bold truncate">{user.name}</div>
                  <div className="text-[11px] font-mono text-stone-500 dark:text-stone-400 truncate">
                    {user.email}
                  </div>
                </div>

                <Link
                  to="/dashboard"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs hover:bg-stone-200/60 dark:hover:bg-white/[0.06]"
                >
                  <i className="fa-solid fa-gauge text-stone-500 w-3.5" aria-hidden="true" />
                  <span>My Dashboard</span>
                </Link>

                <Link
                  to="/roadmap"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs hover:bg-stone-200/60 dark:hover:bg-white/[0.06]"
                >
                  <i className="fa-solid fa-route text-stone-500 w-3.5" aria-hidden="true" />
                  <span>Roadmap Progress</span>
                </Link>

                <Link
                  to="/ask-help"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs hover:bg-stone-200/60 dark:hover:bg-white/[0.06]"
                >
                  <i className="fa-solid fa-life-ring text-stone-500 w-3.5" aria-hidden="true" />
                  <span>My Help Tickets</span>
                </Link>

                {user.role === 'Admin' && (
                  <Link
                    to="/admin/problems"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs hover:bg-stone-200/60 dark:hover:bg-white/[0.06]"
                  >
                    <i className="fa-solid fa-sliders text-amber-700 dark:text-amber-300 w-3.5" aria-hidden="true" />
                    <span>Admin Studio</span>
                  </Link>
                )}

                <div className="pt-1 border-t border-stone-900/10 dark:border-white/10">
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-rose-700 dark:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <i className="fa-solid fa-right-from-bracket w-3.5" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="text-xs px-3.5 py-1.5 rounded-full text-stone-700 dark:text-stone-300 hover:bg-stone-300/50 dark:hover:bg-white/[0.06] transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-xs px-4 py-1.5 rounded-full bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] font-semibold hover:opacity-90 transition-opacity"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};