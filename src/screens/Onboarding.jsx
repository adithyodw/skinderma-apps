import React from 'react';
import { Photo } from '../shared.jsx';

const SLIDES = [
  {
    id: 'care',
    image: '/assets/yeyen.jpg',
    alt: { en: 'dr. Yeyen Handoko, founder of SKINDERMA', id: 'dr. Yeyen Handoko, pendiri SKINDERMA' },
    kicker: { en: 'Physician-led clinic', id: 'Klinik dipimpin dokter' },
    title: {
      en: <>Stay on top of<br/><em>your skin</em> care.</>,
      id: <>Tetap terhubung<br/>dengan <em>perawatan</em> kulit.</>,
    },
    body: {
      en: 'Register once, keep your details ready, and book a consultation with a doctor at either Batam clinic.',
      id: 'Daftar sekali, simpan data Anda, dan buat janji konsultasi dengan dokter di salah satu klinik Batam.',
    },
  },
  {
    id: 'book',
    image: '/images/team/jessica.jpg',
    alt: { en: 'dr. Jessica Pandora', id: 'dr. Jessica Pandora' },
    position: 'center 22%',
    kicker: { en: 'Two Batam locations', id: 'Dua lokasi Batam' },
    title: {
      en: <>Choose a day,<br/>a time, a <em>physician</em>.</>,
      id: <>Pilih hari,<br/>jam, dan <em>dokter</em>.</>,
    },
    body: {
      en: 'See open slots for Batam Centre or Tembesi, then confirm on WhatsApp. Our team replies within the hour.',
      id: 'Lihat slot Batam Centre atau Tembesi, lalu konfirmasi di WhatsApp. Tim kami membalas dalam satu jam.',
    },
  },
  {
    id: 'records',
    image: '/images/team/intan.jpg',
    alt: { en: 'dr. Intan Ratu Anjani', id: 'dr. Intan Ratu Anjani' },
    position: 'center 18%',
    kicker: { en: 'Patient registration', id: 'Pendaftaran pasien' },
    title: {
      en: <>Your visit starts<br/>with a <em>record</em>.</>,
      id: <>Kunjungan dimulai<br/>dari <em>data</em> Anda.</>,
    },
    body: {
      en: 'Name, mobile, date of birth, and skin concern — saved on this device so booking stays short and accurate.',
      id: 'Nama, ponsel, tanggal lahir, dan keluhan kulit — tersimpan di perangkat ini agar janji tetap singkat dan akurat.',
    },
  },
];

export function Onboarding({ lang, onSkip, onRegister, onBrowse }) {
  const [index, setIndex] = React.useState(0);
  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;

  const next = () => {
    if (last) onRegister();
    else setIndex((i) => i + 1);
  };

  return (
    <div className="onboard" role="dialog" aria-modal="true" aria-label={lang === 'en' ? 'Welcome to SKINDERMA' : 'Selamat datang di SKINDERMA'}>
      <div className="onboard__hero">
        <Photo
          src={slide.image}
          alt={slide.alt[lang]}
          priority
          sizes="(max-width: 768px) 100vw, 402px"
          objectPosition={slide.position || 'center 18%'}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />
        <div className="onboard__hero-shade"/>
        <button type="button" className="onboard__skip" onClick={onSkip}>
          {lang === 'en' ? 'Skip' : 'Lewati'}
        </button>
        <div className="onboard__brand">
          <span>SKINDERMA</span>
          <small>{lang === 'en' ? 'Aesthetic Clinic · Batam' : 'Klinik Estetika · Batam'}</small>
        </div>
      </div>

      <div className="onboard__copy">
        <p className="onboard__kicker">{slide.kicker[lang]}</p>
        <h1 className="onboard__title">{slide.title[lang]}</h1>
        <p className="onboard__body">{slide.body[lang]}</p>

        <div className="onboard__nav">
          <div className="onboard__dots" aria-hidden="true">
            {SLIDES.map((s, i) => (
              <span key={s.id} className={i === index ? 'is-on' : ''}/>
            ))}
          </div>
          <button
            type="button"
            className="onboard__next"
            onClick={next}
            aria-label={last
              ? (lang === 'en' ? 'Create account' : 'Buat akun')
              : (lang === 'en' ? 'Next' : 'Berikutnya')}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M4 9h10M10 5l4 4-4 4" stroke="var(--teal)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>

        {last && (
          <div className="onboard__actions">
            <button type="button" className="onboard__primary" onClick={onRegister}>
              {lang === 'en' ? 'Create patient account' : 'Buat akun pasien'}
            </button>
            <button type="button" className="onboard__ghost" onClick={onBrowse}>
              {lang === 'en' ? 'Browse the clinic first' : 'Lihat klinik dulu'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
