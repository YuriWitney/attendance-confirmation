import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from './server';
import { Attendance } from './models/Attendance';

let mongoServer: MongoMemoryServer;

describe('Attendance Server (MongoDB)', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await Attendance.deleteMany({});
  });

  it('should be able to confirm attendance', async () => {
    const response = await request(app)
      .get('/confirm')
      .query({ name: 'John Doe', confirmed: 'true' });

    expect(response.status).toBe(200);
    expect(response.body.message).toContain('John Doe');
    expect(response.body.status).toBe(true);

    const attendance = await Attendance.findOne({ name: 'John Doe' });
    expect(attendance?.confirmed).toBe(true);
  });

  it('should be able to list attendance', async () => {
    await Attendance.create({ name: 'Jane Doe', confirmed: false });

    const response = await request(app).get('/list');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].name).toBe('Jane Doe');
    expect(response.body[0].confirmed).toBe(false);
  });

  it('should update existing attendance', async () => {
    await Attendance.create({ name: 'John Doe', confirmed: true });

    await request(app)
      .get('/confirm')
      .query({ name: 'John Doe', confirmed: 'false' });

    const attendance = await Attendance.findOne({ name: 'John Doe' });
    expect(attendance?.confirmed).toBe(false);
  });

  it('should return 400 if parameters are missing', async () => {
    const response = await request(app).get('/confirm').query({ name: 'John Doe' });
    expect(response.status).toBe(400);
  });
});
