/**
 * Settings Tools
 *
 * MCP tools for managing user calendar settings.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GoogleCalendarClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerSettingsTools(server: McpServer, client: GoogleCalendarClient): void {
  // ===========================================================================
  // List Settings
  // ===========================================================================
  server.tool(
    'googlecalendar_list_settings',
    `List all user settings for the authenticated user.

Common settings include:
- autoAddHangouts: Auto-create video meetings
- dateFieldOrder: Date format order (MDY, DMY, YMD)
- defaultEventLength: Default event duration in minutes
- format24HourTime: Use 24-hour time format
- hideInvitations: Hide invitations
- hideWeekends: Hide weekends in calendar view
- locale: User's locale
- showDeclinedEvents: Show events the user declined
- timezone: User's time zone
- weekStart: First day of the week (0=Sunday, 1=Monday, 6=Saturday)

Args:
  - maxResults: Maximum settings to return
  - pageToken: Token for pagination
  - format: Response format`,
    {
      maxResults: z.number().int().min(1).optional().describe('Max results'),
      pageToken: z.string().optional().describe('Page token'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format, ...params }) => {
      try {
        const result = await client.listSettings(params);
        return formatResponse(result, format, 'settings');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Setting
  // ===========================================================================
  server.tool(
    'googlecalendar_get_setting',
    `Get a specific user setting.

Common setting IDs:
- autoAddHangouts
- dateFieldOrder
- defaultEventLength
- format24HourTime
- hideInvitations
- hideWeekends
- locale
- showDeclinedEvents
- timezone
- weekStart

Args:
  - settingId: Setting identifier
  - format: Response format`,
    {
      settingId: z.string().describe('Setting ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ settingId, format }) => {
      try {
        const result = await client.getSetting(settingId);
        return formatResponse(result, format, 'setting');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
