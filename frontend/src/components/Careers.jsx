import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Send,
  Upload,
  X,
} from 'lucide-react';
import studioSpace from '../assets/studio-space.jpg';
import { BRAND, CAREER_ROLES } from '../data/siteContent';
import { API_DISPLAY_URL, checkApiHealth, submitApplication } from '../lib/api';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXT_RE = /\.(pdf|doc|docx)$/i;

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  role: CAREER_ROLES[0],
  message: '',
};

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function Careers() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [resumeFile, setResumeFile] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [apiState, setApiState] = useState('checking'); // checking | online | offline
  const fileInputRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    checkApiHealth(controller.signal)
      .then(() => setApiState('online'))
      .catch((err) => {
        if (err.name !== 'AbortError') setApiState('offline');
      });
    return () => controller.abort();
  }, []);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (submitError) setSubmitError('');
  };

  const handleFileSelection = (file) => {
    if (!file) return;
    setSubmitError('');

    if (!ALLOWED_EXT_RE.test(file.name)) {
      setFieldErrors((prev) => ({
        ...prev,
        resume: 'Please attach a PDF, DOC, or DOCX file.',
      }));
      return;
    }

    if (file.size === 0) {
      setFieldErrors((prev) => ({
        ...prev,
        resume: 'The selected file appears to be empty.',
      }));
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        resume: 'Resume file must be 5 MB or smaller.',
      }));
      return;
    }

    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.resume;
      return next;
    });
    setResumeFile(file);
  };

  const clearFile = (event) => {
    event.stopPropagation();
    setResumeFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.resume;
      return next;
    });
  };

  const validate = () => {
    const errors = {};
    const name = form.name.trim();
    const email = form.email.trim();
    const phoneDigits = form.phone.replace(/\D+/g, '');
    const role = form.role.trim();
    const message = form.message.trim();

    if (name.length < 2) errors.name = 'Please enter your full name.';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      errors.phone = 'Enter a valid phone number (7–15 digits).';
    }
    if (role.length < 2) errors.role = 'Please specify a role or area of interest.';
    if (message.length < 15) {
      errors.message = 'Share a brief note (at least 15 characters) about what you want to build.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    const payload = new FormData();
    payload.append('name', form.name.trim());
    payload.append('email', form.email.trim());
    payload.append('phone', form.phone.trim());
    payload.append('role', form.role.trim());
    payload.append('message', form.message.trim());
    if (resumeFile) payload.append('resume', resumeFile);

    setIsSubmitting(true);
    try {
      const result = await submitApplication(payload);
      setReceipt(result);
      setApiState('online');
      setForm(INITIAL_FORM);
      setResumeFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      setSubmitError(error.message || 'Unable to submit application right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setReceipt(null);
    setSubmitError('');
    setFieldErrors({});
  };

  return (
    <section id="careers" className="section section-bordered" aria-labelledby="careers-heading">
      <div className="container">
        <div className="careers-banner reveal">
          <img
            src={studioSpace}
            alt="Quiet dark architectural concrete and smoked glass workspace at dusk"
          />
          <div className="careers-banner__overlay">
            <p className="careers-banner__quote">
              Small team, high ownership, and room to do the clearest work of your career.
            </p>
          </div>
        </div>

        <div className="careers-grid">
          <div className="reveal">
            <p className="eyebrow">Careers</p>
            <h2 id="careers-heading" className="section-title">
              Open application
            </h2>
            <p className="section-lead">
              We do not wait for rigid headcount plans to meet exceptional
              engineers, researchers, and designers. Tell us what you have built
              and what you want to work on next.
            </p>

            <div className="role-selector">
              <p className="role-selector__label">Select an area of interest</p>
              <div className="role-list" role="group" aria-label="Role suggestions">
                {CAREER_ROLES.map((roleOption) => {
                  const selected = form.role === roleOption;
                  return (
                    <button
                      key={roleOption}
                      type="button"
                      id={`role-chip-${roleOption.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                      className={`role-chip ${selected ? 'is-selected' : ''}`}
                      onClick={() => updateField('role', roleOption)}
                    >
                      {roleOption}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={`api-status api-status--${apiState}`}
              role="status"
              aria-live="polite"
            >
              <span className="api-status__dot" aria-hidden="true" />
              <span>
                {apiState === 'online' && 'Application endpoint connected'}
                {apiState === 'checking' && 'Checking application endpoint...'}
                {apiState === 'offline' &&
                  `Backend offline (${API_DISPLAY_URL}) — start FastAPI or email ${BRAND.email}`}
              </span>
            </div>
          </div>

          <div className="application-panel reveal">
            {receipt ? (
              <div className="success-state" role="status" aria-live="polite">
                <div className="success-state__icon" aria-hidden="true">
                  <CheckCircle2 size={24} strokeWidth={1.8} />
                </div>
                <h3 className="success-state__title">Application received</h3>
                <p className="success-state__copy">
                  Thank you, {receipt.name}. Your note for{' '}
                  <strong>{receipt.role}</strong> has been stored securely. We
                  review open applications personally and reply via email.
                </p>

                <dl className="receipt-meta">
                  <div>
                    <dt>Reference ID</dt>
                    <dd id="application-reference-id">{receipt.reference_id}</dd>
                  </div>
                  <div>
                    <dt>Email</dt>
                    <dd>{receipt.email}</dd>
                  </div>
                  <div>
                    <dt>Resume</dt>
                    <dd>
                      {receipt.resume_uploaded
                        ? receipt.resume_filename || 'Attached'
                        : 'Not provided'}
                    </dd>
                  </div>
                  <div>
                    <dt>Status</dt>
                    <dd>Stored for review</dd>
                  </div>
                </dl>

                <button
                  type="button"
                  id="submit-another-btn"
                  className="btn btn-secondary"
                  onClick={handleReset}
                >
                  Submit another application
                </button>
              </div>
            ) : (
              <form id="open-application-form" onSubmit={handleSubmit} noValidate>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="applicant-name" className="field__label">
                      Full name
                    </label>
                    <input
                      id="applicant-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Aarav Sharma"
                      className={`field__input ${fieldErrors.name ? 'has-error' : ''}`}
                      value={form.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      aria-invalid={Boolean(fieldErrors.name)}
                      required
                    />
                    {fieldErrors.name && (
                      <p className="field__error">{fieldErrors.name}</p>
                    )}
                  </div>

                  <div className="field">
                    <label htmlFor="applicant-email" className="field__label">
                      Email address
                    </label>
                    <input
                      id="applicant-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@domain.com"
                      className={`field__input ${fieldErrors.email ? 'has-error' : ''}`}
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      aria-invalid={Boolean(fieldErrors.email)}
                      required
                    />
                    {fieldErrors.email && (
                      <p className="field__error">{fieldErrors.email}</p>
                    )}
                  </div>

                  <div className="field">
                    <label htmlFor="applicant-phone" className="field__label">
                      Phone number
                    </label>
                    <input
                      id="applicant-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      className={`field__input ${fieldErrors.phone ? 'has-error' : ''}`}
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      required
                    />
                    {fieldErrors.phone && (
                      <p className="field__error">{fieldErrors.phone}</p>
                    )}
                  </div>

                  <div className="field">
                    <label htmlFor="applicant-role" className="field__label">
                      Role or focus
                    </label>
                    <input
                      id="applicant-role"
                      name="role"
                      type="text"
                      placeholder="ML / AI Engineer"
                      className={`field__input ${fieldErrors.role ? 'has-error' : ''}`}
                      value={form.role}
                      onChange={(e) => updateField('role', e.target.value)}
                      aria-invalid={Boolean(fieldErrors.role)}
                      required
                    />
                    {fieldErrors.role && (
                      <p className="field__error">{fieldErrors.role}</p>
                    )}
                  </div>

                  <div className="field field--full">
                    <label htmlFor="applicant-message" className="field__label">
                      Why Oxyegen AI &amp; what have you shipped?
                    </label>
                    <textarea
                      id="applicant-message"
                      name="message"
                      rows={4}
                      placeholder="Share links, systems you have designed, or problems you care deeply about."
                      className={`field__textarea ${fieldErrors.message ? 'has-error' : ''}`}
                      value={form.message}
                      onChange={(e) => updateField('message', e.target.value)}
                      aria-invalid={Boolean(fieldErrors.message)}
                      required
                    />
                    {fieldErrors.message && (
                      <p className="field__error">{fieldErrors.message}</p>
                    )}
                  </div>

                  <div className="field field--full">
                    <div className="field__label" id="resume-field-label">
                      <span>Resume / CV</span>
                      <span className="field__optional">Optional · PDF, DOC, DOCX · 5 MB max</span>
                    </div>

                    <div
                      id="resume-dropzone"
                      className={`dropzone ${isDragging ? 'is-dragging' : ''}`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        const dropped = e.dataTransfer.files?.[0];
                        if (dropped) handleFileSelection(dropped);
                      }}
                    >
                      <input
                        ref={fileInputRef}
                        id="applicant-resume"
                        name="resume"
                        type="file"
                        aria-labelledby="resume-field-label"
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        className="sr-only"
                        onChange={(e) => handleFileSelection(e.target.files?.[0])}
                      />
                      <label htmlFor="applicant-resume" className="dropzone__trigger">
                        <span className="dropzone__meta">
                          <span className="dropzone__icon" aria-hidden="true">
                            {resumeFile ? <FileText size={18} /> : <Upload size={18} />}
                          </span>
                          <span className="dropzone__text">
                            <span className="dropzone__title">
                              {resumeFile
                                ? resumeFile.name
                                : 'Drop your resume here or click to browse'}
                            </span>
                            <span className="dropzone__hint">
                              {resumeFile
                                ? `${formatFileSize(resumeFile.size)} · Ready to upload`
                                : 'Stored locally in development (PDF, DOC, DOCX)'}
                            </span>
                          </span>
                        </span>
                      </label>

                      {resumeFile && (
                        <button
                          type="button"
                          id="remove-resume-btn"
                          className="file-remove"
                          aria-label="Remove attached resume"
                          onClick={clearFile}
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>

                    {fieldErrors.resume && (
                      <p className="field__error">{fieldErrors.resume}</p>
                    )}
                  </div>
                </div>

                {submitError && (
                  <div className="form-alert" role="alert">
                    <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="form-footer">
                  <p className="form-note">
                    Submitted via multipart POST to <code>/api/applications</code>. No automated
                    keyword filtering—every note is read by a human.
                  </p>
                  <button
                    type="submit"
                    id="submit-application-btn"
                    className="btn btn-primary"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={16} className="spin" aria-hidden="true" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit application
                        <Send size={15} aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
