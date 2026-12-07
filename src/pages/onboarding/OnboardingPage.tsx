import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Logo } from '../../components/common/Logo';
import { SafeImage } from '../../components/common/SafeImage';
import { useLanguage } from '../../context/LanguageContext';
import { ASSETS } from '../../data/demoData';

const ONBOARDING_STORAGE_KEY = 'safezam_onboarding_completed';

const SLIDE_IMAGES = [
  ASSETS.onboardingWelcome,
  ASSETS.onboardingLearn,
  ASSETS.onboardingCommunity,
];

export function OnboardingPage() {
  const [step, setStep] = useState(0);
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const slides = t.onboarding.slides;
  const current = slides[step];
  const isLast = step === slides.length - 1;

  const finishOnboarding = (destination = '/') => {
    try {
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage failures
    }
    navigate(destination);
  };

  return (
    <div className="min-h-screen bg-[#F0FDF4] flex flex-col">
      {/* Compact top bar */}
      <header className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-5 flex items-center justify-between gap-4">
        <Link to="/" aria-label="SafeZam Home">
          <Logo size="md" />
        </Link>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-white border border-[#BBF7D0] rounded-lg">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                language === 'en' ? 'bg-[#166534] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ha')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                language === 'ha' ? 'bg-[#166534] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              HA
            </button>
          </div>
          <button
            type="button"
            onClick={() => finishOnboarding('/')}
            className="min-h-[40px] px-3 text-sm font-medium text-slate-600 hover:text-[#166534] cursor-pointer whitespace-nowrap"
          >
            {t.onboarding.skip}
          </button>
        </div>
      </header>

      {/* Main split showcase */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 pb-10">
        <div className="max-w-5xl w-full rounded-3xl bg-white border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-sm">
          {/* Illustration panel */}
          <div className="lg:col-span-6 bg-[#F0FDF4] flex items-center justify-center">
            <SafeImage
              key={step}
              src={SLIDE_IMAGES[step]}
              alt={current.title}
              aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full"
              className="w-full h-full object-cover"
              fallbackLabel={current.title}
              fallbackCategory="SafeZam"
            />
          </div>

          {/* Content panel */}
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#166534] tabular-nums">
                0{step + 1} {t.onboarding.stepOf} 0{slides.length} · Zamfara State · UN SDG 3
              </p>

              <h1 className="mt-4 text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight text-balance">
                {current.title}
              </h1>

              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                {current.description}
              </p>

              <div className="mt-6 pt-5 border-t border-slate-100 flex items-start gap-2.5 text-sm text-slate-700">
                <Check className="w-4 h-4 text-[#166534] shrink-0 mt-1" aria-hidden="true" />
                <span>{current.highlight}</span>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-slate-100">
              {/* Interactive progress bar indicators */}
              <div
                className="flex items-center gap-2 mb-6"
                role="tablist"
                aria-label="Onboarding steps"
              >
                {slides.map((slide, idx) => (
                  <button
                    key={slide.title}
                    type="button"
                    role="tab"
                    aria-selected={idx === step}
                    aria-label={`Step ${idx + 1}: ${slide.title}`}
                    onClick={() => setStep(idx)}
                    className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                      idx === step
                        ? 'w-10 bg-[#166534]'
                        : idx < step
                          ? 'w-5 bg-[#22C55E]'
                          : 'w-5 bg-slate-200 hover:bg-slate-300'
                    }`}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                {step > 0 ? (
                  <Button variant="outline" onClick={() => setStep((s) => s - 1)}>
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    {t.onboarding.back}
                  </Button>
                ) : (
                  <Link
                    to="/auth/login"
                    className="min-h-[44px] inline-flex items-center text-sm font-medium text-slate-600 hover:text-[#166534]"
                  >
                    Already have an account? Sign in
                  </Link>
                )}

                {isLast ? (
                  <div className="flex items-center gap-2.5">
                    <Button variant="secondary" onClick={() => finishOnboarding('/auth/signup')}>
                      Create account
                    </Button>
                    <Button onClick={() => finishOnboarding('/')}>
                      {t.onboarding.getStarted}
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                ) : (
                  <Button onClick={() => setStep((s) => s + 1)}>
                    {t.onboarding.next}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
