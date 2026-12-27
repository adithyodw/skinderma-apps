import React from 'react';
import { LOCATIONS } from '../data.js';
import { Ico, Pill } from '../shared.jsx';
import {
  CONCERN_OPTIONS,
  COUNTRY_CODES,
  buildPatientRecord,
  formatDobInput,
  normalizeNationalNumber,
  savePatient,
  validateRegistration,
} from '../patient.js';

const VISIT_REGIONS = ['Batam', 'Singapore', 'Malaysia', 'Other'];

const emptyForm = {
  fullName: '',
  countryCode: '+62',
  phone: '',
  dob: '',
  email: '',
  visitFrom: 'Batam',
  clinicId: 'centre',
  concerns: [],
  consent: false,
};

function FieldError({ id, message }) {
  if (!message) return null;
  return <p id={id} className="reg-error" role="alert">{message}</p>;
}

export function RegistrationSheet({ lang, onClose, onRegistered }) {
  const [step, setStep] = React.useState(0);
  const [form, setForm] = React.useState(emptyForm);
  const [errors, setErrors] = React.useState({});
  const [saving, setSaving] = React.useState(false);
  const [record, setRecord] = React.useState(null);

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const toggleConcern = (id) => {
    setForm((prev) => ({
      ...prev,
      concerns: prev.concerns.includes(id)
        ? prev.concerns.filter((c) => c !== id)
        : [...prev.concerns, id],
    }));
    setErrors((prev) => ({ ...prev, concerns: undefined }));
  };

  const stepErrors = (nextStep = step) => {
    const all = validateRegistration(form, lang);
    if (nextStep === 0) {
      return { fullName: all.fullName, phone: all.phone, dob: all.dob, email: all.email };
    }
    if (nextStep === 1) {
      return { clinicId: all.clinicId, concerns: all.concerns };
    }
    return all;
  };

  const handleContinue = () => {
    const nextErrors = stepErrors(step);
    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }
    if (step < 2) {
      setStep(step + 1);
      setErrors({});
      return;
    }
    const all = validateRegistration(form, lang);
    if (Object.values(all).some(Boolean)) {
      setErrors(all);
      return;
    }
    setSaving(true);
    window.setTimeout(() => {
      const patient = savePatient(buildPatientRecord(form));
      setRecord(patient);
      setSaving(false);
      setStep(3);
      onRegistered?.(patient);
    }, 700);
  };

  const finish = () => {
    if (record) onRegistered?.(record);
    onClose();
  };

  const titles = lang === 'en'
    ? ['Your details', 'Clinic & concerns', 'Confirm registration', 'You are registered']
    : ['Data Anda', 'Klinik & keluhan', 'Konfirmasi pendaftaran', 'Anda terdaftar'];

  return (
    <>
      <div className="sheet-backdrop" onClick={step === 3 ? finish : onClose} role="presentation"/>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reg-title"
        className="sheet-panel sheet-panel--tall"
      >
        <div className="sheet-panel__header">
          <div>
            <Pill tone="gold">{lang === 'en' ? 'New patient' : 'Pasien baru'}</Pill>
            <h2 id="reg-title" className="sheet-panel__title">{titles[step]}</h2>
            {step < 3 && (
              <p className="sheet-panel__sub">
                {lang === 'en'
                  ? `Step ${step + 1} of 3 · stored on this device`
                  : `Langkah ${step + 1} dari 3 · tersimpan di perangkat ini`}
              </p>
            )}
          </div>
          <button type="button" onClick={step === 3 ? finish : onClose} className="sheet-close-btn" aria-label={lang === 'en' ? 'Close' : 'Tutup'}>
            {Ico.close('#666')}
          </button>
        </div>

        {step < 3 && (
          <div className="reg-progress" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span key={i} className={i <= step ? 'is-on' : ''}/>
            ))}
          </div>
        )}

        <div className="sheet-panel__scroll reg-body">
          {step === 0 && (
            <div className="reg-form">
              <label className="portal-label" htmlFor="reg-name">
                {lang === 'en' ? 'Full name' : 'Nama lengkap'}
              </label>
              <input
                id="reg-name"
                className={`portal-input ${errors.fullName ? 'is-invalid' : ''}`}
                autoComplete="name"
                value={form.fullName}
                onChange={(e) => setField('fullName', e.target.value)}
                placeholder={lang === 'en' ? 'e.g. Mei Lin Santoso' : 'cth. Mei Lin Santoso'}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? 'reg-name-err' : undefined}
              />
              <FieldError id="reg-name-err" message={errors.fullName}/>

              <label className="portal-label" htmlFor="reg-phone">
                {lang === 'en' ? 'Mobile number' : 'Nomor ponsel'}
              </label>
              <div className="portal-phone-row">
                <select
                  id="reg-code"
                  className="portal-input portal-input--code"
                  value={form.countryCode}
                  onChange={(e) => setField('countryCode', e.target.value)}
                  aria-label={lang === 'en' ? 'Country code' : 'Kode negara'}
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
                <input
                  id="reg-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  className={`portal-input ${errors.phone ? 'is-invalid' : ''}`}
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  placeholder="812 6188 4912"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'reg-phone-err' : undefined}
                />
              </div>
              <FieldError id="reg-phone-err" message={errors.phone}/>

              <label className="portal-label" htmlFor="reg-dob">
                {lang === 'en' ? 'Date of birth' : 'Tanggal lahir'}
              </label>
              <input
                id="reg-dob"
                className={`portal-input ${errors.dob ? 'is-invalid' : ''}`}
                inputMode="numeric"
                autoComplete="bday"
                value={form.dob}
                onChange={(e) => setField('dob', formatDobInput(e.target.value))}
                placeholder="DD/MM/YYYY"
                aria-invalid={Boolean(errors.dob)}
                aria-describedby={errors.dob ? 'reg-dob-err' : undefined}
              />
              <FieldError id="reg-dob-err" message={errors.dob}/>

              <label className="portal-label" htmlFor="reg-email">
                {lang === 'en' ? 'Email (optional)' : 'Email (opsional)'}
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                className={`portal-input ${errors.email ? 'is-invalid' : ''}`}
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                placeholder="name@email.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'reg-email-err' : undefined}
              />
              <FieldError id="reg-email-err" message={errors.email}/>
            </div>
          )}

          {step === 1 && (
            <div className="reg-form">
              <span className="portal-label">{lang === 'en' ? 'Visiting from' : 'Berkunjung dari'}</span>
              <div className="reg-chip-grid">
                {VISIT_REGIONS.map((region) => {
                  const on = form.visitFrom === region;
                  return (
                    <button
                      key={region}
                      type="button"
                      className={`reg-chip ${on ? 'is-on' : ''}`}
                      aria-pressed={on}
                      onClick={() => setField('visitFrom', region)}
                    >
                      {region === 'Singapore' && lang === 'id' ? 'Singapura' : region === 'Malaysia' && lang === 'id' ? 'Malaysia' : region === 'Other' && lang === 'id' ? 'Lainnya' : region}
                    </button>
                  );
                })}
              </div>

              <span className="portal-label">{lang === 'en' ? 'Preferred clinic' : 'Klinik preferensi'}</span>
              <div className="reg-clinic-list">
                {LOCATIONS.map((loc) => {
                  const on = form.clinicId === loc.id;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      className={`reg-clinic ${on ? 'is-on' : ''}`}
                      aria-pressed={on}
                      onClick={() => setField('clinicId', loc.id)}
                    >
                      <span className="reg-clinic__dot"/>
                      <span>
                        <strong>{loc.name[lang]}</strong>
                        <small>{loc.addr}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
              <FieldError id="reg-clinic-err" message={errors.clinicId}/>

              <span className="portal-label">{lang === 'en' ? 'Skin concern' : 'Keluhan kulit'}</span>
              <div className="reg-concern-grid">
                {CONCERN_OPTIONS.map((c) => {
                  const on = form.concerns.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      className={`reg-concern ${on ? 'is-on' : ''}`}
                      aria-pressed={on}
                      onClick={() => toggleConcern(c.id)}
                    >
                      {lang === 'en' ? c.en : c.id_l}
                    </button>
                  );
                })}
              </div>
              <FieldError id="reg-concern-err" message={errors.concerns}/>
            </div>
          )}

          {step === 2 && !saving && (
            <div className="reg-form">
              <div className="reg-summary">
                <div>
                  <span>{lang === 'en' ? 'Name' : 'Nama'}</span>
                  <strong>{form.fullName.trim()}</strong>
                </div>
                <div>
                  <span>{lang === 'en' ? 'Mobile' : 'Ponsel'}</span>
                  <strong>{form.countryCode} {normalizeNationalNumber(form.phone, form.countryCode)}</strong>
                </div>
                <div>
                  <span>{lang === 'en' ? 'Date of birth' : 'Tanggal lahir'}</span>
                  <strong>{form.dob}</strong>
                </div>
                <div>
                  <span>{lang === 'en' ? 'Clinic' : 'Klinik'}</span>
                  <strong>{LOCATIONS.find((l) => l.id === form.clinicId)?.name[lang]}</strong>
                </div>
                <div>
                  <span>{lang === 'en' ? 'Concerns' : 'Keluhan'}</span>
                  <strong>
                    {form.concerns.map((id) => {
                      const c = CONCERN_OPTIONS.find((o) => o.id === id);
                      return c ? (lang === 'en' ? c.en : c.id_l) : id;
                    }).join(' · ')}
                  </strong>
                </div>
              </div>

              <label className="reg-consent">
                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={(e) => setField('consent', e.target.checked)}
                />
                <span>
                  {lang === 'en'
                    ? 'I agree that SKINDERMA may keep this registration on this device so I can book faster. I can clear it anytime from Contact.'
                    : 'Saya setuju SKINDERMA menyimpan pendaftaran ini di perangkat ini agar saya bisa membuat janji lebih cepat. Saya dapat menghapusnya kapan saja dari Kontak.'}
                </span>
              </label>
              <FieldError id="reg-consent-err" message={errors.consent}/>
            </div>
          )}

          {saving && (
            <div className="portal-loading gpu-promote" aria-live="polite">
              <div className="portal-spinner"/>
              <p>{lang === 'en' ? 'Creating your patient record…' : 'Membuat data pasien Anda…'}</p>
            </div>
          )}

          {step === 3 && record && (
            <div className="reg-success">
              <div className="reg-success__badge">{Ico.check('var(--teal)')}</div>
              <h3>{lang === 'en' ? `Welcome, ${record.fullName.split(' ')[0]}` : `Selamat datang, ${record.fullName.split(' ')[0]}`}</h3>
              <p>
                {lang === 'en'
                  ? 'Your patient ID is ready. Use it at reception or when you book a consultation.'
                  : 'ID pasien Anda siap. Gunakan di resepsionis atau saat membuat janji konsultasi.'}
              </p>
              <div className="reg-id-card">
                <span>{lang === 'en' ? 'Patient ID' : 'ID Pasien'}</span>
                <strong>{record.patientId}</strong>
                <small>{record.fullName} · {record.countryCode} {record.phone}</small>
              </div>
              <button type="button" className="portal-submit" onClick={finish}>
                {lang === 'en' ? 'Continue to the clinic' : 'Lanjut ke klinik'}
              </button>
            </div>
          )}
        </div>

        {step < 3 && !saving && (
          <div className="reg-footer">
            {step > 0 && (
              <button type="button" className="reg-back" onClick={() => { setStep(step - 1); setErrors({}); }}>
                {lang === 'en' ? 'Back' : 'Kembali'}
              </button>
            )}
            <button
              type="button"
              className="portal-submit"
              onClick={handleContinue}
              disabled={step === 2 && !form.consent}
              style={{ opacity: step === 2 && !form.consent ? 0.45 : 1 }}
            >
              {step < 2
                ? (lang === 'en' ? 'Continue' : 'Lanjut')
                : (lang === 'en' ? 'Create account' : 'Buat akun')}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
