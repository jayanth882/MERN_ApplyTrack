import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  PRIORITIES,
  WORK_MODES,
} from '../constants/applicationOptions';
import { formatDateInput, validateApplicationForm } from '../utils/formatters';

function buildInitialState(initialData) {
  return {
    company: initialData?.company || '',
    role: initialData?.role || '',
    status: initialData?.status || 'Applied',
    workMode: initialData?.workMode || 'Remote',
    priority: initialData?.priority || 'Medium',
    location: initialData?.location || '',
    jobUrl: initialData?.jobUrl || '',
    salaryMin: initialData?.salaryMin ?? '',
    salaryMax: initialData?.salaryMax ?? '',
    appliedDate: initialData?.appliedDate
      ? formatDateInput(initialData.appliedDate)
      : formatDateInput(new Date()),
    followUpDate: initialData?.followUpDate
      ? formatDateInput(initialData.followUpDate)
      : '',
    contactName: initialData?.contactName || '',
    contactEmail: initialData?.contactEmail || '',
    notes: initialData?.notes || '',
  };
}

export default function ApplicationFormModal({
  isOpen,
  initialData,
  onClose,
  onSubmit,
  isSubmitting,
}) {
  const [form, setForm] = useState(() => buildInitialState(initialData));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialState(initialData));
      setErrors({});
      setServerError('');
    }
  }, [isOpen, initialData]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isEditing = Boolean(initialData?._id);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateApplicationForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      ...form,
      company: form.company.trim(),
      role: form.role.trim(),
      location: form.location.trim(),
      jobUrl: form.jobUrl.trim(),
      contactName: form.contactName.trim(),
      contactEmail: form.contactEmail.trim(),
      notes: form.notes.trim(),
      salaryMin: form.salaryMin === '' ? null : Number(form.salaryMin),
      salaryMax: form.salaryMax === '' ? null : Number(form.salaryMax),
      appliedDate: form.appliedDate || new Date().toISOString(),
      followUpDate: form.followUpDate || null,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setServerError(err.message || 'Unable to save application');
      if (err.details) {
        setErrors(err.details);
      }
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{isEditing ? 'Edit Application' : 'Add Job Application'}</h2>
            <p className="modal-subtitle">
              Track role details, compensation range, and next follow-up date.
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {serverError && <div className="alert-error">{serverError}</div>}

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="company">
                  Company Name <span className="required">*</span>
                </label>
                <input
                  id="company"
                  type="text"
                  value={form.company}
                  onChange={(e) => handleChange('company', e.target.value)}
                  placeholder="e.g., Stripe"
                  className={errors.company ? 'input-error' : ''}
                />
                {errors.company && <span className="field-error">{errors.company}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="role">
                  Job Role <span className="required">*</span>
                </label>
                <input
                  id="role"
                  type="text"
                  value={form.role}
                  onChange={(e) => handleChange('role', e.target.value)}
                  placeholder="e.g., Full Stack Software Engineer"
                  className={errors.role ? 'input-error' : ''}
                />
                {errors.role && <span className="field-error">{errors.role}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="status">Stage</label>
                <select
                  id="status"
                  value={form.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                >
                  {APPLICATION_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="workMode">Work Mode</label>
                <select
                  id="workMode"
                  value={form.workMode}
                  onChange={(e) => handleChange('workMode', e.target.value)}
                >
                  {WORK_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="priority">Priority</label>
                <select
                  id="priority"
                  value={form.priority}
                  onChange={(e) => handleChange('priority', e.target.value)}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="location">Location</label>
                <input
                  id="location"
                  type="text"
                  value={form.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="e.g., Remote or Bengaluru"
                />
              </div>

              <div className="form-field">
                <label htmlFor="salaryMin">Min Salary (Annual USD)</label>
                <input
                  id="salaryMin"
                  type="number"
                  min="0"
                  step="1000"
                  value={form.salaryMin}
                  onChange={(e) => handleChange('salaryMin', e.target.value)}
                  placeholder="e.g., 100000"
                  className={errors.salaryMin ? 'input-error' : ''}
                />
                {errors.salaryMin && <span className="field-error">{errors.salaryMin}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="salaryMax">Max Salary (Annual USD)</label>
                <input
                  id="salaryMax"
                  type="number"
                  min="0"
                  step="1000"
                  value={form.salaryMax}
                  onChange={(e) => handleChange('salaryMax', e.target.value)}
                  placeholder="e.g., 140000"
                  className={errors.salaryMax ? 'input-error' : ''}
                />
                {errors.salaryMax && <span className="field-error">{errors.salaryMax}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="appliedDate">Applied Date</label>
                <input
                  id="appliedDate"
                  type="date"
                  value={form.appliedDate}
                  onChange={(e) => handleChange('appliedDate', e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="followUpDate">Follow-Up Date</label>
                <input
                  id="followUpDate"
                  type="date"
                  value={form.followUpDate}
                  onChange={(e) => handleChange('followUpDate', e.target.value)}
                />
              </div>

              <div className="form-field form-field-full">
                <label htmlFor="jobUrl">Job Posting URL</label>
                <input
                  id="jobUrl"
                  type="url"
                  value={form.jobUrl}
                  onChange={(e) => handleChange('jobUrl', e.target.value)}
                  placeholder="https://company.com/careers/role"
                  className={errors.jobUrl ? 'input-error' : ''}
                />
                {errors.jobUrl && <span className="field-error">{errors.jobUrl}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="contactName">Recruiter / Contact Name</label>
                <input
                  id="contactName"
                  type="text"
                  value={form.contactName}
                  onChange={(e) => handleChange('contactName', e.target.value)}
                  placeholder="e.g., Priya Nair"
                />
              </div>

              <div className="form-field">
                <label htmlFor="contactEmail">Recruiter / Contact Email</label>
                <input
                  id="contactEmail"
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => handleChange('contactEmail', e.target.value)}
                  placeholder="recruiter@company.com"
                  className={errors.contactEmail ? 'input-error' : ''}
                />
                {errors.contactEmail && (
                  <span className="field-error">{errors.contactEmail}</span>
                )}
              </div>

              <div className="form-field form-field-full">
                <label htmlFor="notes">Notes & Interview Prep</label>
                <textarea
                  id="notes"
                  rows="3"
                  value={form.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  placeholder="Key requirements, referral details, interview feedback..."
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
