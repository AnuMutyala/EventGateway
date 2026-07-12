import request from 'supertest';
import app from '../app';
import { sequelize, Employee, Event, Registration } from '../models';
import * as onemapService from '../services/onemapService';
import { v4 as uuidv4 } from 'uuid';

jest.mock('../services/onemapService');

const mockedValidateAndGetAddress = onemapService.validateAndGetAddress as jest.Mock;

let employee1: Employee;
let employee2: Employee;

beforeAll(async () => {
  await sequelize.authenticate();
  await sequelize.sync({ force: true });
});

beforeEach(async () => {
  await Registration.destroy({ where: {} });
  await Event.destroy({ where: {} });
  await Employee.destroy({ where: {} });

  employee1 = await Employee.create({
    uuid: uuidv4(),
    name: 'Alice Johnson',
    email: 'alice@test.com',
  });

  employee2 = await Employee.create({
    uuid: uuidv4(),
    name: 'Bob Smith',
    email: 'bob@test.com',
  });
});

afterAll(async () => {
  await sequelize.close();
});

describe('GET /api/admin/events', () => {
  it('should return empty events with total 0', async () => {
    const res = await request(app).get('/api/admin/events?page=1');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
    expect(res.body.events).toHaveLength(0);
  });

  it('should return paginated events', async () => {
    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

    await Event.create({
      uuid: uuidv4(),
      name: 'Test Event 1',
      dateTime: futureDate,
      address: '1 Test Street SINGAPORE 123456',
      postalCode: '123456',
      deadline,
      capacity: 100,
      handlerUuid: employee1.uuid,
    });

    const res = await request(app).get('/api/admin/events?page=1');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.events).toHaveLength(1);
    expect(res.body.events[0]).toHaveProperty('uuid');
    expect(res.body.events[0]).toHaveProperty('handler');
    expect(res.body.events[0].handler).toHaveProperty('uuid');
    expect(res.body.events[0]).toHaveProperty('registrationCount');
  });

  it('should search events by name', async () => {
    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

    await Event.create({
      uuid: uuidv4(), name: 'Tech Conference', dateTime: futureDate,
      address: '1 Test St SINGAPORE 123456', postalCode: '123456',
      deadline, capacity: 100, handlerUuid: employee1.uuid,
    });
    await Event.create({
      uuid: uuidv4(), name: 'Music Festival', dateTime: futureDate,
      address: '2 Test St SINGAPORE 654321', postalCode: '654321',
      deadline, capacity: 200, handlerUuid: employee2.uuid,
    });

    const res = await request(app).get('/api/admin/events?page=1&search=Tech');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.events[0].name).toBe('Tech Conference');
  });

  it('should filter open events only', async () => {
    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const pastDeadline = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000);
    const futureDeadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

    await Event.create({
      uuid: uuidv4(), name: 'Open Event', dateTime: futureDate,
      address: '1 Test St SINGAPORE 123456', postalCode: '123456',
      deadline: futureDeadline, capacity: 100, handlerUuid: employee1.uuid,
    });
    await Event.create({
      uuid: uuidv4(), name: 'Closed Event', dateTime: futureDate,
      address: '2 Test St SINGAPORE 654321', postalCode: '654321',
      deadline: pastDeadline, capacity: 100, handlerUuid: employee2.uuid,
    });

    const res = await request(app).get('/api/admin/events?page=1&open=true');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.events[0].name).toBe('Open Event');
  });

  it('should filter events at capacity as closed', async () => {
    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const futureDeadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

    const event = await Event.create({
      uuid: uuidv4(), name: 'Full Event', dateTime: futureDate,
      address: '1 Test St SINGAPORE 123456', postalCode: '123456',
      deadline: futureDeadline, capacity: 1, handlerUuid: employee1.uuid,
    });

    await Registration.create({
      uuid: uuidv4(), eventUuid: event.uuid,
      emailAddress: 'test@test.com', registrationNo: '00001',
    });

    const res = await request(app).get('/api/admin/events?page=1&open=true');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
  });

  it('should accept open=1 as equivalent to open=true', async () => {
    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const futureDeadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    await Event.create({
      uuid: uuidv4(), name: 'Open Event 1', dateTime: futureDate,
      address: '1 Test St SINGAPORE 123456', postalCode: '123456',
      deadline: futureDeadline, capacity: 100, handlerUuid: employee1.uuid,
    });
    const res = await request(app).get('/api/admin/events?open=1');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
  });
});

