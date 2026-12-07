import { NavLink } from 'react-router-dom';
import { BookOpen, HeartHandshake, Home, MapPin, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export function MobileBottomNav() {
  const { t } = useLanguage();

  const tabs = [
    { to: '/', label: t.nav.home, icon: Home, end: true },
    { to: '/learn', label: t.nav.learn, icon: BookOpen, end: false },
    { to: '/risks', label: t.nav.risks, icon: ShieldAlert, end: false },
    { to: '/support', label: t.nav.support, icon: HeartHandshake, end: false },
    { to: '/zamfara', label: t.nav.resources, icon: MapPin, end: false },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
    >
      <div className="grid grid-cols-5 h-14 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors whitespace-nowrap ${
                  isActive ? 'text-[#166534] font-semibold' : 'text-slate-500 hover:text-slate-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-5 h-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
