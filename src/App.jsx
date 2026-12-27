// App.jsx — bottom tab nav, screen routing, language toggle.
// Desktop (>=768px): app shown inside a presentation iPhone frame + top banner.
// Mobile (<768px): frame & banner are dropped; the app fills the real viewport.
import React, { Suspense } from 'react';
import { COPY, TREATMENTS } from './data.js';
import { Ico, Wordmark, Pill } from './shared.jsx';
import { clearPatient, hasSeenIntro, loadPatient, markIntroSeen } from './patient.js';
import { THEMES, applyTheme, loadTheme } from './theme.js';
import {
  HomeScreen,
  TreatmentsScreen,
  TreatmentDetail,
  AboutScreen,
  JournalScreen,
  ContactScreen,
  BookingSheet,
  ShopSheet,
  PatientPortalSheet,
  RegistrationSheet,
  Onboarding,
  IOSDevice,
} from './lazy-screens.jsx';

function ScreenFallback() {
  return <div className="screen-fallback" aria-hidden="true"/>;
}

const MOBILE_QUERY = '(max-width: 767px)';

// Single source of truth for "is this a real phone-sized viewport?".
// Initialised synchronously so the first paint is already correct (no frame flash).
function useIsMobile() {
  const read = () => (typeof window !== 'undefined' && 'matchMedia' in window)
    ? window.matchMedia(MOBILE_QUERY).matches
    : false;
  const [isMobile, setIsMobile] = React.useState(read);
  React.useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return isMobile;
}

const TABS = [
  { id: 'home', icon: 'home' },
  { id: 'treatments', icon: 'spark' },
  { id: 'about', icon: 'user' },
  { id: 'journal', icon: 'book' },
  { id: 'contact', icon: 'pin' },
];

