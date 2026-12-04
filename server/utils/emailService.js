const nodemailer = require('nodemailer')

function isPlaceholder(val = '') {
  const s = String(val).trim()
  return !s || s.startsWith('<') || s.startsWith('replace_') || s.includes('your_')
}

function isSmtpConfigured() {
  return (
    !isPlaceholder(process.env.SMTP_HOST) &&
    !isPlaceholder(process.env.SMTP_PORT) &&
    !isPlaceholder(process.env.SMTP_USER) &&
    !isPlaceholder(process.env.SMTP_PASSWORD)
  )
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function createTransporter() {
  const port = Number(process.env.SMTP_PORT) || 587
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST.trim(),
    port,
    secure: port === 465,
    requireTLS: port === 587,
    auth: {
      user: process.env.SMTP_USER.trim(),
      pass: process.env.SMTP_PASSWORD.replace(/\s+/g, ''),
    },
  })
}

async function verifySmtpConnection() {
  if (!isSmtpConfigured()) {
    return { verified: false, reason: 'SMTP_NOT_CONFIGURED' }
  }
  const transporter = createTransporter()
  await transporter.verify()
  return { verified: true }
}

async function sendPasswordResetEmail({ to, fullName, resetUrl }) {
  if (!isSmtpConfigured()) {
    const err = new Error('SMTP credentials are not configured in server/.env.')
    err.code = 'SMTP_NOT_CONFIGURED'
    throw err
  }

  const transporter = createTransporter()
  const fromAddress =
    (!isPlaceholder(process.env.EMAIL_FROM) && process.env.EMAIL_FROM.trim()) ||
    `StuWork <${process.env.SMTP_USER.trim()}>`

  const safeName = escapeHtml(fullName || 'there')
  const safeUrl = escapeHtml(resetUrl)

  const info = await transporter.sendMail({
    from: fromAddress,
    to,
    subject: 'Reset your StuWork password',
    text: `Hi ${fullName || 'there'},\n\nWe received a request to reset your StuWork password.\n\nUse this link within 15 minutes to set a new password:\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.\n`,
    html: `
      <div style="font-family: Arial, sans-serif; background-color: #f8fafc; padding: 24px;">
        <div style="max-width: 520px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 28px; color: #0f172a;">
          <div style="margin-bottom: 16px;">
            <span style="display: inline-block; background-color: #2563eb; color: #ffffff; font-weight: 700; font-size: 16px; padding: 6px 12px; border-radius: 8px;">StuWork</span>
          </div>
          <h2 style="margin: 0 0 12px; font-size: 20px; color: #0f172a;">Reset your password</h2>
          <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.6; color: #334155;">
            Hi ${safeName},
          </p>
          <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #334155;">
            We received a request to reset the password for your StuWork account. Click the button below to choose a new password. This link expires in <strong>15 minutes</strong> and can only be used once.
          </p>
          <p style="margin: 24px 0;">
            <a href="${safeUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 22px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 14px; display: inline-block;">
              Reset Password
            </a>
          </p>
          <p style="margin: 0 0 12px; font-size: 12px; line-height: 1.5; color: #64748b;">
            If the button does not work, copy and paste this link into your browser:<br />
            <a href="${safeUrl}" style="color: #2563eb; word-break: break-all;">${safeUrl}</a>
          </p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
          <p style="margin: 0; font-size: 12px; color: #64748b;">
            If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.
          </p>
        </div>
      </div>
    `,
  })

  return {
    sent: true,
    messageId: info.messageId,
    accepted: info.accepted,
    rejected: info.rejected,
  }
}

module.exports = {
  isSmtpConfigured,
  verifySmtpConnection,
  sendPasswordResetEmail,
}
