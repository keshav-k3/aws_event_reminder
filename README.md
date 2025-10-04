# AWS Event Reminder

A lightweight Node.js service that monitors AWS health status and sends notifications about service issues and upcoming events.

## Features

- **Health Monitoring**: Frequent checks (default: every 5 minutes) for AWS service health issues
- **Event Reminders**: Daily notifications about upcoming AWS events for the month
- **Webhook Integration**: Sends formatted notifications to any webhook URL
- **Region-specific**: Monitor specific AWS regions
- **Lightweight**: Minimal dependencies, easy to deploy

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set:
   - `AWS_REGION`: The AWS region to monitor (e.g., `us-east-1`)
   - `WEBHOOK_URL`: Your webhook URL for notifications
   - `HEALTH_CHECK_CRON`: Cron schedule for health checks (default: `*/5 * * * *`)
   - `EVENT_REMINDER_CRON`: Cron schedule for event reminders (default: `0 9 * * *`)

## Usage

### Run the service (with cron jobs):
```bash
npm start
```

### Run standalone checks:

**Health check only**:
```bash
npm run health-check
```

**Event reminder only**:
```bash
npm run event-reminder
```

## Deployment

### Using systemd (Linux):

Create `/etc/systemd/system/aws-event-reminder.service`:

```ini
[Unit]
Description=AWS Event Reminder Service
After=network.target

[Service]
Type=simple
User=your-user
WorkingDirectory=/path/to/aws_event_reminder
ExecStart=/usr/bin/node src/index.js
Restart=always

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable aws-event-reminder
sudo systemctl start aws-event-reminder
```

### Using PM2:
```bash
npm install -g pm2
pm2 start src/index.js --name aws-event-reminder
pm2 save
pm2 startup
```

## Webhook Payload Format

### Health Alert:
```json
{
  "type": "health_alert",
  "region": "us-east-1",
  "timestamp": "2025-10-04T22:00:00.000Z",
  "message": "⚠️ AWS Health Alert for us-east-1...",
  "servicesAffected": 2,
  "services": [...]
}
```

### Event Reminder:
```json
{
  "type": "event_reminder",
  "region": "us-east-1",
  "timestamp": "2025-10-04T22:00:00.000Z",
  "message": "📅 AWS Events Reminder for us-east-1...",
  "eventCount": 3,
  "events": [...]
}
```

## License

MIT
