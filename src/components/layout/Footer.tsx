import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Logo } from '../common/Logo';

export function Footer() {
  const { language, setLanguage, t } = useLanguage();
  const { profile } = useAuth();

  return (
    <footer className="border-t border-slate-200 bg-[#F8FAFC] pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <Logo size="md" />
            <p className="mt-3 text-sm text-slate-600 leading-relaxed max-w-sm">
              {t.footer.mission}
            </p>
            <p className="mt-3 text-xs text-[#166534] font-medium">{t.sdgLabel}</p>

            <div className="mt-5 inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  language === 'en'
                    ? 'bg-[#166534] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('ha')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  language === 'ha'
                    ? 'bg-[#166534] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Hausa
              </button>
            </div>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold text-slate-900">{t.footer.explore}</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/learn" className="hover:text-[#166534] transition-colors">
                  {t.nav.learn}
                </Link>
              </li>
              <li>
                <Link to="/risks" className="hover:text-[#166534] transition-colors">
                  {t.nav.risks}
                </Link>
              </li>
              <li>
                <Link to="/prevention" className="hover:text-[#166534] transition-colors">
                  {t.nav.prevention}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold text-slate-900">{t.footer.supportHeading}</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/support" className="hover:text-[#166534] transition-colors">
                  Help &amp; Support
                </Link>
              </li>
              <li>
                <Link to="/zamfara" className="hover:text-[#166534] transition-colors">
                  Zamfara Resources
                </Link>
              </li>
              <li>
                <Link to="/support#feedback" className="hover:text-[#166534] transition-colors">
                  Submit Feedback
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold text-slate-900">{t.footer.accountHeading}</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/onboarding" className="hover:text-[#166534] transition-colors">
                  {t.nav.onboarding}
                </Link>
              </li>
              <li>
                <Link
                  to={profile ? '/profile' : '/auth/login'}
                  className="hover:text-[#166534] transition-colors"
                >
                  {profile ? t.nav.account : t.nav.signIn}
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#166534] transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs text-slate-500">
          <p className="max-w-3xl leading-relaxed">{t.footer.disclaimer}</p>
          <p className="whitespace-nowrap shrink-0">{t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
