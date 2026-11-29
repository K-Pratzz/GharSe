// Wraps async controllers so rejected promises reach the error middleware
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const ok = (res, data = null, message = 'OK', status = 200) =>
  res.status(status).json({ success: true, message, data });

// YYYY-MM-DD in the server's local time zone
const todayStr = () => new Date().toLocaleDateString('en-CA');

module.exports = { asyncHandler, ApiError, ok, todayStr };
