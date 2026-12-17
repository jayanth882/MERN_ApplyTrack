export const APPLICATION_STATUSES = [
  'Wishlist',
  'Applied',
  'Interviewing',
  'Offer',
  'Rejected',
];

export const WORK_MODES = ['Remote', 'Hybrid', 'Onsite'];

export const PRIORITIES = ['Low', 'Medium', 'High'];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest Applied' },
  { value: 'oldest', label: 'Oldest Applied' },
  { value: 'updated', label: 'Recently Updated' },
  { value: 'followUp', label: 'Follow-up Date' },
  { value: 'company', label: 'Company (A–Z)' },
];

export const STATUS_META = {
  Wishlist: {
    color: '#475569',
    bg: '#f1f5f9',
    border: '#cbd5e1',
    accent: '#64748b',
  },
  Applied: {
    color: '#1d4ed8',
    bg: '#eff6ff',
    border: '#bfdbfe',
    accent: '#3b82f6',
  },
  Interviewing: {
    color: '#7c3aed',
    bg: '#f5f3ff',
    border: '#ddd6fe',
    accent: '#8b5cf6',
  },
  Offer: {
    color: '#047857',
    bg: '#ecfdf5',
    border: '#a7f3d0',
    accent: '#10b981',
  },
  Rejected: {
    color: '#b91c1c',
    bg: '#fef2f2',
    border: '#fecaca',
    accent: '#ef4444',
  },
};

export const PRIORITY_META = {
  High: { color: '#b91c1c', bg: '#fef2f2' },
  Medium: { color: '#b45309', bg: '#fffbeb' },
  Low: { color: '#475569', bg: '#f1f5f9' },
};
