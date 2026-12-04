function notFoundHandler(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`)
  error.statusCode = 404
  next(error)
}

function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500)
  let message = err.message || 'Internal Server Error'

  if (err.code === 11000) {
    statusCode = 409
    const field = Object.keys(err.keyValue || {})[0] || 'field'
    message = `An account with this ${field} already exists.`
  } else if (err.name === 'ValidationError') {
    statusCode = 400
    message = Object.values(err.errors || {})
      .map((item) => item.message)
      .join(' ')
  } else if (err.name === 'CastError') {
    statusCode = 400
    message = 'Invalid identifier format.'
  }

  const payload = {
    status: 'error',
    message,
  }

  if (process.env.NODE_ENV !== 'production' && err.stack) {
    payload.stack = err.stack
  }

  res.status(statusCode).json(payload)
}

module.exports = {
  notFoundHandler,
  errorHandler,
}
