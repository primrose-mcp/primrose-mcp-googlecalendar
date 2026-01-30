/**
 * Channels Tools
 *
 * MCP tools for managing push notification channels.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GoogleCalendarClient } from '../client.js';
import { formatError } from '../utils/formatters.js';

export function registerChannelsTools(server: McpServer, client: GoogleCalendarClient): void {
  // ===========================================================================
  // Stop Channel
  // ===========================================================================
  server.tool(
    'googlecalendar_stop_channel',
    `Stop receiving push notifications for a channel.

This stops watching for changes that were set up using a watch request.
You need the channel ID and resource ID that were returned when the watch was created.

Note: Watch channels for CalendarList, Events, ACL, and Settings must be created
through their respective watch endpoints, which are not currently implemented.

Args:
  - id: The channel ID (UUID) returned from a watch request
  - resourceId: The resource ID returned from a watch request`,
    {
      id: z.string().describe('Channel ID (UUID)'),
      resourceId: z.string().describe('Resource ID from watch'),
    },
    async ({ id, resourceId }) => {
      try {
        await client.stopChannel({ id, resourceId });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Channel ${id} stopped` },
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
