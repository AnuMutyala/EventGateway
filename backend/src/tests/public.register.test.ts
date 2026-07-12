import request from 'supertest';
import { v4 as uuidv4 } from 'uuid';
import app from '../app';
import { Employee, Event, Registration, sequelize } from '../models';
import * as registrationRepo from '../repositories/registrationRepository';

let employee: Employee;
let openEvent: Event;
let closedEvent: Event;
let fullEvent: Event;
let pastEvent: Event;

beforeAll(async () => {
  await sequelize.authenticate();
  await sequelize.sync({ force: true });
});

beforeEach(async () => {
  await Registration.destroy({ where: {} });
  await Event.destroy({ where: {} });
  await Employee.destroy({ where: {} });

  employee = await Employee.create({
    uuid: uuidv4(), name: 'Alice', email: 'alice@test.com',
  });

  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const pastDate = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000);
  const futureDeadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  const pastDeadline = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000);

  openEvent = await Event.create({
    uuid: uuidv4(), name: 'Open Event', dateTime: futureDate,
    address: '1 Test St SINGAPORE 238801', postalCode: '238801',
    deadline: futureDeadline, capacity: 100, handlerUuid: employee.uuid,
  });

  closedEvent = await Event.create({
    uuid: uuidv4(), name: 'Closed Event', dateTime: futureDate,
    address: '2 Test St SINGAPORE 238801', postalCode: '238801',
    deadline: pastDeadline, capacity: 100, handlerUuid: employee.uuid,
  });

  fullEvent = await Event.create({
    uuid: uuidv4(), name: 'Full Event', dateTime: futureDate,
    address: '3 Test St SINGAPORE 238801', postalCode: '238801',
    deadline: futureDeadline, capacity: 1, handlerUuid: employee.uuid,
  });

  await Registration.create({
    uuid: uuidv4(), eventUuid: fullEvent.uuid,
    emailAddress: 'full@test.com', registrationNo: '00001',
  });

  // pastDate as dateTime but futureDeadline — so only the dateTime check triggers
  pastEvent = await Event.create({
    uuid: uuidv4(), name: 'Past Event', dateTime: pastDate,
    address: '4 Test St SINGAPORE 238801', postalCode: '238801',
    deadline: futureDeadline, capacity: 100, handlerUuid: employee.uuid,
  });
});

afterAll(async () => {
  await sequelize.close();
});

describe('GET /api/public/events', () => {
  it('should return only open events', async () => {
    const res = await request(app).get('/api/public/events');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);

    const names = res.body.map((e: any) => e.name);
    expect(names).toContain('Open Event');
    expect(names).not.toContain('Closed Event');
    expect(names).not.toContain('Full Event');
  });

  it('should return events with required fields', async () => {
    const res = await request(app).get('/api/public/events');
    expect(res.status).toBe(200);
    if (res.body.length > 0) {
      expect(res.body[0]).toHaveProperty('uuid');
      expect(res.body[0]).toHaveProperty('name');
      expect(res.body[0]).toHaveProperty('dateTime');
      expect(res.body[0]).toHaveProperty('address');
      expect(res.body[0]).toHaveProperty('deadline');
    }
  });
});

