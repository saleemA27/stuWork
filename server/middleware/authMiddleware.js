const jwt = require('jsonwebtoken')
const User = require('../models/User')

function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret || !secret.trim()) {
    throw new Error('JWT_SECRET is not configured on the server.')
  }
  return secret
}

async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || ''
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required. Please log in.',
      })
    }

    const token = authHeader.slice(7).trim()
    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'Authentication token is missing.',
      })
    }

    const decoded = jwt.verify(token, getJwtSecret())
    const user = await User.findById(decoded.id).select('-password')

    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'User account for this token no longer exists.',
      })
    }

    const tokenVersion = decoded.tokenVersion ?? 0
    const currentVersion = user.tokenVersion ?? 0
    if (tokenVersion !== currentVersion) {
      return res.status(401).json({
        status: 'error',
        message: 'Your session is no longer valid. Please log in again.',
      })
    }

    req.user = user
    return next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        status: 'error',
        message: 'Your session has expired. Please log in again.',
      })
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid authentication token.',
      })
    }
    return next(error)
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required.',
      })
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: `Access denied. This resource is restricted to ${allowedRoles.join(' or ')} accounts.`,
      })
    }

    return next()
  }
}

module.exports = {
  protect,
  authorizeRoles,
  getJwtSecret,
}
