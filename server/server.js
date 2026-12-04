const path = require('path')
const dotenv = require('dotenv')
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')

const { connectDB } = require('./config/db')
const applicationRoutes = require('./routes/applicationRoutes')
const authRoutes = require('./routes/authRoutes')
const earningRoutes = require('./routes/earningRoutes')
const healthRoutes = require('./routes/healthRoutes')
const jobRoutes = require('./routes/jobRoutes')
const recommendationRoutes = require('./routes/recommendationRoutes')
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler')

dotenv.config({ path: path.join(__dirname, '.env') })

const app = express()

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (curl, health probes, mobile clients) or matching Vite origin
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS`))
    },
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/earnings', earningRoutes)
app.use('/api/recommendations', recommendationRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

const PORT = Number(process.env.PORT) || 5000

async function startServer() {
  await connectDB()

  return new Promise((resolve, reject) => {
    const server = app.listen(PORT, () => {
      console.log(
        `[Server] StuWork API running on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`
      )
      resolve(server)
    })

    server.on('error', (error) => {
      console.error(`[Server] Failed to start listener on port ${PORT}: ${error.message}`)
      reject(error)
    })

    const shutdown = async (signal) => {
      console.log(`[Server] ${signal} received, shutting down gracefully...`)
      server.close(async () => {
        if (mongoose.connection.readyState !== 0) {
          await mongoose.connection.close()
        }
        process.exit(0)
      })
    }

    process.on('SIGINT', () => shutdown('SIGINT'))
    process.on('SIGTERM', () => shutdown('SIGTERM'))
  })
}

if (require.main === module) {
  startServer().catch(() => process.exit(1))
}

module.exports = { app, startServer }
