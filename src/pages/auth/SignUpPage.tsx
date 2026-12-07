import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { DemoNotice } from '../../components/common/DemoNotice';
import { Logo } from '../../components/common/Logo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ZAMFARA_LGA_NAMES } from '../../data/zamfaraLgas';
import { isValidEmail, validatePassword } from '../../utils/validation';

export function SignUpPage() {
  const { signUp, isLiveBackend } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [lga, setLga] = useState('Gusau');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name or preferred display name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    const passwordErr = validatePassword(password);
    if (passwordErr) {
      setError(passwordErr);
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await signUp({ email, password, fullName, lga });
      if (res.error) {
        setError(res.error);
        return;
      }
      if (res.requiresVerification) {
        setVerificationSent(true);
        showToast('success', 'Check your email', 'Verify your address to activate your account.');
        return;
      }
      showToast('success', 'Account created', 'Welcome to SafeZam.');
      navigate('/profile', { replace: true });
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

          {verificationSent ? (
            <div className="mt-6">
              <CheckCircle2 className="w-8 h-8 text-[#166534]" aria-hidden="true" />
              <h1 className="mt-4 text-2xl font-semibold text-slate-900">Verify your email</h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                We sent a confirmation link to <span className="font-medium text-slate-900">{email}</span>.
                Open the link to finish creating your SafeZam account.
              </p>
              <div className="mt-6 flex flex-col gap-2">
                <Link
                  to="/auth/login"
                  className="w-full min-h-[44px] rounded-lg bg-[#166534] text-white text-sm font-medium flex items-center justify-center hover:bg-[#14532D]"
                >
                  Return to sign in
                </Link>
                <Link
                  to="/learn"
                  className="w-full min-h-[44px] rounded-lg border border-slate-200 text-slate-700 text-sm font-medium flex items-center justify-center hover:bg-slate-50"
                >
                  Continue reading articles
                </Link>
              </div>
            </div>
          ) : (
            <>
              <h1 className="mt-5 text-2xl font-semibold text-slate-900">Create your account</h1>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Bookmark prevention guides and personalize resources for your LGA in Zamfara State.
                All new accounts start as standard community readers.
              </p>

              {!isLiveBackend && (
                <DemoNotice
                  className="mt-5"
                  title="Demonstration mode"
                  body="Running without Supabase credentials. Submitting creates a temporary in-memory reader profile for preview."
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
                  <label htmlFor="signup-name" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Full name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Musa Abdullahi"
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#166534] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="signup-email" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Email address
                  </label>
                  <input
                    id="signup-email"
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
                  <label htmlFor="signup-lga" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Local Government Area (optional)
                  </label>
                  <select
                    id="signup-lga"
                    value={lga}
                    onChange={(e) => setLga(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:border-[#166534] focus:outline-none"
                  >
                    <option value="">Outside Zamfara / Prefer not to say</option>
                    {ZAMFARA_LGA_NAMES.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="signup-password" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 8 characters with a number"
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

                <div>
                  <label htmlFor="signup-confirm" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Confirm password
                  </label>
                  <input
                    id="signup-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#166534] focus:outline-none"
                  />
                </div>

                <Button type="submit" loading={submitting} className="w-full">
                  Create account
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-600">
                Already have an account?{' '}
                <Link to="/auth/login" className="font-medium text-[#166534] hover:underline">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>

      <p className="mt-8 text-center text-xs text-slate-500">
        Your privacy matters. SafeZam does not share personal reader profiles publicly.
      </p>
    </div>
  );
}
