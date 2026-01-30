# Google Calendar MCP Server

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-blue)](https://primrose.dev/mcp/googlecalendar)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A Model Context Protocol (MCP) server for Google Calendar, enabling AI assistants to manage calendars, events, scheduling, and availability.

## Features

- **ACL** - Access control list management
- **Calendar List** - User's calendar list management
- **Calendars** - Calendar creation and settings
- **Channels** - Push notification channels
- **Colors** - Calendar color definitions
- **Events** - Event creation and management
- **Free/Busy** - Availability checking
- **Settings** - Calendar settings

## Quick Start

The recommended way to use this MCP server is through the Primrose SDK:

```bash
npm install primrose-mcp
```

```typescript
import { PrimroseMCP } from 'primrose-mcp';

const primrose = new PrimroseMCP({
  service: 'googlecalendar',
  headers: {
    'X-Google-Access-Token': 'your-oauth-access-token'
  }
});
```

## Manual Installation

If you prefer to run the MCP server directly:

```bash
# Clone the repository
git clone https://github.com/primrose-ai/primrose-mcp-googlecalendar.git
cd primrose-mcp-googlecalendar

# Install dependencies
npm install

# Run locally
npm run dev
```

## Configuration

### Required Headers

| Header | Description |
|--------|-------------|
| `X-Google-Access-Token` | OAuth access token |

### Optional Headers

| Header | Description |
|--------|-------------|
| `X-Google-Refresh-Token` | OAuth refresh token |
| `X-Google-Client-ID` | OAuth client ID (for token refresh) |
| `X-Google-Client-Secret` | OAuth client secret (for token refresh) |

## Available Tools

### ACL Tools
- List access control rules
- Create ACL rules
- Update ACL rules
- Delete ACL rules

### Calendar List Tools
- List user's calendars
- Add calendars to list
- Update calendar list entries
- Remove calendars from list

### Calendar Tools
- Create new calendars
- Update calendar properties
- Delete calendars
- Clear calendar events

### Channel Tools
- Create push notification channels
- Stop notification channels

### Color Tools
- Get available calendar colors
- Get event color definitions

### Event Tools
- Create events
- Update events
- Delete events
- List events
- Quick add events
- Move events between calendars
- Import events
- Recurring events management
- Event attendees

### Free/Busy Tools
- Query free/busy information
- Check availability across calendars

### Settings Tools
- Get user settings
- List all settings
- Watch for settings changes

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Type checking
npm run typecheck

# Linting
npm run lint
```

## Related Resources

- [Primrose SDK Documentation](https://primrose.dev/docs)
- [Google Calendar API Documentation](https://developers.google.com/calendar/api)
- [Google Calendar API Reference](https://developers.google.com/calendar/api/v3/reference)
- [Model Context Protocol](https://modelcontextprotocol.io)

## License

MIT
