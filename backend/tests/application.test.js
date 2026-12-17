import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Application } from '../src/models/Application.js';
import { validateApplicationPayload } from '../src/utils/validation.js';

let mongoServer;
let app;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Application.deleteMany({});
});

describe('ApplyTrack API Integration Tests', () => {
  it('GET /api/health returns database connected status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.database, 'connected');
  });

  it('POST /api/applications creates an application with initial statusHistory', async () => {
    const payload = {
      company: 'Acme Corp',
      role: 'MERN Stack Developer',
      status: 'Applied',
      workMode: 'Remote',
      priority: 'High',
      jobUrl: 'https://acme.example.com/jobs/mern',
      salaryMin: 90000,
      salaryMax: 120000,
      contactEmail: 'HR@ACME.COM',
    };

    const res = await request(app).post('/api/applications').send(payload);
    assert.equal(res.status, 201);
    assert.equal(res.body.data.company, 'Acme Corp');
    assert.equal(res.body.data.contactEmail, 'hr@acme.com');
    assert.equal(res.body.data.statusHistory.length, 1);
    assert.equal(res.body.data.statusHistory[0].status, 'Applied');
  });

  it('POST /api/applications rejects invalid payloads with 400 and field details', async () => {
    const res = await request(app).post('/api/applications').send({
      company: 'A',
      role: '',
      jobUrl: 'ftp://invalid-url',
      salaryMin: 120000,
      salaryMax: 90000,
      contactEmail: 'not-an-email',
    });

    assert.equal(res.status, 400);
    assert.ok(res.body.details.company);
    assert.ok(res.body.details.role);
    assert.ok(res.body.details.jobUrl);
    assert.ok(res.body.details.salaryMax);
    assert.ok(res.body.details.contactEmail);
  });

  it('GET /api/applications filters by search, status, workMode, and followUpDue', async () => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await Application.create([
      {
        company: 'Beta (Tech)',
        role: 'React Engineer',
        status: 'Interviewing',
        workMode: 'Remote',
        followUpDate: yesterday,
      },
      {
        company: 'Gamma Labs',
        role: 'Backend Engineer',
        status: 'Applied',
        workMode: 'Hybrid',
        followUpDate: nextWeek,
      },
    ]);

    const searchRes = await request(app).get('/api/applications?search=Beta%20(Tech)');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.length, 1);
    assert.equal(searchRes.body.data[0].company, 'Beta (Tech)');

    const dueRes = await request(app).get('/api/applications?followUpDue=true');
    assert.equal(dueRes.status, 200);
    assert.equal(dueRes.body.data.length, 1);
    assert.equal(dueRes.body.data[0].company, 'Beta (Tech)');

    const modeRes = await request(app).get('/api/applications?workMode=Hybrid');
    assert.equal(modeRes.status, 200);
    assert.equal(modeRes.body.data.length, 1);
    assert.equal(modeRes.body.data[0].company, 'Gamma Labs');
  });

  it('GET /api/applications/stats returns aggregated pipeline metrics', async () => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

    await Application.create([
      { company: 'Co 1', role: 'Dev 1', status: 'Applied', workMode: 'Remote', followUpDate: yesterday },
      { company: 'Co 2', role: 'Dev 2', status: 'Interviewing', workMode: 'Remote' },
      { company: 'Co 3', role: 'Dev 3', status: 'Offer', workMode: 'Hybrid' },
      { company: 'Co 4', role: 'Dev 4', status: 'Wishlist', workMode: 'Onsite', followUpDate: yesterday },
    ]);

    const res = await request(app).get('/api/applications/stats');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.total, 4);
    assert.equal(res.body.data.activePipeline, 2);
    assert.equal(res.body.data.dueFollowUps, 2);
    assert.equal(res.body.data.byStatus.Offer, 1);
    assert.equal(res.body.data.byWorkMode.Remote, 2);
    // 2 out of 3 non-Wishlist apps reached Interviewing or Offer -> 66.7%
    assert.equal(res.body.data.interviewRate, 66.7);
  });

  it('PUT and PATCH update records, validate partial salary ranges, and track statusHistory', async () => {
    const created = await Application.create({
      company: 'Delta Systems',
      role: 'Node.js Developer',
      status: 'Applied',
      salaryMin: 100000,
      salaryMax: 130000,
      statusHistory: [{ status: 'Applied', note: 'Initial' }],
    });

    const invalidSalaryRes = await request(app)
      .put(`/api/applications/${created._id}`)
      .send({ salaryMax: 80000 });
    assert.equal(invalidSalaryRes.status, 400);
    assert.ok(invalidSalaryRes.body.details.salaryMax);

    const patchRes = await request(app)
      .patch(`/api/applications/${created._id}/status`)
      .send({ status: 'Interviewing', note: 'Passed HR screen' });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.status, 'Interviewing');
    assert.equal(patchRes.body.data.statusHistory.length, 2);
    assert.equal(patchRes.body.data.statusHistory[1].note, 'Passed HR screen');
  });

  it('DELETE /api/applications/:id removes the application and invalid IDs return 400', async () => {
    const created = await Application.create({
      company: 'Omega Corp',
      role: 'Software Engineer',
    });

    const badIdRes = await request(app).get('/api/applications/not-a-valid-id');
    assert.equal(badIdRes.status, 400);

    const delRes = await request(app).delete(`/api/applications/${created._id}`);
    assert.equal(delRes.status, 200);

    const getRes = await request(app).get(`/api/applications/${created._id}`);
    assert.equal(getRes.status, 404);
  });

  it('rejects malformed JSON and null/array request bodies with 400', async () => {
    const malformedRes = await request(app)
      .post('/api/applications')
      .set('Content-Type', 'application/json')
      .send('{"company": "Broken');
    assert.equal(malformedRes.status, 400);
    assert.equal(malformedRes.body.error, 'Malformed JSON request body');

    const nullRes = await request(app)
      .post('/api/applications')
      .set('Content-Type', 'application/json')
      .send('null');
    assert.equal(nullRes.status, 400);
    assert.equal(nullRes.body.error, 'Malformed JSON request body');

    const emptyRes = await request(app).post('/api/applications');
    assert.equal(emptyRes.status, 400);
    assert.equal(emptyRes.body.error, 'Validation failed. Please check the highlighted fields.');

    assert.throws(
      () => validateApplicationPayload(null),
      { message: 'Request body must be a valid JSON object.' }
    );

    const arrayRes = await request(app)
      .post('/api/applications')
      .send([{ company: 'Array Inc', role: 'Dev' }]);
    assert.equal(arrayRes.status, 400);
    assert.equal(arrayRes.body.error, 'Request body must be a valid JSON object.');
  });

  it('PUT partial update preserves existing fields and appends statusHistory on stage change', async () => {
    const created = await Application.create({
      company: 'Horizon AI',
      role: 'Full Stack Engineer',
      status: 'Applied',
      notes: 'Initial note',
      statusHistory: [{ status: 'Applied', note: 'Initial' }],
    });

    const res = await request(app)
      .put(`/api/applications/${created._id}`)
      .send({ status: 'Offer' });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.company, 'Horizon AI');
    assert.equal(res.body.data.notes, 'Initial note');
    assert.equal(res.body.data.status, 'Offer');
    assert.equal(res.body.data.statusHistory.length, 2);
  });
});
