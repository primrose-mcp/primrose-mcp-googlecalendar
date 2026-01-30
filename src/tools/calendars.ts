/**
 * Calendars Tools
 *
 * MCP tools for managing calendars (the actual calendar resources, not list entries).
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GoogleCalendarClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerCalendarTools(server: McpServer, client: GoogleCalendarClient): void {
  // ===========================================================================
  // Get Calendar
  // ===========================================================================
  server.tool(
    'googlecalendar_get_calendar',
    `Get metadata for a calendar.

Args:
  - calendarId: Calendar identifier (use 'primary' for the primary calendar)
  - format: Response format`,
    {
      calendarId: z.string().describe('Calendar ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ calendarId, format }) => {
      try {
        const result = await client.getCalendar(calendarId);
        return formatResponse(result, format, 'calendar');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Calendar
  // ===========================================================================
  server.tool(
    'googlecalendar_create_calendar',
    `Create a new secondary calendar.

The calendar is created with the authenticated user as the owner.
Note: Primary calendars cannot be created; they are automatically created for users.

Args:
  - summary: Title of the calendar (required)
  - description: Description of the calendar
  - location: Geographic location as free-form text
  - timeZone: IANA time zone (e.g., 'America/New_York')`,
    {
      summary: z.string().describe('Calendar title'),
      description: z.string().optional().describe('Calendar description'),
      location: z.string().optional().describe('Geographic location'),
      timeZone: z.string().optional().describe('Time zone (IANA format)'),
    },
    async (input) => {
      try {
        const result = await client.createCalendar(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Calendar created', calendar: result },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Calendar
  // ===========================================================================
  server.tool(
    'googlecalendar_update_calendar',
    `Update metadata for a calendar (full update).

Args:
  - calendarId: Calendar identifier
  - summary: Title of the calendar
  - description: Description of the calendar
  - location: Geographic location
  - timeZone: Time zone (IANA format)`,
    {
      calendarId: z.string().describe('Calendar ID'),
      summary: z.string().optional().describe('Calendar title'),
      description: z.string().optional().describe('Calendar description'),
      location: z.string().optional().describe('Geographic location'),
      timeZone: z.string().optional().describe('Time zone (IANA format)'),
    },
    async ({ calendarId, ...input }) => {
      try {
        const result = await client.updateCalendar(calendarId, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Calendar updated', calendar: result },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Patch Calendar
  // ===========================================================================
  server.tool(
    'googlecalendar_patch_calendar',
    `Partially update metadata for a calendar.

Only updates the specified fields, leaving others unchanged.

Args:
  - calendarId: Calendar identifier
  - summary: Title of the calendar
  - description: Description of the calendar
  - location: Geographic location
  - timeZone: Time zone (IANA format)`,
    {
      calendarId: z.string().describe('Calendar ID'),
      summary: z.string().optional().describe('Calendar title'),
      description: z.string().optional().describe('Calendar description'),
      location: z.string().optional().describe('Geographic location'),
      timeZone: z.string().optional().describe('Time zone (IANA format)'),
    },
    async ({ calendarId, ...input }) => {
      try {
        const result = await client.patchCalendar(calendarId, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Calendar patched', calendar: result },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Calendar
  // ===========================================================================
  server.tool(
    'googlecalendar_delete_calendar',
    `Delete a secondary calendar.

The primary calendar cannot be deleted; use clear instead to remove all events.

Args:
  - calendarId: Calendar identifier to delete`,
    {
      calendarId: z.string().describe('Calendar ID to delete'),
    },
    async ({ calendarId }) => {
      try {
        await client.deleteCalendar(calendarId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Calendar ${calendarId} deleted` },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Clear Calendar
  // ===========================================================================
  server.tool(
    'googlecalendar_clear_calendar',
    `Clear a primary calendar.

Deletes all events from the primary calendar of an account. This operation cannot be undone.
Note: Only works on the primary calendar.

Args:
  - calendarId: Calendar identifier (usually 'primary')`,
    {
      calendarId: z.string().describe('Calendar ID (usually "primary")'),
    },
    async ({ calendarId }) => {
      try {
        await client.clearCalendar(calendarId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Calendar ${calendarId} cleared` },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