function BottomNav({ active, onChange, lang }) {
  const t = COPY[lang];
  return (
    <nav className="bottom-nav" aria-label={lang === 'en' ? 'Primary' : 'Utama'}>
      <div className="bottom-nav__inner">
        {TABS.map(tab => {
          const isActive = active === tab.id;
          const color = isActive ? 'var(--teal)' : '#999';
          return (
            <button key={tab.id} onClick={() => onChange(tab.id)} aria-current={isActive ? 'page' : undefined} aria-label={t.nav[tab.id]} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              padding: '8px 12px', borderRadius: 14, minWidth: 56, position: 'relative',
            }}>
              {isActive && (
                <div style={{ position: 'absolute', top: 2, left: '50%', transform: 'translateX(-50%)', width: 4, height: 4, borderRadius: 99, background: 'var(--teal)' }}/>
              )}
              {Ico[tab.icon](color)}
              <span style={{ fontSize: 9.5, fontWeight: isActive ? 600 : 500, color, letterSpacing: 0.2 }}>{t.nav[tab.id]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function PhoneApp({ lang, mobile = false, onLangChange, theme, onThemeChange }) {
  const [tab, setTab] = React.useState('home');
  const [openTreatment, setOpenTreatment] = React.useState(null);
  const [booking, setBooking] = React.useState(false);
  const [shopOpen, setShopOpen] = React.useState(false);
  const [portalOpen, setPortalOpen] = React.useState(false);
  const [registerOpen, setRegisterOpen] = React.useState(false);
  const [patient, setPatient] = React.useState(() => loadPatient());
  const [showIntro, setShowIntro] = React.useState(() => !hasSeenIntro() && !loadPatient());
  const scrollRef = React.useRef(null);

  React.useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [tab]);

  const handleNav = (t) => setTab(t);
  const handleBook = () => setBooking(true);
  const handleOpenShop = () => setShopOpen(true);
  const handleOpenPortal = () => setPortalOpen(true);
  const handleOpenRegister = () => setRegisterOpen(true);
  const finishIntro = () => {
    markIntroSeen();
    setShowIntro(false);
  };
  const handleRegistered = (record) => {
    setPatient(record);
    finishIntro();
  };
  const handleSignOut = () => {
    clearPatient();
    setPatient(null);
  };
  const treatment = openTreatment ? TREATMENTS.find(t => t.id === openTreatment) : null;

  return (
    <div className="phone-app">
      <main ref={scrollRef} className="phone-app__main">
        <Suspense fallback={<ScreenFallback/>}>
          {tab === 'home' && <HomeScreen lang={lang} mobile={mobile} patient={patient} onNav={handleNav} onBook={handleBook} onOpenShop={handleOpenShop} onOpenRegister={handleOpenRegister} onOpenPortal={handleOpenPortal} onOpenTreatment={(id) => setOpenTreatment(id)}/>}
          {tab === 'treatments' && <TreatmentsScreen lang={lang} onOpenTreatment={(id) => setOpenTreatment(id)} onBook={handleBook}/>}
          {tab === 'about' && <AboutScreen lang={lang} onBook={handleBook}/>}
          {tab === 'journal' && <JournalScreen lang={lang}/>}
          {tab === 'contact' && <ContactScreen lang={lang} patient={patient} onBook={handleBook} onOpenPortal={handleOpenPortal} onOpenRegister={handleOpenRegister} onSignOut={handleSignOut}/>}
        </Suspense>
      </main>

      <BottomNav active={tab} onChange={setTab} lang={lang}/>

      {/* On mobile the desktop top banner is gone, so the language toggle floats
          here (below modals via z-index, above page chrome). */}
      {mobile && onLangChange && !showIntro && (
        <div className="lang-fab">
          <div className="chrome-fabs">
            <ThemePicker lang={lang} theme={theme} onChange={onThemeChange}/>
            <LanguagePill lang={lang} onChange={onLangChange}/>
          </div>
        </div>
      )}

      {showIntro && (
        <Suspense fallback={null}>
          <Onboarding
            lang={lang}
            onSkip={finishIntro}
            onBrowse={finishIntro}
            onRegister={() => { finishIntro(); setRegisterOpen(true); }}
          />
        </Suspense>
      )}

      {treatment && (
        <Suspense fallback={null}>
          <TreatmentDetail tr={treatment} lang={lang} onClose={() => setOpenTreatment(null)} onBook={handleBook}/>
        </Suspense>
      )}
      {booking && (
        <Suspense fallback={null}>
          <BookingSheet lang={lang} patient={patient} onClose={() => setBooking(false)}/>
        </Suspense>
      )}
      {shopOpen && (
        <Suspense fallback={null}>
          <ShopSheet lang={lang} onClose={() => setShopOpen(false)}/>
        </Suspense>
      )}
      {portalOpen && (
        <Suspense fallback={null}>
          <PatientPortalSheet
            lang={lang}
            patient={patient}
            onClose={() => setPortalOpen(false)}
            onRegister={() => { setPortalOpen(false); setRegisterOpen(true); }}
          />
        </Suspense>
      )}
      {registerOpen && (
        <Suspense fallback={null}>
          <RegistrationSheet
            lang={lang}
            onClose={() => setRegisterOpen(false)}
            onRegistered={handleRegistered}
          />
        </Suspense>
      )}
    </div>
  );
}

function ThemePicker({ lang, theme, onChange }) {
  return (
    <div className="theme-picker" role="group" aria-label={lang === 'en' ? 'Theme colour' : 'Warna tema'}>
      {THEMES.map((item) => (
        <button
          key={item.id}
          type="button"
          className={theme === item.id ? 'is-on' : ''}
          style={{ background: item.swatch }}
          aria-pressed={theme === item.id}
          aria-label={item.label[lang]}
          title={item.label[lang]}
          onClick={() => onChange(item.id)}
        />
      ))}
    </div>
  );
}

function LanguagePill({ lang, onChange }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#fff', border: '1px solid var(--line)', padding: 4, borderRadius: 99, boxShadow: '0 4px 16px rgba(0,0,0,0.12)' }}>
      {[{ id: 'en', l: 'EN' }, { id: 'id', l: 'ID' }].map(o => (
        <button key={o.id} onClick={() => onChange(o.id)} aria-pressed={lang === o.id} aria-label={o.id === 'en' ? 'English' : 'Bahasa Indonesia'} style={{
          padding: '6px 14px', border: 'none', borderRadius: 99,
          background: lang === o.id ? 'var(--teal)' : 'transparent',
          color: lang === o.id ? '#fff' : 'var(--ink-soft)',
          fontSize: 11.5, fontWeight: 600, cursor: 'pointer', letterSpacing: 0.4,
        }}>{o.l}</button>
      ))}
    </div>
  );
}

export default function App() {
  const [lang, setLang] = React.useState('en');
  const [theme, setTheme] = React.useState(() => loadTheme());
  const isMobile = useIsMobile();

  React.useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  React.useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Lock body scroll on mobile so only the in-app screen scrolls (no double scrollbars).
  React.useEffect(() => {
    document.body.classList.toggle('mobile-app', isMobile);
    return () => document.body.classList.remove('mobile-app');
  }, [isMobile]);

  // ── Mobile: native full-screen, no frame, no presentation banner ──
  if (isMobile) {
    return (
      <div className="mobile-stage">
        <PhoneApp lang={lang} mobile onLangChange={setLang} theme={theme} onThemeChange={setTheme}/>
      </div>
    );
  }

  // ── Desktop: keep the presentation iPhone frame + top "App preview" banner ──
  return (
    <div style={{
      minHeight: '100vh', padding: '40px 20px',
      background: 'radial-gradient(circle at 20% 0%, var(--cream-warm) 0%, var(--page-bg) 60%, var(--line) 100%)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, fontFamily: 'var(--sans)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: 402, maxWidth: '100%', padding: '0 6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Wordmark sub={false}/>
          <Pill tone="gold">App preview</Pill>
          <a href="/v2/" style={{
            textDecoration: 'none', background: '#fff', color: 'var(--teal)',
            border: '1px solid var(--line)', borderRadius: 99, padding: '5px 11px',
            fontSize: 11, fontWeight: 600, letterSpacing: 0.3,
          }}>Lobby v2</a>
        </div>
        <div className="chrome-fabs">
          <ThemePicker lang={lang} theme={theme} onChange={setTheme}/>
          <LanguagePill lang={lang} onChange={setLang}/>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 30, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Suspense fallback={<div style={{ width: 402, height: 870, borderRadius: 48, background: '#F2F2F7' }}/>}>
          <IOSDevice width={402} height={870}>
            <PhoneApp lang={lang} theme={theme} onThemeChange={setTheme}/>
          </IOSDevice>
        </Suspense>
      </div>

      <div style={{ fontSize: 11, color: 'var(--ink-soft)', letterSpacing: 0.4, marginTop: 8, textAlign: 'center', maxWidth: 402 }}>
        {lang === 'en'
          ? 'Tap any treatment card · open the booking sheet from "Book Consultation" · use the language toggle above'
          : 'Ketuk kartu perawatan · buka formulir dari "Buat Janji" · gunakan tombol bahasa di atas'}
      </div>
    </div>
  );
}
