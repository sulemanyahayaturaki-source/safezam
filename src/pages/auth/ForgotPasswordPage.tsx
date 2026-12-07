import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Logo } from '../../components/common/Logo';
import { useAuth } from '../../context/AuthContext';
import { isValidEmail } from '../../utils/validation';

export function ForgotPasswordPage() {
  const { requestPasswordReset, isLiveBackend } = useAuth();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestPasswordReset(email);
      if (res.error) {
        setError(res.error);
        return;
      }
      setSent(true);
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

          {sent ? (
            <div className="mt-6">
              <CheckCircle2 className="w-8 h-8 text-[#166534]" aria-hidden="true" />
              <h1 className="mt-4 text-2xl font-semibold text-slate-900">Check your inbox</h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {isLiveBackend
                  ? `If an account matches ${email}, we have sent a password reset link pointing to SafeZam.`
                  : `Demonstration mode: no email was sent because Supabase is not configured yet. In live mode, a recovery email is sent to ${email}.`}
              </p>
              <div className="mt-6 flex flex-col gap-2">
                <Link
                  to="/auth/login"
                  className="w-full min-h-[44px] rounded-lg bg-[#166534] text-white text-sm font-medium flex items-center justify-center hover:bg-[#14532D]"
                >
                  Return to sign in
                </Link>
                {!isLiveBackend && (
                  <Link
                    to="/auth/reset-password"
                    className="w-full min-h-[44px] rounded-lg border border-slate-200 text-slate-700 text-sm font-medium flex items-center justify-center hover:bg-slate-50"
                  >
                    Preview password reset form
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <>
              <h1 className="mt-5 text-2xl font-semibold text-slate-900">Reset your password</h1>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Enter the email address associated with your SafeZam account and we will send you a
                recovery link.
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
                  <label htmlFor="forgot-email" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Email address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#166534] focus:outline-none"
                  />
                </div>

                <Button type="submit" loading={submitting} className="w-full">
                  Send reset link
                </Button>
              </form>
            </>
          )}
        </div>
      </div>

      <p className="mt-8 text-center text-xs text-slate-500">
        SafeZam · Account Recovery
      </p>
    </div>
  );
}
