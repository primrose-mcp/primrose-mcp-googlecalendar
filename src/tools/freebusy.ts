/**
 * FreeBusy Tools
 *
 * MCP tools for querying free/busy information.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GoogleCalendarClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerFreeBusyTools(server: McpServer, client: GoogleCalendarClient): void {
  // ===========================================================================
  // Query Free/Busy
  // ===========================================================================
  server.tool(
    'googlecalendar_query_freebusy',
    `Query free/busy information for a set of calendars.

Returns busy times for the specified calendars within the given time range.
Useful for finding available meeting times.

Args:
  - timeMin: Start of the interval (RFC3339 format, e.g., '2024-01-15T09:00:00Z')
  - timeMax: End of the interval (RFC3339 format)
  - items: List of calendar IDs to query (use 'primary' for primary calendar)
  - timeZone: Time zone for the response (IANA format, e.g., 'America/New_York')
  - groupExpansionMax: Maximum number of calendars for a single group (default 50)
  - calendarExpansionMax: Maximum calendar identifiers per group (default 50)
  - format: Response format`,
    {
      timeMin: z.string().describe('Start time (RFC3339)'),
      timeMax: z.string().describe('End time (RFC3339)'),
      items: z
        .array(z.string())
        .min(1)
        .describe('Calendar IDs to query'),
      timeZone: z.string().optional().describe('Time zone'),
      groupExpansionMax: z.number().int().min(1).max(50).optional().describe('Max calendars per group'),
      calendarExpansionMax: z.number().int().min(1).max(50).optional().describe('Max identifiers per group'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ timeMin, timeMax, items, timeZone, groupExpansionMax, calendarExpansionMax, format }) => {
      try {
        const result = await client.queryFreeBusy({
          timeMin,
          timeMax,
          items: items.map((id) => ({ id })),
          timeZone,
          groupExpansionMax,
          calendarExpansionMax,
        });
        return formatResponse(result, format, 'freeBusy');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
