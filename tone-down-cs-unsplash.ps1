$ErrorActionPreference = "Stop"
$root = if ([string]::IsNullOrWhiteSpace($PSScriptRoot)) { (Get-Location).Path } else { $PSScriptRoot }

if (-not (Test-Path (Join-Path $root "package.json"))) {
    throw "Run this inside E:\ReactProjects101\placementor-web."
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Save-CleanFile([string]$RelPath, [string]$Body) {
    $full = Join-Path $root $RelPath
    $dir = Split-Path $full -Parent
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    [System.IO.File]::WriteAllText($full, $Body.TrimStart("`r", "`n"), $utf8NoBom)
    Write-Host "Updated: $RelPath" -ForegroundColor Cyan
}

Save-CleanFile "index.html" @'
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>C# DSA & Compiler Studio</title>
    <script>
      (function () {
        try {
          var saved = localStorage.getItem('pm_theme');
          if (saved === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        } catch (_) {}
      })();
    </script>
  </head>
  <body class="bg-[#f2ece1] text-[#1c1917] dark:bg-[#0c0a09] dark:text-stone-100 antialiased selection:bg-amber-400/30 dark:selection:bg-amber-500/30">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
'@

Save-CleanFile "src\index.css" @'
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *, .dark-mode, .dark-mode *));

@layer base {
  body {
    background-color: #f2ece1;
    color: #1c1917;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    overflow-x: hidden;
    transition: background-color 0.25s ease, color 0.25s ease;
  }

  .dark body,
  body.dark {
    background-color: #0c0a09;
    color: #f5f5f4;
  }

  code, pre, .font-mono {
    font-family: "JetBrains Mono", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }
}

