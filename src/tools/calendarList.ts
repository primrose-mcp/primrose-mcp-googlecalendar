/**
 * CalendarList Tools
 *
 * MCP tools for managing the user's list of calendars.
 * These tools manage the entries in the user's calendar list, not the calendars themselves.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GoogleCalendarClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const eventReminderSchema = z.object({
  method: z.enum(['email', 'popup']).describe('Reminder method'),
  minutes: z.number().int().min(0).describe('Minutes before the event'),
});

export function registerCalendarListTools(server: McpServer, client: GoogleCalendarClient): void {
  // ===========================================================================
  // List Calendar List Entries
  // ===========================================================================
  server.tool(
    'googlecalendar_list_calendar_list',
    `List all calendars on the user's calendar list.

Returns a paginated list of the user's calendar entries. Use pageToken to fetch subsequent pages.

Args:
  - maxResults: Maximum number of entries to return (1-250)
  - pageToken: Token from previous response for pagination
  - minAccessRole: Filter by minimum access role
  - showDeleted: Whether to include deleted calendar list entries
  - showHidden: Whether to show hidden entries
  - format: Response format ('json' or 'markdown')`,
    {
      maxResults: z
        .number()
        .int()
        .min(1)
        .max(250)
        .optional()
        .describe('Maximum entries to return'),
      pageToken: z.string().optional().describe('Page token for pagination'),
      minAccessRole: z
        .enum(['freeBusyReader', 'owner', 'reader', 'writer'])
        .optional()
        .describe('Minimum access role filter'),
      showDeleted: z.boolean().optional().describe('Include deleted entries'),
      showHidden: z.boolean().optional().describe('Show hidden entries'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ format, ...params }) => {
      try {
        const result = await client.listCalendarList(params);
        return formatResponse(result, format, 'calendarList');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Calendar List Entry
  // ===========================================================================
  server.tool(
    'googlecalendar_get_calendar_list_entry',
    `Get a specific calendar list entry.

Args:
  - calendarId: Calendar identifier (use 'primary' for the primary calendar)
  - format: Response format`,
    {
      calendarId: z.string().describe('Calendar ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ calendarId, format }) => {
      try {
        const result = await client.getCalendarListEntry(calendarId);
        return formatResponse(result, format, 'calendarListEntry');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Insert Calendar List Entry
  // ===========================================================================
  server.tool(
    'googlecalendar_insert_calendar_list_entry',
    `Add an existing calendar to the user's calendar list.

This adds a calendar that already exists (e.g., a shared calendar) to the user's list.

Args:
  - id: Calendar identifier to add
  - colorId: Color ID for the calendar
  - backgroundColor: Custom background color (hex)
  - foregroundColor: Custom foreground color (hex)
  - hidden: Whether to hide from the list
  - selected: Whether to show in calendar UI
  - summaryOverride: Custom display name
  - defaultReminders: Default reminders for events`,
    {
      id: z.string().describe('Calendar ID to add'),
      colorId: z.string().optional().describe('Color ID'),
      backgroundColor: z.string().optional().describe('Background color (hex)'),
      foregroundColor: z.string().optional().describe('Foreground color (hex)'),
      hidden: z.boolean().optional().describe('Hide from list'),
      selected: z.boolean().optional().describe('Show in calendar UI'),
      summaryOverride: z.string().optional().describe('Custom display name'),
      defaultReminders: z.array(eventReminderSchema).optional().describe('Default reminders'),
    },
    async (input) => {
      try {
        const result = await client.insertCalendarListEntry(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Calendar added to list', calendarListEntry: result },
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
  // Update Calendar List Entry
  // ===========================================================================
  server.tool(
    'googlecalendar_update_calendar_list_entry',
    `Update an entry on the user's calendar list (full update).

Args:
  - calendarId: Calendar identifier
  - colorId: Color ID for the calendar
  - backgroundColor: Custom background color (hex)
  - foregroundColor: Custom foreground color (hex)
  - hidden: Whether to hide from the list
  - selected: Whether to show in calendar UI
  - summaryOverride: Custom display name
  - defaultReminders: Default reminders for events`,
    {
      calendarId: z.string().describe('Calendar ID'),
      colorId: z.string().optional().describe('Color ID'),
      backgroundColor: z.string().optional().describe('Background color (hex)'),
      foregroundColor: z.string().optional().describe('Foreground color (hex)'),
      hidden: z.boolean().optional().describe('Hide from list'),
      selected: z.boolean().optional().describe('Show in calendar UI'),
      summaryOverride: z.string().optional().describe('Custom display name'),
      defaultReminders: z.array(eventReminderSchema).optional().describe('Default reminders'),
    },
    async ({ calendarId, ...input }) => {
      try {
        const result = await client.updateCalendarListEntry(calendarId, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Calendar list entry updated', calendarListEntry: result },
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
  // Patch Calendar List Entry
  // ===========================================================================
  server.tool(
    'googlecalendar_patch_calendar_list_entry',
    `Partially update an entry on the user's calendar list.

Only updates the specified fields, leaving others unchanged.

Args:
  - calendarId: Calendar identifier
  - colorId: Color ID for the calendar
  - backgroundColor: Custom background color (hex)
  - foregroundColor: Custom foreground color (hex)
  - hidden: Whether to hide from the list
  - selected: Whether to show in calendar UI
  - summaryOverride: Custom display name`,
    {
      calendarId: z.string().describe('Calendar ID'),
      colorId: z.string().optional().describe('Color ID'),
      backgroundColor: z.string().optional().describe('Background color (hex)'),
      foregroundColor: z.string().optional().describe('Foreground color (hex)'),
      hidden: z.boolean().optional().describe('Hide from list'),
      selected: z.boolean().optional().describe('Show in calendar UI'),
      summaryOverride: z.string().optional().describe('Custom display name'),
    },
    async ({ calendarId, ...input }) => {
      try {
        const result = await client.patchCalendarListEntry(calendarId, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Calendar list entry patched', calendarListEntry: result },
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
  // Delete Calendar List Entry
  // ===========================================================================
  server.tool(
    'googlecalendar_delete_calendar_list_entry',
    `Remove a calendar from the user's calendar list.

This removes the calendar from the user's list but does not delete the calendar itself.

Args:
  - calendarId: Calendar identifier to remove`,
    {
      calendarId: z.string().describe('Calendar ID to remove'),
    },
    async ({ calendarId }) => {
      try {
        await client.deleteCalendarListEntry(calendarId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Calendar ${calendarId} removed from list` },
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