describe('POST /api/public/register', () => {
  it('should register successfully and return 5-digit registration number', async () => {
    const res = await request(app)
      .post('/api/public/register')
      .send({ eventUuid: openEvent.uuid, emailAddress: 'user@example.com' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('registrationNo');
    expect(res.body.registrationNo).toMatch(/^\d{5}$/);
    expect(res.body.registrationNo).toBe('00001');
  });

  it('should increment registration number', async () => {
    await request(app)
      .post('/api/public/register')
      .send({ eventUuid: openEvent.uuid, emailAddress: 'user1@example.com' });

    const res = await request(app)
      .post('/api/public/register')
      .send({ eventUuid: openEvent.uuid, emailAddress: 'user2@example.com' });

    expect(res.status).toBe(200);
    expect(res.body.registrationNo).toBe('00002');
  });

  it('should return 421 for missing email', async () => {
    const res = await request(app)
      .post('/api/public/register')
      .send({ eventUuid: openEvent.uuid });

    expect(res.status).toBe(421);
    expect(res.body.errors.emailAddress).toBeDefined();
  });

  it('should return 421 for invalid email format', async () => {
    const res = await request(app)
      .post('/api/public/register')
      .send({ eventUuid: openEvent.uuid, emailAddress: 'not-an-email' });

    expect(res.status).toBe(421);
    expect(res.body.errors.emailAddress).toBeDefined();
  });

  it('should return 421 for duplicate email (case-insensitive)', async () => {
    await request(app)
      .post('/api/public/register')
      .send({ eventUuid: openEvent.uuid, emailAddress: 'User@Example.com' });

    const res = await request(app)
      .post('/api/public/register')
      .send({ eventUuid: openEvent.uuid, emailAddress: 'user@example.com' });

    expect(res.status).toBe(421);
    expect(res.body.errors.emailAddress).toBeDefined();
  });

  it('should return 400 for closed event (past deadline)', async () => {
    const res = await request(app)
      .post('/api/public/register')
      .send({ eventUuid: closedEvent.uuid, emailAddress: 'user@example.com' });

    expect(res.status).toBe(400);
  });

  it('should return 400 for full event', async () => {
    const res = await request(app)
      .post('/api/public/register')
      .send({ eventUuid: fullEvent.uuid, emailAddress: 'newuser@example.com' });

    expect(res.status).toBe(400);
  });

  it('should return 400 for non-existent event', async () => {
    const res = await request(app)
      .post('/api/public/register')
      .send({ eventUuid: uuidv4(), emailAddress: 'user@example.com' });

    expect(res.status).toBe(400);
  });

  it('should return 400 when event has already taken place (event still open check)', async () => {
    const res = await request(app)
      .post('/api/public/register')
      .send({ eventUuid: pastEvent.uuid, emailAddress: 'user@example.com' });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/event has already taken place/i);
  });

  it('should use a transaction to assign sequential registration numbers with no gaps', async () => {
    const emails = ['t1@example.com', 't2@example.com', 't3@example.com'];
    const results: string[] = [];
    for (const email of emails) {
      const res = await request(app)
        .post('/api/public/register')
        .send({ eventUuid: openEvent.uuid, emailAddress: email });
      expect(res.status).toBe(200);
      results.push(res.body.registrationNo);
    }
    expect(results).toEqual(['00001', '00002', '00003']);
  });

  it('should return 421 for missing eventUuid', async () => {
    const res = await request(app)
      .post('/api/public/register')
      .send({ emailAddress: 'user@example.com' });

    expect(res.status).toBe(421);
    expect(res.body.errors.eventUuid).toBeDefined();
  });

  it('should return 421 when a duplicate registration race condition occurs', async () => {
    const uniqueError = new Error('Duplicate entry') as any;
    uniqueError.name = 'SequelizeUniqueConstraintError';
    jest.spyOn(registrationRepo, 'createRegistrationWithNextNo').mockRejectedValueOnce(uniqueError);

    const res = await request(app)
      .post('/api/public/register')
      .send({ eventUuid: openEvent.uuid, emailAddress: 'race@example.com' });

    expect(res.status).toBe(421);
    expect(res.body.errors.emailAddress).toBeDefined();
    jest.restoreAllMocks();
  });

  it('should propagate unexpected errors from the registration transaction', async () => {
    const unexpectedError = new Error('DB connection lost') as any;
    unexpectedError.name = 'SequelizeConnectionError';
    jest.spyOn(registrationRepo, 'createRegistrationWithNextNo').mockRejectedValueOnce(unexpectedError);

    const res = await request(app)
      .post('/api/public/register')
      .send({ eventUuid: openEvent.uuid, emailAddress: 'err@example.com' });

    expect(res.status).toBe(500);
    jest.restoreAllMocks();
  });
});
