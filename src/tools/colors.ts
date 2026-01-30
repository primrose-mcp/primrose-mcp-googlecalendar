/**
 * Colors Tools
 *
 * MCP tools for retrieving calendar and event color palettes.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GoogleCalendarClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerColorsTools(server: McpServer, client: GoogleCalendarClient): void {
  // ===========================================================================
  // Get Colors
  // ===========================================================================
  server.tool(
    'googlecalendar_get_colors',
    `Get the color definitions for calendars and events.

Returns two color palettes:
1. Calendar colors: Used for the colorId field in CalendarListEntry
2. Event colors: Used for the colorId field in Event

Each color has:
- background: Hex color for the background
- foreground: Hex color for the text

Use these IDs when setting colors on calendars or events.

Args:
  - format: Response format ('json' or 'markdown')`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const result = await client.getColors();
        return formatResponse(result, format, 'colors');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
