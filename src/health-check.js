import dotenv from 'dotenv';
import { fetchHealthStatus, getServicesWithIssues } from './services/aws-health.js';
import { sendWebhookNotification, createHealthAlertPayload } from './services/webhook.js';

dotenv.config();

/**
 * Performs AWS health check and sends notification if issues are found
 */
export async function performHealthCheck() {
  const region = process.env.AWS_REGION || 'us-east-1';
  const webhookUrl = process.env.WEBHOOK_URL;

  if (!webhookUrl) {
    console.error('WEBHOOK_URL not configured in .env file');
    return;
  }

  console.log(`\n[${new Date().toISOString()}] Running health check for region: ${region}`);

  try {
    const healthData = await fetchHealthStatus(region);
    const servicesWithIssues = getServicesWithIssues(healthData);

    // Only send notification if there are issues
    if (servicesWithIssues.length > 0) {
      console.log(`Found ${servicesWithIssues.length} service(s) with issues`);
      const payload = createHealthAlertPayload(region, servicesWithIssues);
      await sendWebhookNotification(webhookUrl, payload);
    } else {
      console.log('All services operational');
    }
  } catch (error) {
    console.error(`Health check failed: ${error.message}`);
  }
}

// Run health check if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  performHealthCheck();
}