describe('POST /api/admin/events', () => {
  beforeEach(() => {
    mockedValidateAndGetAddress.mockResolvedValue('1 TEST STREET SINGAPORE 238801');
  });

  it('should create an event successfully', async () => {
    const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    const res = await request(app)
      .post('/api/admin/events')
      .send({
        name: 'New Conference',
        dateTime: futureDate.toISOString(),
        postalCode: '238801',
        deadline: deadline.toISOString(),
        capacity: 100,
        handlerUuid: employee1.uuid,
      });

    expect(res.status).toBe(200);
  });

  it('should return 421 for missing required fields', async () => {
    const res = await request(app)
      .post('/api/admin/events')
      .send({});

    expect(res.status).toBe(421);
    expect(res.body).toHaveProperty('errors');
  });

  it('should return 421 for duplicate event name', async () => {
    const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    await Event.create({
      uuid: uuidv4(), name: 'Duplicate Event', dateTime: futureDate,
      address: '1 Test St SINGAPORE 238801', postalCode: '238801',
      deadline, capacity: 100, handlerUuid: employee1.uuid,
    });

    const res = await request(app)
      .post('/api/admin/events')
      .send({
        name: 'Duplicate Event',
        dateTime: futureDate.toISOString(),
        postalCode: '238801',
        deadline: deadline.toISOString(),
        capacity: 100,
        handlerUuid: employee2.uuid,
      });

    expect(res.status).toBe(421);
    expect(res.body.errors.name).toBeDefined();
  });

  it('should return 421 when handler already has an open event', async () => {
    const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    await Event.create({
      uuid: uuidv4(), name: 'Existing Event', dateTime: futureDate,
      address: '1 Test St SINGAPORE 238801', postalCode: '238801',
      deadline, capacity: 100, handlerUuid: employee1.uuid,
    });

    const res = await request(app)
      .post('/api/admin/events')
      .send({
        name: 'New Event',
        dateTime: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
        postalCode: '238801',
        deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
        capacity: 50,
        handlerUuid: employee1.uuid,
      });

    expect(res.status).toBe(421);
    expect(res.body.errors.handlerUuid).toBeDefined();
  });

  it('should return 421 for past dateTime', async () => {
    const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() - 48 * 60 * 60 * 1000);

    const res = await request(app)
      .post('/api/admin/events')
      .send({
        name: 'Past Event',
        dateTime: pastDate.toISOString(),
        postalCode: '238801',
        deadline: deadline.toISOString(),
        capacity: 100,
        handlerUuid: employee1.uuid,
      });

    expect(res.status).toBe(421);
    expect(res.body.errors.dateTime).toBeDefined();
  });

  it('should return 421 for capacity > 99999', async () => {
    const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    const res = await request(app)
      .post('/api/admin/events')
      .send({
        name: 'Big Event',
        dateTime: futureDate.toISOString(),
        postalCode: '238801',
        deadline: deadline.toISOString(),
        capacity: 100000,
        handlerUuid: employee1.uuid,
      });

    expect(res.status).toBe(421);
    expect(res.body.errors.capacity).toBeDefined();
  });

  it('should return 421 for deadline after dateTime', async () => {
    const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    const afterEvent = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);

    const res = await request(app)
      .post('/api/admin/events')
      .send({
        name: 'Wrong Deadline Event',
        dateTime: futureDate.toISOString(),
        postalCode: '238801',
        deadline: afterEvent.toISOString(),
        capacity: 100,
        handlerUuid: employee1.uuid,
      });

    expect(res.status).toBe(421);
    expect(res.body.errors.deadline).toBeDefined();
  });

  it('should return 400 for invalid handlerUuid', async () => {
    const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    const res = await request(app)
      .post('/api/admin/events')
      .send({
        name: 'Event with bad handler',
        dateTime: futureDate.toISOString(),
        postalCode: '238801',
        deadline: deadline.toISOString(),
        capacity: 100,
        handlerUuid: uuidv4(),
      });

    expect(res.status).toBe(400);
  });

  it('should return 421 when OneMap validation fails', async () => {
    mockedValidateAndGetAddress.mockRejectedValue(
      new onemapService.ValidationError('Postal code not found')
    );

    const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    const res = await request(app)
      .post('/api/admin/events')
      .send({
        name: 'Bad Postal Event',
        dateTime: futureDate.toISOString(),
        postalCode: '000000',
        deadline: deadline.toISOString(),
        capacity: 100,
        handlerUuid: employee1.uuid,
      });

    expect(res.status).toBe(421);
    expect(res.body.errors.postalCode).toBeDefined();
  });

  it('should return 421 with generic message when OneMap throws an unexpected error', async () => {
    mockedValidateAndGetAddress.mockRejectedValueOnce(new Error('Network failure'));
    const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    const res = await request(app)
      .post('/api/admin/events')
      .send({
        name: 'Network Error Event',
        dateTime: futureDate.toISOString(),
        postalCode: '238801',
        deadline: deadline.toISOString(),
        capacity: 100,
        handlerUuid: employee1.uuid,
      });

    expect(res.status).toBe(421);
    expect(res.body.errors.postalCode[0]).toMatch(/unable to validate/i);
  });
});

