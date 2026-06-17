/* eslint-disable @typescript-eslint/no-base-to-string */
/* eslint-disable @typescript-eslint/restrict-template-expressions */
import express from 'express'
import cors from 'cors'
import fs from 'fs'
import path from 'path'

export const app = express()
const port = 3333
const dbPath = path.resolve(__dirname, 'db.json')

app.use(cors())
app.use(express.json())

interface Attendance {
  name: string
  confirmed: boolean
}

export const readDb = (): Attendance[] => {
  try {
    const data = fs.readFileSync(dbPath, 'utf-8')
    return JSON.parse(data)
  } catch (error) {
    return []
  }
}

export const writeDb = (data: Attendance[]): void => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2))
}

app.get('/confirm', (req, res) => {
  const { name, confirmed } = req.query

  if (name === undefined || confirmed === undefined) {
    return res.status(400).json({ error: 'Name and confirmed status are required' })
  }

  const isConfirmed = confirmed === 'true'
  const attendanceList = readDb()

  const existingIndex = attendanceList.findIndex(item => item.name === name)

  if (existingIndex !== -1) {
    attendanceList[existingIndex].confirmed = isConfirmed
  } else {
    attendanceList.push({ name: name as string, confirmed: isConfirmed })
  }

  writeDb(attendanceList)

  return res.json({ message: `Attendance updated for ${name}`, status: isConfirmed })
})

app.get('/list', (req, res) => {
  const attendanceList = readDb()
  return res.json(attendanceList)
})

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`)
  })
}
