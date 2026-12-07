import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Logo } from '../common/Logo';

export function Header() {
  const { profile, isAdmin, signOut } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/learn', label: t.nav.learn },
    { to: '/risks', label: t.nav.risks },
    { to: '/prevention', label: t.nav.prevention },
    { to: '/support', label: t.nav.support },
    { to: '/zamfara', label: t.nav.resources },
  ];

  const accountLabel = profile?.full_name
    ? profile.full_name.trim().split(/\s+/)[0]
    : t.nav.account;

  const handleSignOut = async () => {
    setDrawerOpen(false);
    await signOut();
    navigate('/');
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            aria-label="SafeZam Home"
            className="whitespace-nowrap shrink-0 focus-visible:rounded-md"
          >
            <Logo size="md" />
          </Link>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                    isActive
                      ? 'text-[#166534] border-[#166534] font-semibold'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single primary action (desktop) / menu trigger (mobile) */}
          <div className="flex items-center shrink-0">
            <div className="hidden md:block">
              {profile ? (
                <Link
                  to="/profile"
                  className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-sm font-medium rounded-lg bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0] hover:bg-[#DCFCE7] transition-colors whitespace-nowrap shrink-0 max-w-[140px] truncate"
                >
                  {accountLabel}
                </Link>
              ) : (
                <Link
                  to="/auth/login"
                  className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-sm font-medium rounded-lg bg-[#166534] text-white hover:bg-[#14532D] transition-colors whitespace-nowrap shrink-0"
                >
                  {t.nav.signIn}
                </Link>
              )}
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              className="md:hidden min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-over sheet */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-slate-900/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div className="fixed inset-y-0 right-0 w-full max-w-xs bg-white border-l border-slate-200 flex flex-col justify-between p-5 shadow-xl overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <Logo size="sm" />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="mt-4 flex flex-col gap-1" aria-label="Mobile menu">
                {[
                  { to: '/', label: t.nav.home },
                  ...navItems,
                  { to: '/onboarding', label: t.nav.onboarding },
                ].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      `min-h-[44px] px-3 rounded-lg flex items-center text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#F0FDF4] text-[#166534] font-semibold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                {profile && (
                  <NavLink
                    to="/profile"
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      `min-h-[44px] px-3 rounded-lg flex items-center text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#F0FDF4] text-[#166534] font-semibold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`
                    }
                  >
                    {t.nav.account}
                  </NavLink>
                )}
                <NavLink
                  to="/admin"
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    `min-h-[44px] px-3 rounded-lg flex items-center text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#F0FDF4] text-[#166534] font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  {t.nav.admin} {isAdmin ? '' : 'Portal'}
                </NavLink>
              </nav>

              <div className="mt-6 pt-5 border-t border-slate-200">
                <p className="text-xs font-medium text-slate-500 mb-2">{t.common.languageLabel}</p>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`min-h-[40px] rounded-md text-xs font-medium transition-colors cursor-pointer ${
                      language === 'en'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('ha')}
                    className={`min-h-[40px] rounded-md text-xs font-medium transition-colors cursor-pointer ${
                      language === 'ha'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Hausa
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-5 mt-6 border-t border-slate-200">
              {profile ? (
                <div className="space-y-3">
                  <div className="text-xs text-slate-500 truncate">{profile.email}</div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full min-h-[44px] rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    to="/auth/login"
                    onClick={() => setDrawerOpen(false)}
                    className="w-full min-h-[44px] rounded-lg bg-[#166534] text-white text-sm font-medium flex items-center justify-center hover:bg-[#14532D]"
                  >
                    {t.nav.signIn}
                  </Link>
                  <Link
                    to="/auth/signup"
                    onClick={() => setDrawerOpen(false)}
                    className="w-full min-h-[44px] rounded-lg border border-slate-200 text-slate-800 text-sm font-medium flex items-center justify-center hover:bg-slate-50"
                  >
                    Create account
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