describe('GET /api/admin/handlers', () => {
  it('should return list of employees', async () => {
    const res = await request(app).get('/api/admin/handlers');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
    expect(res.body[0]).toHaveProperty('uuid');
    expect(res.body[0]).toHaveProperty('name');
    expect(res.body[0]).toHaveProperty('email');
  });

  it('should return handlers sorted by name', async () => {
    const res = await request(app).get('/api/admin/handlers');
    expect(res.status).toBe(200);
    const names = res.body.map((h: any) => h.name);
    expect(names).toEqual([...names].sort());
  });
});

describe('POST /api/admin/events/:uuid/trend', () => {
  it('should return trend data for an event', async () => {
    const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

    const event = await Event.create({
      uuid: uuidv4(), name: 'Trend Event', dateTime: futureDate,
      address: '1 Test St SINGAPORE 238801', postalCode: '238801',
      deadline, capacity: 100, handlerUuid: employee1.uuid,
    });

    await Registration.create({
      uuid: uuidv4(), eventUuid: event.uuid,
      emailAddress: 'user1@test.com', registrationNo: '00001',
    });

    const res = await request(app)
      .post(`/api/admin/events/${event.uuid}/trend`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0]).toHaveProperty('date');
    expect(res.body[0]).toHaveProperty('registrationCount');
    expect(res.body[0]).toHaveProperty('newRegistrationCount');
  });

  it('should return 400 for non-existent event', async () => {
    const res = await request(app)
      .post(`/api/admin/events/${uuidv4()}/trend`);

    expect(res.status).toBe(400);
  });
});

describe('POST /api/admin/handlers', () => {
  it('should create a new handler successfully', async () => {
    const res = await request(app)
      .post('/api/admin/handlers')
      .send({ name: 'Charlie Davis', email: 'charlie@test.com' });
    expect(res.status).toBe(200);
  });

  it('should return 421 for missing name', async () => {
    const res = await request(app)
      .post('/api/admin/handlers')
      .send({ email: 'noname@test.com' });
    expect(res.status).toBe(421);
    expect(res.body.errors.name).toBeDefined();
  });

  it('should return 421 for missing email', async () => {
    const res = await request(app)
      .post('/api/admin/handlers')
      .send({ name: 'No Email' });
    expect(res.status).toBe(421);
    expect(res.body.errors.email).toBeDefined();
  });

  it('should return 421 for invalid email format', async () => {
    const res = await request(app)
      .post('/api/admin/handlers')
      .send({ name: 'Test User', email: 'not-an-email' });
    expect(res.status).toBe(421);
    expect(res.body.errors.email).toBeDefined();
  });

  it('should return 421 for duplicate email', async () => {
    // employee1 with email 'alice@test.com' already exists from beforeEach
    const res = await request(app)
      .post('/api/admin/handlers')
      .send({ name: 'Another Alice', email: 'alice@test.com' });
    expect(res.status).toBe(421);
    expect(res.body.errors.email).toBeDefined();
  });
});

