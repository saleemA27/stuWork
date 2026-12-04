const mongoose = require('mongoose')

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
}

function hasPlaceholderCredentials(uri) {
  return (
    uri.includes('<db_username>') ||
    uri.includes('<db_password>') ||
    uri.includes('<username>') ||
    uri.includes('<password>')
  )
}

/**
 * Safely URL-encodes username and password in mongodb:// or mongodb+srv:// URIs
 * when raw special characters are present in .env.
 */
function normalizeMongoUri(uri) {
  const match = uri.match(/^(mongodb(?:\+srv)?:\/\/)([^@/]+):([^@]+)@(.+)$/)
  if (!match) return uri

  const [, protocol, rawUser, rawPass, rest] = match
  const safeEncode = (val) => {
    try {
      const decoded = decodeURIComponent(val)
      return encodeURIComponent(decoded)
    } catch {
      return encodeURIComponent(val)
    }
  }

  return `${protocol}${safeEncode(rawUser)}:${safeEncode(rawPass)}@${rest}`
}

function getDatabaseStatus() {
  const stateCode = mongoose.connection.readyState
  return {
    connected: stateCode === 1,
    state: READY_STATES[stateCode] || 'unknown',
    host: stateCode === 1 ? mongoose.connection.host : null,
    name: stateCode === 1 ? mongoose.connection.name : null,
  }
}

async function connectDB() {
  const rawUri = process.env.MONGO_URI

  if (!rawUri || !rawUri.trim()) {
    console.warn(
      '[DB] MONGO_URI is not defined in server/.env. Skipping MongoDB connection.'
    )
    return { connected: false, reason: 'MONGO_URI not configured' }
  }

  if (hasPlaceholderCredentials(rawUri)) {
    console.warn(
      '[DB] MONGO_URI still contains placeholder credentials (<db_username>/<db_password>). Update server/.env with your Atlas credentials.'
    )
    return { connected: false, reason: 'Placeholder credentials in server/.env' }
  }

  const mongoUri = normalizeMongoUri(rawUri.trim())

  try {
    const conn = await mongoose.connect(mongoUri, {
      dbName: 'stuwork',
      serverSelectionTimeoutMS: 5000,
    })
    console.log(`[DB] MongoDB Atlas connected: ${conn.connection.host}/${conn.connection.name}`)
    return { connected: true, host: conn.connection.host, name: conn.connection.name }
  } catch (error) {
    console.error(`[DB] MongoDB Atlas connection failed: ${error.message}`)
    return { connected: false, error: error.message }
  }
}

module.exports = {
  connectDB,
  getDatabaseStatus,
}
