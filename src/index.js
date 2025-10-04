import cron from 'node-cron';
import { config, validateConfig } from './config.js';
import { performHealthCheck } from './health-check.js';
import { sendEventReminder } from './event-reminder.js';

console.log('🚀 AWS Event Reminder Service Starting...\n');

// Validate configuration
const validation = validateConfig();
if (!validation.valid) {
  console.error('Configuration errors:');
  validation.errors.forEach(error => console.error(`  ✗ ${error}`));
  console.error('\nPlease create a .env file based on .env.example');
  process.exit(1);
}

console.log('✓ Configuration validated');
console.log(`  Region: ${config.aws.region}`);
console.log(`  Webhook URL: ${config.webhook.url}`);
console.log(`  Health Check Schedule: ${config.cron.healthCheck}`);
console.log(`  Event Reminder Schedule: ${config.cron.eventReminder}\n`);

// Schedule health checks (more frequent)
const healthCheckJob = cron.schedule(config.cron.healthCheck, async () => {
  await performHealthCheck();
});

// Schedule event reminders (less frequent)
const eventReminderJob = cron.schedule(config.cron.eventReminder, async () => {
  await sendEventReminder();
});

console.log('✓ Cron jobs scheduled successfully');
console.log('✓ Service is running...\n');

// Run health check immediately on startup
console.log('Running initial health check...');
performHealthCheck();

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\nShutting down gracefully...');
  healthCheckJob.stop();
  eventReminderJob.stop();
  console.log('✓ All cron jobs stopped');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n\nShutting down gracefully...');
  healthCheckJob.stop();
  eventReminderJob.stop();
  console.log('✓ All cron jobs stopped');
  process.exit(0);
});
