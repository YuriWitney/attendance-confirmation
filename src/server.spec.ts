import request from 'supertest'
import { app, writeDb } from './server'
import fs from 'fs'
import path from 'path'

const dbPath = path.resolve(__dirname, 'db.json')

describe('Attendance Server', () => {
  beforeEach(() => {
    // Reset the database before each test
    writeDb([])
  })

  afterAll(() => {
    // Clean up
    if (fs.existsSync(dbPath)) {
      fs.unlinkSync(dbPath)
    }
  })

  it('should be able to confirm attendance', async () => {
    const response = await request(app)
      .get('/confirm')
      .query({ name: 'John Doe', confirmed: 'true' })

    expect(response.status).toBe(200)
    expect(response.body.message).toContain('John Doe')
    expect(response.body.status).toBe(true)
  })

  it('should be able to list attendance', async () => {
    await request(app)
      .get('/confirm')
      .query({ name: 'Jane Doe', confirmed: 'false' })

    const response = await request(app).get('/list')

    expect(response.status).toBe(200)
    expect(response.body).toHaveLength(1)
    expect(response.body[0]).toEqual({
      name: 'Jane Doe',
      confirmed: false
    })
  })

  it('should update existing attendance', async () => {
    await request(app)
      .get('/confirm')
      .query({ name: 'John Doe', confirmed: 'true' })

    await request(app)
      .get('/confirm')
      .query({ name: 'John Doe', confirmed: 'false' })

    const response = await request(app).get('/list')

    expect(response.body).toHaveLength(1)
    expect(response.body[0].confirmed).toBe(false)
  })

  it('should return 400 if parameters are missing', async () => {
    const response = await request(app).get('/confirm').query({ name: 'John Doe' })
    expect(response.status).toBe(400)
  })
})
