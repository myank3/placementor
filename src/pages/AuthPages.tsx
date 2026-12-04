import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const LOGIN_PHOTO =
  'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80';
const REGISTER_PHOTO =
  'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80';
const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80';

const inputCls =
  'w-full surface-soft rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-shadow';

const AuthSplitShell: React.FC<{
  photoUrl: string;
  label: string;
  children: React.ReactNode;
}> = ({ photoUrl, label, children }) => {
  const [imgSrc, setImgSrc] = useState(photoUrl);

  useEffect(() => {
    setImgSrc(photoUrl);
  }, [photoUrl]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 animate-gentle-rise">
      <div className="grid lg:grid-cols-12 surface-card rounded-3xl overflow-hidden">
        <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-end p-7 bg-stone-900 text-white min-h-[420px]">
          <img
            src={imgSrc}
            alt={label}
            onError={() => setImgSrc(FALLBACK_PHOTO)}
            className="absolute inset-0 w-full h-full object-cover opacity-65"
          />
          <div className="relative z-10 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/55 backdrop-blur-sm text-xs font-mono text-amber-300 w-fit">
            <i className="fa-solid fa-code" aria-hidden="true" />
            <span>{label}</span>
          </div>
        </div>

        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center">{children}</div>
      </div>
    </div>
  );
};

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
      navigate('/dashboard');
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
    <AuthSplitShell photoUrl={LOGIN_PHOTO} label="Member Sign In">
      <form onSubmit={handleLogin} className="space-y-4">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <i className="fa-solid fa-right-to-bracket text-amber-700 dark:text-amber-300" aria-hidden="true" />
          <span>Sign In</span>
        </h1>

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
          className="w-full py-2.5 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold rounded-full hover:opacity-90 transition-opacity cursor-pointer"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <a
          href={`${apiBase}/api/Auth/google-login`}
          className="flex items-center justify-center gap-2 w-full py-2.5 surface-card text-xs font-medium rounded-full hover:opacity-85 transition-opacity"
        >
          <i className="fa-brands fa-google text-amber-700 dark:text-amber-300" aria-hidden="true" />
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
    <AuthSplitShell photoUrl={REGISTER_PHOTO} label="Create Account">
      <form onSubmit={handleRegister} className="space-y-4">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <i className="fa-solid fa-user-plus text-amber-700 dark:text-amber-300" aria-hidden="true" />
          <span>Register</span>
        </h1>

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
          className="w-full py-2.5 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold rounded-full hover:opacity-90 transition-opacity cursor-pointer"
        >
          {loading ? 'Creating...' : 'Register'}
        </button>

        <a
          href={`${apiBase}/api/Auth/google-login`}
          className="flex items-center justify-center gap-2 w-full py-2.5 surface-card text-xs font-medium rounded-full hover:opacity-85 transition-opacity"
        >
          <i className="fa-brands fa-google text-amber-700 dark:text-amber-300" aria-hidden="true" />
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
          className="w-full py-2.5 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold rounded-full hover:opacity-90 transition-opacity cursor-pointer"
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
          className="w-full py-2.5 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold rounded-full hover:opacity-90 transition-opacity cursor-pointer"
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
          className="inline-block px-5 py-2 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold rounded-full"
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
      loginWithToken(token).then(() => navigate('/dashboard', { replace: true }));
    } else {
      navigate('/login', { replace: true });
    }
  }, [params]);

  return <div className="p-8 text-xs font-mono text-stone-500">Completing sign-in...</div>;
};