@keyframes gentleRise {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-gentle-rise {
  animation: gentleRise 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.surface-card {
  background-color: #fbf8f2;
  border: 1px solid rgba(28, 25, 23, 0.11);
  box-shadow: 0 12px 28px -22px rgba(28, 25, 23, 0.18);
}

.dark .surface-card {
  background-color: #161311;
  border: 1px solid rgba(255, 255, 255, 0.09);
  box-shadow: 0 16px 40px -24px rgba(0, 0, 0, 0.75);
}

.surface-soft {
  background-color: #e7dfd1;
  border: 1px solid rgba(28, 25, 23, 0.09);
}

.dark .surface-soft {
  background-color: #1e1a17;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

::-webkit-scrollbar { width: 7px; height: 7px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: rgba(120, 113, 108, 0.35); border-radius: 9999px; }
::-webkit-scrollbar-thumb:hover { background: rgba(120, 113, 108, 0.55); }
'@

Save-CleanFile "src\components\Navbar.tsx" @'
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, LifeBuoy, ShieldCheck, LogOut, Terminal, Lock, Layers, Moon, Sun } from 'lucide-react';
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
    <rect x="1.5" y="1.5" width="33" height="33" rx="10" className="fill-[#1c1917] dark:fill-amber-400" />
    <path
      d="M11 13L17 18L11 23"
      stroke="#f2ece1"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="stroke-[#f2ece1] dark:stroke-[#1c1917]"
    />
    <line
      x1="19.5"
      y1="23"
      x2="25.5"
      y2="23"
      stroke="#eab308"
      strokeWidth="2.2"
      strokeLinecap="round"
      className="stroke-amber-400 dark:stroke-[#1c1917]"
    />
  </svg>
);

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { pathname } = useLocation();

  const navLink = (to: string, label: string, Icon: React.ElementType, locked = false) => {
    const active = pathname === to || (to !== '/' && pathname.startsWith(to));
    return (
      <Link
        to={to}
        className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors ${
          active
            ? 'bg-[#1c1917] text-[#f2ece1] dark:bg-amber-400 dark:text-[#1c1917]'
            : 'text-stone-700 hover:text-[#1c1917] hover:bg-stone-300/50 dark:text-stone-300 dark:hover:text-white dark:hover:bg-white/[0.06]'
        }`}
      >
        <Icon className="w-3.5 h-3.5" />
        <span>{label}</span>
        {locked && !user && <Lock className="w-3 h-3 opacity-70" />}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40 h-14 bg-[#f2ece1]/90 dark:bg-[#0c0a09]/90 backdrop-blur-md border-b border-stone-900/10 dark:border-white/10 px-4 lg:px-8 flex items-center justify-between select-none">
      <div className="flex items-center gap-6">
        <Link to="/" className="flex items-center">
          <BrandMark />
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLink('/problems', 'Problems', Layers)}
          {navLink('/workspace', 'Compiler', Terminal)}
          {navLink('/roadmap', 'Roadmap', Compass, true)}
          {navLink('/ask-help', 'Help', LifeBuoy, true)}
          {user?.role === 'Admin' && navLink('/admin', 'Admin', ShieldCheck)}
        </nav>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle Dark Mode"
          title={isDark ? 'Warm Cream Mode' : 'Dark Mode'}
          className="h-8 w-8 rounded-full surface-soft flex items-center justify-center text-stone-700 dark:text-amber-300 hover:scale-105 transition-transform cursor-pointer"
        >
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>

        {user ? (
          <>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full surface-soft text-xs font-mono">
              <span className={`h-2 w-2 rounded-full ${user.role === 'Admin' ? 'bg-amber-500' : 'bg-stone-500'}`} />
              <span>{user.name}</span>
              <span className="opacity-50">•</span>
              <span className="font-semibold">{user.role}</span>
            </span>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full surface-soft hover:bg-rose-500/15 hover:text-rose-700 dark:hover:text-rose-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </>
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
              className="text-xs px-4 py-1.5 rounded-full bg-[#1c1917] text-[#f2ece1] dark:bg-amber-400 dark:text-[#1c1917] font-semibold hover:opacity-90 transition-opacity"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
'@

Save-CleanFile "src\pages\HomePage.tsx" @'
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Terminal, Layers } from 'lucide-react';
import { api } from '../api/client';
import type { ProblemDetailDto } from '../types/api';

const CS_CODE_PHOTO =
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1400&q=80';
const CS_SETUP_PHOTO =
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80';

export const HomePage: React.FC = () => {
  const [today, setToday] = useState<ProblemDetailDto | null>(null);

  useEffect(() => {
    api.get<ProblemDetailDto>('/api/Problems/today').then((r) => setToday(r.data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10 animate-gentle-rise">
      <section className="grid lg:grid-cols-12 gap-7 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-mono uppercase tracking-widest text-amber-800 dark:text-amber-300">
            C# • DSA • Roslyn
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12]">
            Write, compile, and test C# solutions.
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 max-w-md">
            Daily problems, guided theory, and live C# execution.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/problems"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1c1917] text-[#f2ece1] dark:bg-amber-400 dark:text-[#1c1917] text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Problems</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              to="/workspace"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full surface-card text-xs font-medium hover:opacity-85 transition-opacity"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Compiler</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 surface-card rounded-3xl overflow-hidden">
          <div className="relative aspect-[16/10] w-full bg-stone-900">
            <video
              className="w-full h-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              poster={CS_CODE_PHOTO}
            >
              <source src="/hero-reel.mp4" type="video/mp4" />
            </video>
            <img
              src={CS_CODE_PHOTO}
              alt="C# code on monitor"
              className="w-full h-full object-cover -z-10"
            />
          </div>

          <div className="px-5 py-4 flex items-center justify-between gap-3 border-t border-stone-900/10 dark:border-white/10">
            <div className="min-w-0">
              <div className="text-[11px] font-mono uppercase text-stone-500 dark:text-stone-400">
                Today
              </div>
              <div className="text-sm font-semibold truncate">
                {today ? today.title : 'C# Sandbox'}
              </div>
            </div>
            <Link
              to={today ? `/workspace/${today.slug}` : '/workspace'}
              className="px-4 py-1.5 rounded-full surface-soft text-xs font-semibold hover:opacity-85 transition-opacity shrink-0"
            >
              Open
            </Link>
          </div>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 gap-6">
        <Link to="/problems" className="group surface-card rounded-2xl overflow-hidden flex items-center gap-4 p-3">
          <img
            src={CS_SETUP_PHOTO}
            alt="Developer laptop code setup"
            className="w-24 h-20 rounded-xl object-cover shrink-0"
          />
          <div className="min-w-0">
            <div className="text-sm font-semibold group-hover:underline">Problem Bank</div>
            <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Filter by topic or difficulty.
            </div>
          </div>
        </Link>

        <Link to="/workspace" className="group surface-card rounded-2xl overflow-hidden flex items-center gap-4 p-3">
          <img
            src={CS_CODE_PHOTO}
            alt="Syntax highlighted code editor"
            className="w-24 h-20 rounded-xl object-cover shrink-0"
          />
          <div className="min-w-0">
            <div className="text-sm font-semibold group-hover:underline">Compiler Studio</div>
            <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Run code and check diagnostics.
            </div>
          </div>
        </Link>
      </section>
    </div>
  );
};
'@

Save-CleanFile "src\pages\AuthPages.tsx" @'
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const CS_AUTH_PHOTO =
  'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=1200&q=80';

const GoogleIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-9.48z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.26v3.1C3.23 21.31 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.62H1.26A11.97 11.97 0 0 0 0 12c0 1.93.46 3.75 1.26 5.38l4.02-3.1z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.23 2.69 1.26 6.62l4.02 3.1c.95-2.85 3.6-4.97 6.72-4.97z"
    />
  </svg>
);

const inputCls =
  'w-full surface-soft rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-shadow';

const AuthSplitShell: React.FC<{
  title: string;
  children: React.ReactNode;
}> = ({ title, children }) => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 animate-gentle-rise">
    <div className="grid lg:grid-cols-12 surface-card rounded-3xl overflow-hidden">
      <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-end p-7 bg-stone-900 text-white">
        <img
          src={CS_AUTH_PHOTO}
          alt="Source code screen"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="relative z-10 text-xs font-mono uppercase tracking-wider text-amber-300">
          {title}
        </div>
      </div>

      <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center">{children}</div>
    </div>
  </div>
);

export const LoginPage: React.FC = () => {
  const { loginWithToken } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const { data } = await api.post<{ accessToken: string }>('/api/Auth/login', { email, password });
      await loginWithToken(data.accessToken);
      navigate('/roadmap');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setInfo(null);
    if (!email.trim()) {
      setError('Enter your email above first.');
      return;
    }
    try {
      await api.post('/api/Auth/resend-confirmation', { email });
      setInfo('Verification link sent if unconfirmed.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not resend verification.');
    }
  };

  const apiBase = import.meta.env.VITE_API_URL || 'https://localhost:7148';

  return (
    <AuthSplitShell title="Sign In">
      <form onSubmit={handleLogin} className="space-y-4">
        <h1 className="text-2xl font-bold">Sign In</h1>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-200 text-xs rounded-xl">
            {error}
          </div>
        )}
        {info && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-xs rounded-xl">
            {info}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium mb-1.5">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputCls} />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-medium">Password</label>
            <Link to="/forgot-password" className="text-xs text-amber-800 dark:text-amber-300 hover:underline">
              Forgot password?
            </Link>
          </div>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className={inputCls} />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-[#1c1917] text-[#f2ece1] dark:bg-amber-400 dark:text-[#1c1917] text-xs font-semibold rounded-full hover:opacity-90 transition-opacity cursor-pointer"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <a
          href={`${apiBase}/api/Auth/google-login`}
          className="flex items-center justify-center gap-2.5 w-full py-2.5 surface-card text-xs font-medium rounded-full hover:opacity-85 transition-opacity"
        >
          <GoogleIcon />
          <span>Continue with Google</span>
        </a>

        <div className="text-xs text-stone-500 dark:text-stone-400 flex items-center justify-between pt-1">
          <Link to="/register" className="font-medium text-stone-900 dark:text-amber-200 hover:underline">
            Register
          </Link>
          <button type="button" onClick={handleResend} className="hover:underline cursor-pointer">
            Resend link
          </button>
        </div>
      </form>
    </AuthSplitShell>
  );
};

export const RegisterPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const { data } = await api.post<{ message?: string }>('/api/Auth/register', {
        fullName,
        email,
        password,
      });
      setMessage(data?.message || 'Account created.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const apiBase = import.meta.env.VITE_API_URL || 'https://localhost:7148';

  return (
    <AuthSplitShell title="Register">
      <form onSubmit={handleRegister} className="space-y-4">
        <h1 className="text-2xl font-bold">Create Account</h1>

        {message && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-xs rounded-xl">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-200 text-xs rounded-xl">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium mb-1.5">Name</label>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} required className={inputCls} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputCls} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5">Password (6+ chars)</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className={inputCls} />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-[#1c1917] text-[#f2ece1] dark:bg-amber-400 dark:text-[#1c1917] text-xs font-semibold rounded-full hover:opacity-90 transition-opacity cursor-pointer"
        >
          {loading ? 'Creating...' : 'Register'}
        </button>

        <a
          href={`${apiBase}/api/Auth/google-login`}
          className="flex items-center justify-center gap-2.5 w-full py-2.5 surface-card text-xs font-medium rounded-full hover:opacity-85 transition-opacity"
        >
          <GoogleIcon />
          <span>Continue with Google</span>
        </a>

        <div className="text-xs text-stone-500 dark:text-stone-400 pt-1">
          Have an account?{' '}
          <Link to="/login" className="font-medium text-stone-900 dark:text-amber-200 hover:underline">
            Sign In
          </Link>
        </div>
      </form>
    </AuthSplitShell>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      await api.post('/api/Auth/forget-password', { email });
      setMessage('Reset link sent if the email exists.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not process request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 animate-gentle-rise">
      <form onSubmit={handleForgot} className="surface-card rounded-3xl p-7 space-y-4">
        <h1 className="text-2xl font-bold">Forgot Password</h1>

        {message && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-xs rounded-xl">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-200 text-xs rounded-xl">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium mb-1.5">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputCls} />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-[#1c1917] text-[#f2ece1] dark:bg-amber-400 dark:text-[#1c1917] text-xs font-semibold rounded-full hover:opacity-90 transition-opacity cursor-pointer"
        >
          {loading ? 'Sending...' : 'Send Link'}
        </button>

        <div className="text-xs text-stone-500 dark:text-stone-400">
          <Link to="/login" className="hover:underline">Back to Sign In</Link>
        </div>
      </form>
    </div>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState(params.get('email') || '');
  const [token, setToken] = useState(params.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const { data } = await api.post<{ message?: string }>('/api/Auth/reset-password', {
        email,
        token,
        newPassword,
      });
      setMessage(data?.message || 'Password updated.');
      setTimeout(() => navigate('/login', { replace: true }), 1200);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 animate-gentle-rise">
      <form onSubmit={handleReset} className="surface-card rounded-3xl p-7 space-y-4">
        <h1 className="text-2xl font-bold">Reset Password</h1>

        {message && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-xs rounded-xl">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-200 text-xs rounded-xl">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium mb-1.5">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputCls} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5">Token</label>
          <input value={token} onChange={(e) => setToken(e.target.value)} required className={`${inputCls} font-mono`} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5">New Password</label>
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} className={inputCls} />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-[#1c1917] text-[#f2ece1] dark:bg-amber-400 dark:text-[#1c1917] text-xs font-semibold rounded-full hover:opacity-90 transition-opacity cursor-pointer"
        >
          {loading ? 'Updating...' : 'Reset Password'}
        </button>
      </form>
    </div>
  );
};

export const ConfirmEmailPage: React.FC = () => {
  const [params] = useSearchParams();
  const [status, setStatus] = useState('Verifying...');

  useEffect(() => {
    const email = params.get('email');
    const token = params.get('token');
    if (!email || !token) {
      setStatus('Missing parameters.');
      return;
    }
    api
      .post('/api/Auth/confirm-email', { email, token })
      .then((r) => setStatus(r.data.message || 'Email confirmed.'))
      .catch((e) => setStatus(e.response?.data?.message || 'Verification failed.'));
  }, [params]);

  return (
    <div className="max-w-md mx-auto px-4 py-16 animate-gentle-rise">
      <div className="surface-card rounded-3xl p-7 space-y-4 text-center">
        <p className="text-sm font-medium">{status}</p>
        <Link
          to="/login"
          className="inline-block px-5 py-2 bg-[#1c1917] text-[#f2ece1] dark:bg-amber-400 dark:text-[#1c1917] text-xs font-semibold rounded-full"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
};

export const GoogleSuccessPage: React.FC = () => {
  const [params] = useSearchParams();
  const { loginWithToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get('token');
    if (token) {
      loginWithToken(token).then(() => navigate('/roadmap', { replace: true }));
    } else {
      navigate('/login', { replace: true });
    }
  }, [params]);

  return <div className="p-8 text-xs font-mono text-stone-500">Completing sign-in...</div>;
};
'@

npx tsc -b
npm run build
Write-Host "Softer cream palette, trimmed copy, and CS Unsplash photos applied!" -ForegroundColor Green