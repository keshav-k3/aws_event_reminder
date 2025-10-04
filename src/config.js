import dotenv from 'dotenv';

dotenv.config();

/**
 * Application configuration
 */
export const config = {
  aws: {
    region: process.env.AWS_REGION || 'us-east-1'
  },
  webhook: {
    url: process.env.WEBHOOK_URL
  },
  cron: {
    healthCheck: process.env.HEALTH_CHECK_CRON || '*/5 * * * *', // Every 5 minutes
    eventReminder: process.env.EVENT_REMINDER_CRON || '0 9 * * *' // Daily at 9 AM
  }
};

/**
 * Validates configuration
 * @returns {Object} Validation result
 */
export function validateConfig() {
  const errors = [];

  if (!config.webhook.url) {
    errors.push('WEBHOOK_URL is required in .env file');
  }

  if (!config.aws.region) {
    errors.push('AWS_REGION is required in .env file');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
