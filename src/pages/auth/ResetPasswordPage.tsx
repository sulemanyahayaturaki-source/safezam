import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Logo } from '../../components/common/Logo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { validatePassword } from '../../utils/validation';

export function ResetPasswordPage() {
  const { updatePassword, isLiveBackend } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const passwordErr = validatePassword(password);
    if (passwordErr) {
      setError(passwordErr);
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await updatePassword(password);
      if (res.error) {
        setError(res.error);
        return;
      }
      setDone(true);
      showToast('success', 'Password updated', 'You can now sign in with your new password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between px-4 py-8">
      <div className="max-w-md w-full mx-auto">
        <Link
          to="/auth/login"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-[#166534] mb-6"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to sign in
        </Link>

        <div className="rounded-2xl bg-white border border-slate-200 p-7 sm:p-9 shadow-sm">
          <Logo size="md" />

          {done ? (
            <div className="mt-6">
              <CheckCircle2 className="w-8 h-8 text-[#166534]" aria-hidden="true" />
              <h1 className="mt-4 text-2xl font-semibold text-slate-900">Password updated</h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {isLiveBackend
                  ? 'Your password has been changed securely.'
                  : 'Demonstration mode verified. Configure Supabase Auth to persist live password updates.'}
              </p>
              <Button className="mt-6 w-full" onClick={() => navigate('/auth/login')}>
                Continue to sign in
              </Button>
            </div>
          ) : (
            <>
              <h1 className="mt-5 text-2xl font-semibold text-slate-900">Choose a new password</h1>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Use at least 8 characters including both letters and numbers.
              </p>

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
                  <label htmlFor="reset-password" className="block text-sm font-medium text-slate-800 mb-1.5">
                    New password
                  </label>
                  <div className="relative">
                    <input
                      id="reset-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="w-full min-h-[44px] pl-3.5 pr-11 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#166534] focus:outline-none"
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

                <div>
                  <label htmlFor="reset-confirm" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Confirm new password
                  </label>
                  <input
                    id="reset-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#166534] focus:outline-none"
                  />
                </div>

                <Button type="submit" loading={submitting} className="w-full">
                  Update password
                </Button>
              </form>
            </>
          )}
        </div>
      </div>

      <p className="mt-8 text-center text-xs text-slate-500">SafeZam · Account Security</p>
    </div>
  );
}
