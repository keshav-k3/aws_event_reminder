import dotenv from 'dotenv';
import { fetchScheduledEvents, getUpcomingEvents } from './services/aws-events.js';
import { sendWebhookNotification, createEventReminderPayload } from './services/webhook.js';

dotenv.config();

/**
 * Fetches upcoming AWS events and sends reminder notification
 */
export async function sendEventReminder() {
  const region = process.env.AWS_REGION || 'us-east-1';
  const webhookUrl = process.env.WEBHOOK_URL;

  if (!webhookUrl) {
    console.error('WEBHOOK_URL not configured in .env file');
    return;
  }

  console.log(`\n[${new Date().toISOString()}] Checking upcoming events for region: ${region}`);

  try {
    const eventsData = await fetchScheduledEvents(region);
    const upcomingEvents = getUpcomingEvents(eventsData);

    console.log(`Found ${upcomingEvents.length} upcoming event(s) this month`);

    const payload = createEventReminderPayload(region, upcomingEvents);
    await sendWebhookNotification(webhookUrl, payload);
  } catch (error) {
    console.error(`Event reminder failed: ${error.message}`);
  }
}

// Run event reminder if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  sendEventReminder();
}
