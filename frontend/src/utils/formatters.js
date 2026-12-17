export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function formatSalaryRange(min, max) {
  const hasMin = typeof min === 'number' && !Number.isNaN(min);
  const hasMax = typeof max === 'number' && !Number.isNaN(max);
  if (!hasMin && !hasMax) return '—';

  const fmt = (num) => {
    if (num >= 1000) {
      return `$${Math.round(num / 1000)}k`;
    }
    return `$${num.toLocaleString()}`;
  };

  if (hasMin && hasMax) {
    return `${fmt(min)} – ${fmt(max)}`;
  }
  if (hasMin) return `From ${fmt(min)}`;
  return `Up to ${fmt(max)}`;
}

export function getFollowUpState(followUpDate, status) {
  if (!followUpDate || status === 'Offer' || status === 'Rejected') {
    return 'none';
  }
  const target = new Date(followUpDate);
  if (Number.isNaN(target.getTime())) return 'none';

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  if (target < todayStart) return 'overdue';
  if (target <= todayEnd) return 'today';
  return 'upcoming';
}

export function validateApplicationForm(form) {
  const errors = {};
  const company = (form.company || '').trim();
  const role = (form.role || '').trim();
  const jobUrl = (form.jobUrl || '').trim();
  const contactEmail = (form.contactEmail || '').trim();

  if (!company) {
    errors.company = 'Company name is required';
  } else if (company.length < 2) {
    errors.company = 'Company name must be at least 2 characters';
  }

  if (!role) {
    errors.role = 'Job role is required';
  } else if (role.length < 2) {
    errors.role = 'Job role must be at least 2 characters';
  }

  if (jobUrl) {
    try {
      const parsed = new URL(jobUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.jobUrl = 'URL must start with http:// or https://';
      }
    } catch {
      errors.jobUrl = 'Enter a valid URL (e.g. https://company.com/jobs)';
    }
  }

  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    errors.contactEmail = 'Enter a valid email address';
  }

  const minVal = form.salaryMin === '' ? null : Number(form.salaryMin);
  const maxVal = form.salaryMax === '' ? null : Number(form.salaryMax);

  if (minVal !== null && (!Number.isFinite(minVal) || minVal < 0)) {
    errors.salaryMin = 'Minimum salary must be 0 or greater';
  }
  if (maxVal !== null && (!Number.isFinite(maxVal) || maxVal < 0)) {
    errors.salaryMax = 'Maximum salary must be 0 or greater';
  }
  if (
    minVal !== null &&
    maxVal !== null &&
    Number.isFinite(minVal) &&
    Number.isFinite(maxVal) &&
    maxVal < minVal
  ) {
    errors.salaryMax = 'Maximum salary must be at least minimum salary';
  }

  return errors;
}

const AVATAR_PALETTES = [
  { bg: 'linear-gradient(135deg, #6366f1, #4f46e5)', text: '#ffffff' },
  { bg: 'linear-gradient(135deg, #0ea5e9, #0284c7)', text: '#ffffff' },
  { bg: 'linear-gradient(135deg, #10b981, #059669)', text: '#ffffff' },
  { bg: 'linear-gradient(135deg, #f59e0b, #d97706)', text: '#ffffff' },
  { bg: 'linear-gradient(135deg, #ec4899, #db2777)', text: '#ffffff' },
  { bg: 'linear-gradient(135deg, #8b5cf6, #7c3aed)', text: '#ffffff' },
];

export function getCompanyAvatar(company = '') {
  const clean = company.trim();
  const initial = clean ? clean[0].toUpperCase() : '?';
  let hash = 0;
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 31 + clean.charCodeAt(i)) % AVATAR_PALETTES.length;
  }
  return {
    initial,
    style: {
      background: AVATAR_PALETTES[hash].bg,
      color: AVATAR_PALETTES[hash].text,
    },
  };
}

