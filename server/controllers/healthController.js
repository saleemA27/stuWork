const { getDatabaseStatus } = require('../config/db')

/**
 * GET /api/health
 * Reports Express server status and live Mongoose connection state.
 */
function getHealth(req, res) {
  const dbStatus = getDatabaseStatus()

  res.status(200).json({
    status: 'ok',
    service: 'stuwork-api',
    environment: process.env.NODE_ENV || 'development',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    database: dbStatus,
  })
}

module.exports = {
  getHealth,
}
