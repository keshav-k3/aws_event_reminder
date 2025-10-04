import axios from 'axios';

/**
 * Sends a notification to the configured webhook URL
 * @param {string} webhookUrl - The webhook URL to send the notification to
 * @param {Object} payload - The notification payload
 * @returns {Promise<void>}
 */
export async function sendWebhookNotification(webhookUrl, payload) {
  try {
    await axios.post(webhookUrl, payload, {
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'AWS-Event-Reminder/1.0'
      }
    });

    console.log(`✓ Notification sent to webhook at ${new Date().toISOString()}`);
  } catch (error) {
    console.error(`✗ Failed to send webhook notification: ${error.message}`);
    throw error;
  }
}

/**
 * Create a formatted message for service health issues
 * @param {string} region - AWS region
 * @param {Array} services - List of services with issues
 * @returns {Object} Webhook payload
 */
export function createHealthAlertPayload(region, services) {
  const message = services.length > 0
    ? `⚠️ AWS Health Alert for ${region}\n\n${services.map(s =>
        `• ${s.name}: ${s.status.toUpperCase()}\n  ${s.message}`
      ).join('\n\n')}`
    : `✓ All AWS services operational in ${region}`;

  return {
    type: 'health_alert',
    region,
    timestamp: new Date().toISOString(),
    message,
    servicesAffected: services.length,
    services
  };
}

/**
 * Create a formatted message for upcoming events
 * @param {string} region - AWS region
 * @param {Array} events - List of upcoming events
 * @returns {Object} Webhook payload
 */
export function createEventReminderPayload(region, events) {
  const message = events.length > 0
    ? `📅 AWS Events Reminder for ${region}\n\nUpcoming events this month:\n\n${events.map(e =>
        `• ${e.title}\n  ${new Date(e.startTime).toLocaleString()}\n  Service: ${e.service}\n  ${e.description}`
      ).join('\n\n')}`
    : `No upcoming AWS events scheduled for ${region} this month`;

  return {
    type: 'event_reminder',
    region,
    timestamp: new Date().toISOString(),
    message,
    eventCount: events.length,
    events
  };
}
