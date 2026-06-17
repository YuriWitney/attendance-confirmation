import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import { Attendance } from './models/Attendance'

export const app = express()
const port = process.env.PORT ?? 3333
const mongoUri = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/attendance'

app.use(cors())
app.use(express.json())

// Database connection
if (process.env.NODE_ENV !== 'test') {
  mongoose.connect(mongoUri)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('Could not connect to MongoDB', err))
}

app.get('/confirm', async (req, res) => {
  const { name, confirmed } = req.query

  if (!name || confirmed === undefined) {
    return res.status(400).json({ error: 'Name and confirmed status are required' })
  }

  const isConfirmed = confirmed === 'true'
  const nameStr = name as string

  try {
    const attendance = await Attendance.findOneAndUpdate(
      { name: nameStr },
      { confirmed: isConfirmed },
      { upsert: true, new: true }
    )

    return res.json({ message: `Attendance updated for ${name}`, status: attendance.confirmed })
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' })
  }
})

app.get('/list', async (req, res) => {
  try {
    const attendanceList = await Attendance.find()
    return res.json(attendanceList)
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' })
  }
})

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`)
  })
}
