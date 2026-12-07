import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { DemoNotice } from '../../components/common/DemoNotice';
import { Logo } from '../../components/common/Logo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { isValidEmail } from '../../utils/validation';

export function LoginPage() {
  const { signIn, isLiveBackend, enterDemoSession } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: string } | null)?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await signIn(email, password);
      if (res.error) {
        setError(res.error);
        return;
      }
      showToast('success', 'Signed in', 'Welcome back to SafeZam.');
      navigate(from, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between px-4 py-8">
      <div className="max-w-md w-full mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-[#166534] mb-6"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to SafeZam
        </Link>

        <div className="rounded-2xl bg-white border border-slate-200 p-7 sm:p-9 shadow-sm">
          <Logo size="md" />
          <h1 className="mt-5 text-2xl font-semibold text-slate-900">Sign in to your account</h1>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Save articles to your personal reading list and manage your Zamfara community profile.
            Public educational guides remain accessible without an account.
          </p>

          {!isLiveBackend && (
            <DemoNotice
              className="mt-5"
              title="Demonstration mode"
              body="Supabase environment variables are not configured yet. Sign in creates a temporary in-memory preview session until VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are added."
            />
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 flex items-start gap-2.5 text-sm text-rose-800"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-800 mb-1.5">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#166534] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-sm font-medium text-slate-800">
                  Password
                </label>
                <Link
                  to="/auth/forgot-password"
                  className="text-xs font-medium text-[#166534] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full min-h-[44px] pl-3.5 pr-11 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#166534] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-md text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" loading={submitting} className="w-full">
              Sign in
            </Button>
          </form>

          {!isLiveBackend && (
            <div className="mt-5 pt-5 border-t border-slate-100 space-y-2">
              <p className="text-xs text-slate-500">Quick local preview (no credentials stored):</p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    enterDemoSession('user');
                    showToast('info', 'Demo reader active', 'In-memory preview session started.');
                    navigate('/profile');
                  }}
                >
                  Reader preview
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    enterDemoSession('admin');
                    showToast('info', 'Demo admin active', 'Live RLS enforces admin role in Supabase.');
                    navigate('/admin');
                  }}
                >
                  Admin preview
                </Button>
              </div>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-slate-600">
            New to SafeZam?{' '}
            <Link to="/auth/signup" className="font-medium text-[#166534] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      <p className="mt-8 text-center text-xs text-slate-500">
        SafeZam · Zamfara State, Nigeria · Public education is open to everyone.
      </p>
    </div>
  );
}
