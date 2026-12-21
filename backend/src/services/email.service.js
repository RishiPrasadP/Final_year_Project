import nodemailer from 'nodemailer';
import { env } from '../config/environment.js';
import { ApiError } from '../utils/ApiError.js';

function createTransporter() {
  if (!env.emailProvider) {
    return null;
  }

  if (env.emailProvider === 'smtp' && env.smtpHost && env.smtpUser && env.smtpPass) {
    return nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });
  }

  return null;
}

export const emailService = {
  isConfigured() {
    return Boolean(createTransporter());
  },

  async sendEmail({ to, subject, text }) {
    const transporter = createTransporter();
    if (!transporter) {
      throw new ApiError(
        503,
        'Email delivery provider is not configured. Configure EMAIL_PROVIDER and SMTP credentials in .env.',
        'EMAIL_PROVIDER_NOT_CONFIGURED',
      );
    }

    await transporter.sendMail({
      from: env.emailFrom,
      to,
      subject,
      text,
    });
  },
};
