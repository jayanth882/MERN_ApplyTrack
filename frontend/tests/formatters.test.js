import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  APPLICATION_STATUSES as BACKEND_STATUSES,
  PRIORITIES as BACKEND_PRIORITIES,
  WORK_MODES as BACKEND_WORK_MODES,
} from '../../backend/src/constants/applicationConstants.js';
import {
  APPLICATION_STATUSES as FRONTEND_STATUSES,
  PRIORITIES as FRONTEND_PRIORITIES,
  WORK_MODES as FRONTEND_WORK_MODES,
} from '../src/constants/applicationOptions.js';
import {
  formatSalaryRange,
  getCompanyAvatar,
  getFollowUpState,
  validateApplicationForm,
} from '../src/utils/formatters.js';

describe('Frontend formatters and form validation', () => {
  it('formatSalaryRange formats bounds cleanly', () => {
    assert.equal(formatSalaryRange(120000, 150000), '$120k – $150k');
    assert.equal(formatSalaryRange(95000, null), 'From $95k');
    assert.equal(formatSalaryRange(null, 110000), 'Up to $110k');
    assert.equal(formatSalaryRange(null, null), '—');
  });

  it('getFollowUpState classifies overdue, today, upcoming, and closed statuses', () => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const today = new Date().toISOString();

    assert.equal(getFollowUpState(yesterday, 'Applied'), 'overdue');
    assert.equal(getFollowUpState(today, 'Interviewing'), 'today');
    assert.equal(getFollowUpState(tomorrow, 'Applied'), 'upcoming');
    assert.equal(getFollowUpState(yesterday, 'Offer'), 'none');
    assert.equal(getFollowUpState(yesterday, 'Rejected'), 'none');
  });

  it('validateApplicationForm catches missing required fields and invalid salary/URL/email', () => {
    const errors = validateApplicationForm({
      company: '',
      role: 'A',
      jobUrl: 'not-a-url',
      contactEmail: 'bad-email',
      salaryMin: '150000',
      salaryMax: '100000',
    });

    assert.ok(errors.company);
    assert.ok(errors.role);
    assert.ok(errors.jobUrl);
    assert.ok(errors.contactEmail);
    assert.ok(errors.salaryMax);
  });

  it('validateApplicationForm passes on valid input', () => {
    const errors = validateApplicationForm({
      company: 'Stripe',
      role: 'Software Engineer',
      jobUrl: 'https://stripe.com/jobs',
      contactEmail: 'recruiter@stripe.com',
      salaryMin: '120000',
      salaryMax: '160000',
    });

    assert.deepEqual(errors, {});
  });

  it('getCompanyAvatar returns deterministic initial and gradient style', () => {
    const first = getCompanyAvatar('Stripe');
    const second = getCompanyAvatar('Stripe');
    assert.equal(first.initial, 'S');
    assert.deepEqual(first, second);
    assert.equal(getCompanyAvatar('').initial, '?');
  });

  it('frontend and backend enum constants stay in sync', () => {
    assert.deepEqual(FRONTEND_STATUSES, BACKEND_STATUSES);
    assert.deepEqual(FRONTEND_WORK_MODES, BACKEND_WORK_MODES);
    assert.deepEqual(FRONTEND_PRIORITIES, BACKEND_PRIORITIES);
  });
});
