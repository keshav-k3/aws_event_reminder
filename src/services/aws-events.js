import axios from 'axios';

const AWS_HEALTH_URL = 'https://health.aws.amazon.com/health/status';

/**
 * Fetches AWS scheduled events for the specified region
 * @param {string} region - AWS region to check
 * @returns {Promise<Object>} Events data
 */
export async function fetchScheduledEvents(region) {
  try {
    const response = await axios.get(AWS_HEALTH_URL, {
      timeout: 10000,
      headers: {
        'User-Agent': 'AWS-Event-Reminder/1.0'
      }
    });

    const eventsData = response.data;

    return {
      region,
      timestamp: new Date().toISOString(),
      events: eventsData.events || [],
      upcomingCount: getUpcomingEventsCount(eventsData, region)
    };
  } catch (error) {
    console.error(`Error fetching AWS events: ${error.message}`);
    throw error;
  }
}

/**
 * Get count of upcoming events in the specified region
 * @param {Object} eventsData - Raw events data
 * @param {string} region - AWS region
 * @returns {number} Count of upcoming events
 */
function getUpcomingEventsCount(eventsData, region) {
  if (!eventsData || !eventsData.events) return 0;

  const now = new Date();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  return eventsData.events.filter(event => {
    const eventDate = new Date(event.startTime);
    return event.region === region &&
           eventDate >= now &&
           eventDate <= endOfMonth;
  }).length;
}

/**
 * Get list of upcoming events this month
 * @param {Object} eventsData - Events data
 * @returns {Array} List of upcoming events
 */
export function getUpcomingEvents(eventsData) {
  if (!eventsData || !eventsData.events) return [];

  const now = new Date();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  return eventsData.events
    .filter(event => {
      const eventDate = new Date(event.startTime);
      return eventDate >= now && eventDate <= endOfMonth;
    })
    .map(event => ({
      title: event.title || event.eventTypeCategory,
      description: event.description || 'No description available',
      startTime: event.startTime,
      endTime: event.endTime,
      region: event.region,
      service: event.service
    }))
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
}
