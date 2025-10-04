import axios from 'axios';

const AWS_HEALTH_URL = 'https://health.aws.amazon.com/health/status';

/**
 * Fetches AWS health status for services in the specified region
 * @param {string} region - AWS region to check
 * @returns {Promise<Object>} Health status data
 */
export async function fetchHealthStatus(region) {
  try {
    const response = await axios.get(AWS_HEALTH_URL, {
      timeout: 10000,
      headers: {
        'User-Agent': 'AWS-Event-Reminder/1.0'
      }
    });

    // Parse the response to extract service health for the region
    const healthData = response.data;

    return {
      region,
      timestamp: new Date().toISOString(),
      services: healthData.services || [],
      hasIssues: checkForIssues(healthData, region)
    };
  } catch (error) {
    console.error(`Error fetching AWS health status: ${error.message}`);
    throw error;
  }
}

/**
 * Check if there are any service issues in the specified region
 * @param {Object} healthData - Raw health data
 * @param {string} region - AWS region
 * @returns {boolean} True if there are issues
 */
function checkForIssues(healthData, region) {
  // This is a simplified check - actual implementation would parse the HTML/data
  // to find services with degraded or unavailable status in the specified region
  if (!healthData || !healthData.services) return false;

  return healthData.services.some(service =>
    service.region === region &&
    (service.status === 'degraded' || service.status === 'unavailable')
  );
}

/**
 * Get formatted list of services with issues
 * @param {Object} healthData - Health status data
 * @returns {Array} List of services with issues
 */
export function getServicesWithIssues(healthData) {
  if (!healthData || !healthData.services) return [];

  return healthData.services.filter(service =>
    service.status !== 'operational'
  ).map(service => ({
    name: service.name,
    status: service.status,
    region: service.region,
    message: service.message || 'No details available'
  }));
}
