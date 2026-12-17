import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { Application } from '../src/models/Application.js';

dotenv.config();

const now = Date.now();
const dayMs = 24 * 60 * 60 * 1000;

const sampleApplications = [
  {
    company: 'Stripe',
    role: 'Full Stack Software Engineer',
    status: 'Interviewing',
    workMode: 'Hybrid',
    priority: 'High',
    location: 'Bengaluru / Hybrid',
    jobUrl: 'https://stripe.com/jobs',
    salaryMin: 140000,
    salaryMax: 175000,
    appliedDate: new Date(now - 9 * dayMs),
    followUpDate: new Date(now - 1 * dayMs),
    contactName: 'Priya Nair',
    contactEmail: 'priya.nair@example.com',
    notes: 'Completed technical phone screen; system design round scheduled next.',
    statusHistory: [
      { status: 'Applied', changedAt: new Date(now - 9 * dayMs), note: 'Application submitted via careers portal' },
      { status: 'Interviewing', changedAt: new Date(now - 4 * dayMs), note: 'Recruiter confirmed technical round' },
    ],
  },
  {
    company: 'Linear',
    role: 'Product Engineer (React / Node)',
    status: 'Applied',
    workMode: 'Remote',
    priority: 'High',
    location: 'Remote (Global)',
    jobUrl: 'https://linear.app/careers',
    salaryMin: 130000,
    salaryMax: 165000,
    appliedDate: new Date(now - 5 * dayMs),
    followUpDate: new Date(now + 2 * dayMs),
    contactName: '',
    contactEmail: '',
    notes: 'Included portfolio link and custom cover note on keyboard-first UI architecture.',
    statusHistory: [
      { status: 'Applied', changedAt: new Date(now - 5 * dayMs), note: 'Application created' },
    ],
  },
  {
    company: 'Vercel',
    role: 'Developer Experience Engineer',
    status: 'Offer',
    workMode: 'Remote',
    priority: 'High',
    location: 'Remote',
    jobUrl: 'https://vercel.com/careers',
    salaryMin: 150000,
    salaryMax: 180000,
    appliedDate: new Date(now - 21 * dayMs),
    followUpDate: null,
    contactName: 'Alex Rivera',
    contactEmail: 'alex.rivera@example.com',
    notes: 'Verbal offer received; reviewing equity and onboarding timeline.',
    statusHistory: [
      { status: 'Applied', changedAt: new Date(now - 21 * dayMs), note: 'Application created' },
      { status: 'Interviewing', changedAt: new Date(now - 14 * dayMs), note: 'Completed take-home + panel' },
      { status: 'Offer', changedAt: new Date(now - 2 * dayMs), note: 'Offer extended after final chat' },
    ],
  },
  {
    company: 'Atlassian',
    role: 'Backend Engineer (Node.js & MongoDB)',
    status: 'Wishlist',
    workMode: 'Hybrid',
    priority: 'Medium',
    location: 'Hyderabad, India',
    jobUrl: 'https://www.atlassian.com/company/careers',
    salaryMin: 95000,
    salaryMax: 125000,
    appliedDate: new Date(now - 2 * dayMs),
    followUpDate: new Date(now),
    contactName: '',
    contactEmail: '',
    notes: 'Tailor resume to highlight MongoDB aggregation and Express middleware design.',
    statusHistory: [
      { status: 'Wishlist', changedAt: new Date(now - 2 * dayMs), note: 'Saved to apply this week' },
    ],
  },
  {
    company: 'Cloudflare',
    role: 'Systems UI Engineer',
    status: 'Rejected',
    workMode: 'Onsite',
    priority: 'Low',
    location: 'Austin, TX',
    jobUrl: 'https://www.cloudflare.com/careers',
    salaryMin: 125000,
    salaryMax: 150000,
    appliedDate: new Date(now - 18 * dayMs),
    followUpDate: null,
    contactName: '',
    contactEmail: '',
    notes: 'Position filled internally before final onsite.',
    statusHistory: [
      { status: 'Applied', changedAt: new Date(now - 18 * dayMs), note: 'Application created' },
      { status: 'Rejected', changedAt: new Date(now - 7 * dayMs), note: 'Received closing email from recruiting' },
    ],
  },
  {
    company: 'Postman',
    role: 'API Platform Engineer',
    status: 'Applied',
    workMode: 'Hybrid',
    priority: 'Medium',
    location: 'Bengaluru, India',
    jobUrl: 'https://www.postman.com/company/careers',
    salaryMin: 110000,
    salaryMax: 135000,
    appliedDate: new Date(now - 3 * dayMs),
    followUpDate: new Date(now - 1 * dayMs),
    contactName: 'Rohan Mehta',
    contactEmail: 'rohan.mehta@example.com',
    notes: 'Referral submitted by former teammate.',
    statusHistory: [
      { status: 'Applied', changedAt: new Date(now - 3 * dayMs), note: 'Applied via employee referral' },
    ],
  },
];

async function seed() {
  try {
    await connectDB();
    await Application.deleteMany({});
    const inserted = await Application.insertMany(sampleApplications);
    console.log(`Seeded ${inserted.length} job applications successfully.`);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