describe('POST /api/admin/events/:uuid/close', () => {
  it('should close an open event', async () => {
    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    const event = await Event.create({
      uuid: uuidv4(), name: 'Event to Close', dateTime: futureDate,
      address: '1 Test St SINGAPORE 238801', postalCode: '238801',
      deadline, capacity: 10, handlerUuid: employee1.uuid,
    });

    const res = await request(app).post(`/api/admin/events/${event.uuid}/close`);
    expect(res.status).toBe(200);

    const updated = await Event.findByPk(event.uuid);
    expect(new Date(updated!.deadline).getTime()).toBeLessThan(Date.now());
  });

  it('should return 400 for non-existent event', async () => {
    const res = await request(app).post(`/api/admin/events/${uuidv4()}/close`);
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/admin/events/:uuid', () => {
  it('should delete an event with no registrations', async () => {
    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    const event = await Event.create({
      uuid: uuidv4(), name: 'Event to Delete', dateTime: futureDate,
      address: '1 Test St SINGAPORE 238801', postalCode: '238801',
      deadline, capacity: 10, handlerUuid: employee1.uuid,
    });

    const res = await request(app).delete(`/api/admin/events/${event.uuid}`);
    expect(res.status).toBe(200);
    expect(await Event.findByPk(event.uuid)).toBeNull();
  });

  it('should return 400 for non-existent event', async () => {
    const res = await request(app).delete(`/api/admin/events/${uuidv4()}`);
    expect(res.status).toBe(400);
  });

  it('should return 400 when event has registrations', async () => {
    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    const event = await Event.create({
      uuid: uuidv4(), name: 'Registered Event', dateTime: futureDate,
      address: '1 Test St SINGAPORE 238801', postalCode: '238801',
      deadline, capacity: 10, handlerUuid: employee1.uuid,
    });
    await Registration.create({
      uuid: uuidv4(), eventUuid: event.uuid,
      emailAddress: 'reg@test.com', registrationNo: '00001',
    });

    const res = await request(app).delete(`/api/admin/events/${event.uuid}`);
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/admin/events/:uuid', () => {
  let updateEvent: Event;

  beforeEach(async () => {
    const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    updateEvent = await Event.create({
      uuid: uuidv4(), name: 'Updatable Event', dateTime: futureDate,
      address: '1 Test St SINGAPORE 238801', postalCode: '238801',
      deadline, capacity: 10, handlerUuid: employee1.uuid,
    });
    mockedValidateAndGetAddress.mockClear();
    mockedValidateAndGetAddress.mockResolvedValue('1 TEST STREET SINGAPORE 238801');
  });

  it('should update event successfully with same postal code (no OneMap call)', async () => {
    const futureDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const res = await request(app)
      .put(`/api/admin/events/${updateEvent.uuid}`)
      .send({
        name: 'Updated Event Name',
        dateTime: futureDate.toISOString(),
        postalCode: '238801',
        deadline: deadline.toISOString(),
        capacity: 20,
        handlerUuid: employee1.uuid,
      });
    expect(res.status).toBe(200);
    expect(mockedValidateAndGetAddress).not.toHaveBeenCalled();
  });

  it('should update event with new postal code via OneMap', async () => {
    mockedValidateAndGetAddress.mockResolvedValueOnce('2 NEW ST SINGAPORE 654321');
    const futureDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const res = await request(app)
      .put(`/api/admin/events/${updateEvent.uuid}`)
      .send({
        name: 'Updated Event Name',
        dateTime: futureDate.toISOString(),
        postalCode: '654321',
        deadline: deadline.toISOString(),
        capacity: 20,
        handlerUuid: employee1.uuid,
      });
    expect(res.status).toBe(200);
    expect(mockedValidateAndGetAddress).toHaveBeenCalledWith('654321');
  });

  it('should return 400 for non-existent event', async () => {
    const futureDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const res = await request(app)
      .put(`/api/admin/events/${uuidv4()}`)
      .send({
        name: 'Does Not Matter', dateTime: futureDate.toISOString(),
        postalCode: '238801', deadline: deadline.toISOString(),
        capacity: 10, handlerUuid: employee1.uuid,
      });
    expect(res.status).toBe(400);
  });

  it('should return 400 when event has registrations', async () => {
    await Registration.create({
      uuid: uuidv4(), eventUuid: updateEvent.uuid,
      emailAddress: 'r@test.com', registrationNo: '00001',
    });
    const futureDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const res = await request(app)
      .put(`/api/admin/events/${updateEvent.uuid}`)
      .send({
        name: 'Updated', dateTime: futureDate.toISOString(),
        postalCode: '238801', deadline: deadline.toISOString(),
        capacity: 10, handlerUuid: employee1.uuid,
      });
    expect(res.status).toBe(400);
  });

  it('should return 421 for invalid input fields', async () => {
    const res = await request(app)
      .put(`/api/admin/events/${updateEvent.uuid}`)
      .send({
        name: '',
        dateTime: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        postalCode: '238801',
        deadline: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        capacity: 10,
        handlerUuid: employee1.uuid,
      });
    expect(res.status).toBe(421);
    expect(res.body.errors).toBeDefined();
  });

  it('should return 400 for invalid handlerUuid', async () => {
    const futureDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const res = await request(app)
      .put(`/api/admin/events/${updateEvent.uuid}`)
      .send({
        name: 'Updated', dateTime: futureDate.toISOString(),
        postalCode: '238801', deadline: deadline.toISOString(),
        capacity: 10, handlerUuid: uuidv4(),
      });
    expect(res.status).toBe(400);
  });

  it('should return 421 when name conflicts with another event', async () => {
    const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    await Event.create({
      uuid: uuidv4(), name: 'Conflicting Event Name', dateTime: futureDate,
      address: '2 Test St SINGAPORE 654321', postalCode: '654321',
      deadline, capacity: 10, handlerUuid: employee2.uuid,
    });

    const res = await request(app)
      .put(`/api/admin/events/${updateEvent.uuid}`)
      .send({
        name: 'Conflicting Event Name',
        dateTime: futureDate.toISOString(),
        postalCode: '238801',
        deadline: deadline.toISOString(),
        capacity: 10,
        handlerUuid: employee1.uuid,
      });
    expect(res.status).toBe(421);
    expect(res.body.errors.name).toBeDefined();
  });

  it('should return 421 when handler already has another open event', async () => {
    const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    await Event.create({
      uuid: uuidv4(), name: 'employee2 Open Event', dateTime: futureDate,
      address: '2 Test St SINGAPORE 654321', postalCode: '654321',
      deadline, capacity: 10, handlerUuid: employee2.uuid,
    });

    const res = await request(app)
      .put(`/api/admin/events/${updateEvent.uuid}`)
      .send({
        name: 'Updatable Event',
        dateTime: futureDate.toISOString(),
        postalCode: '238801',
        deadline: deadline.toISOString(),
        capacity: 10,
        handlerUuid: employee2.uuid,
      });
    expect(res.status).toBe(421);
    expect(res.body.errors.handlerUuid).toBeDefined();
  });

  it('should return 421 when OneMap fails with OnemapValidationError for new postal code', async () => {
    mockedValidateAndGetAddress.mockRejectedValueOnce(
      new onemapService.ValidationError('Postal code not found')
    );
    const futureDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const res = await request(app)
      .put(`/api/admin/events/${updateEvent.uuid}`)
      .send({
        name: 'Updated Event Name',
        dateTime: futureDate.toISOString(),
        postalCode: '999999',
        deadline: deadline.toISOString(),
        capacity: 10,
        handlerUuid: employee1.uuid,
      });
    expect(res.status).toBe(421);
    expect(res.body.errors.postalCode).toBeDefined();
  });

  it('should return 421 with generic message when OneMap throws unexpected error for new postal code', async () => {
    mockedValidateAndGetAddress.mockRejectedValueOnce(new Error('Network failure'));
    const futureDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    const deadline = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const res = await request(app)
      .put(`/api/admin/events/${updateEvent.uuid}`)
      .send({
        name: 'Updated Event Name',
        dateTime: futureDate.toISOString(),
        postalCode: '999999',
        deadline: deadline.toISOString(),
        capacity: 10,
        handlerUuid: employee1.uuid,
      });
    expect(res.status).toBe(421);
    expect(res.body.errors.postalCode[0]).toMatch(/unable to validate/i);
  });
});
