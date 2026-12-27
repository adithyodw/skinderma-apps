// patient.js — local patient registration store, validation, and greeting helpers.
// Records stay on-device (localStorage). No server round-trip; WhatsApp remains the booking channel.

const STORAGE_KEY = 'skinderma_patient_v1';
const INTRO_KEY = 'skinderma_intro_seen_v1';

export const COUNTRY_CODES = [
  { id: '+62', label: 'ID +62' },
  { id: '+65', label: 'SG +65' },
  { id: '+60', label: 'MY +60' },
];

export const CONCERN_OPTIONS = [
  { id: 'acne', en: 'Acne & breakouts', id_l: 'Jerawat & breakout' },
  { id: 'pigment', en: 'Melasma & pigment', id_l: 'Melasma & pigmen' },
  { id: 'aging', en: 'Lifting & firming', id_l: 'Lifting & kekencangan' },
  { id: 'texture', en: 'Scars & texture', id_l: 'Bekas luka & tekstur' },
  { id: 'glow', en: 'Glow & maintenance', id_l: 'Glow & perawatan rutin' },
  { id: 'other', en: 'Something else', id_l: 'Lainnya' },
];

export const TIME_SLOTS = [
  '10:00', '10:30', '11:00', '11:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30', '18:00',
];

function readJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode / quota — registration still works for this session */
  }
}

export function loadPatient() {
  const data = readJson(STORAGE_KEY);
  if (!data || typeof data !== 'object' || !data.fullName || !data.patientId) return null;
  return data;
}

export function savePatient(patient) {
  writeJson(STORAGE_KEY, patient);
  return patient;
}

export function clearPatient() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export function hasSeenIntro() {
  try {
    return localStorage.getItem(INTRO_KEY) === '1';
  } catch {
    return false;
  }
}

export function markIntroSeen() {
  try {
    localStorage.setItem(INTRO_KEY, '1');
  } catch {
    /* ignore */
  }
}

export function firstName(fullName = '') {
  const part = String(fullName).trim().split(/\s+/)[0] || '';
  return part.charAt(0).toUpperCase() + part.slice(1);
}

export function initials(fullName = '') {
  const parts = String(fullName).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'SK';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function digitsOnly(value) {
  return String(value || '').replace(/\D/g, '');
}

/** Indonesian mobiles often typed with a leading 0; store the national number without it. */
export function normalizeNationalNumber(phone, countryCode) {
  let digits = digitsOnly(phone);
  if (countryCode === '+62' && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}

export function formatDobInput(value) {
  const digits = digitsOnly(value).slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function parseDob(value) {
  const match = String(value || '').trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

export function ageFromDob(date, now = new Date()) {
  let age = now.getFullYear() - date.getFullYear();
  const monthDelta = now.getMonth() - date.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && now.getDate() < date.getDate())) age -= 1;
  return age;
}

export function isValidEmail(value) {
  if (!value) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function makePatientId(now = new Date()) {
  const year = now.getFullYear();
  const stamp = String(now.getTime()).slice(-4);
  const rand = String(Math.floor(Math.random() * 90) + 10);
  return `SKD-${year}-${stamp}${rand}`;
}

export function validateRegistration(form, lang) {
  const errors = {};
  const name = form.fullName.trim();
  if (name.length < 2) {
    errors.fullName = lang === 'en' ? 'Enter your full name.' : 'Masukkan nama lengkap Anda.';
  } else if (!/^[A-Za-zÀ-ÿ.'’\-\s]+$/.test(name)) {
    errors.fullName = lang === 'en' ? 'Use letters only in your name.' : 'Gunakan huruf saja pada nama.';
  }

  const national = normalizeNationalNumber(form.phone, form.countryCode);
  if (national.length < 8 || national.length > 13) {
    errors.phone = lang === 'en' ? 'Enter a valid mobile number.' : 'Masukkan nomor ponsel yang valid.';
  }

  const dob = parseDob(form.dob);
  if (!dob) {
    errors.dob = lang === 'en' ? 'Use date of birth as DD/MM/YYYY.' : 'Gunakan tanggal lahir DD/MM/YYYY.';
  } else {
    const age = ageFromDob(dob);
    if (dob > new Date()) {
      errors.dob = lang === 'en' ? 'Date of birth cannot be in the future.' : 'Tanggal lahir tidak boleh di masa depan.';
    } else if (age < 16) {
      errors.dob = lang === 'en'
        ? 'Patients under 16 must register with a parent or guardian at the clinic.'
        : 'Pasien di bawah 16 tahun harus didaftarkan bersama orang tua atau wali di klinik.';
    } else if (age > 110) {
      errors.dob = lang === 'en' ? 'Check the date of birth.' : 'Periksa tanggal lahir.';
    }
  }

  if (form.email && !isValidEmail(form.email)) {
    errors.email = lang === 'en' ? 'Enter a valid email, or leave it blank.' : 'Masukkan email yang valid, atau kosongkan.';
  }

  if (!form.clinicId) {
    errors.clinicId = lang === 'en' ? 'Choose a preferred clinic.' : 'Pilih klinik preferensi.';
  }

  if (!form.concerns.length) {
    errors.concerns = lang === 'en' ? 'Select at least one skin concern.' : 'Pilih minimal satu keluhan kulit.';
  }

  if (!form.consent) {
    errors.consent = lang === 'en'
      ? 'Please agree to store this registration on this device.'
      : 'Setujui penyimpanan pendaftaran ini di perangkat ini.';
  }

  return errors;
}

export function buildPatientRecord(form) {
  const now = new Date();
  return {
    patientId: makePatientId(now),
    fullName: form.fullName.trim().replace(/\s+/g, ' '),
    countryCode: form.countryCode,
    phone: normalizeNationalNumber(form.phone, form.countryCode),
    dob: form.dob,
    email: (form.email || '').trim(),
    clinicId: form.clinicId,
    visitFrom: form.visitFrom || 'Batam',
    concerns: form.concerns,
    consentAt: now.toISOString(),
    createdAt: now.toISOString(),
  };
}

export function upcomingDays(count = 7, from = new Date()) {
  const days = [];
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (let i = 0; i < count; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push(d);
  }
  return days;
}

export function formatSlotDate(date, lang) {
  return date.toLocaleDateString(lang === 'en' ? 'en-GB' : 'id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function isoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatPatientPhone(patient) {
  if (!patient?.phone) return '';
  return `${patient.countryCode || ''} ${patient.phone}`.trim();
}

export function availableSlots(date, now = new Date()) {
  if (!date) return TIME_SLOTS;
  const sameDay = isoDate(date) === isoDate(now);
  if (!sameDay) return TIME_SLOTS;
  const minutes = now.getHours() * 60 + now.getMinutes();
  return TIME_SLOTS.filter((slot) => {
    const [h, m] = slot.split(':').map(Number);
    return h * 60 + m > minutes;
  });
}
