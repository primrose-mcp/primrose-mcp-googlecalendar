/**
 * Events Tools
 *
 * MCP tools for managing calendar events.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GoogleCalendarClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const eventDateTimeSchema = z.object({
  date: z.string().optional().describe('Date for all-day events (YYYY-MM-DD)'),
  dateTime: z.string().optional().describe('DateTime for timed events (RFC3339)'),
  timeZone: z.string().optional().describe('Time zone (IANA format)'),
});

const eventAttendeeSchema = z.object({
  email: z.string().describe('Email address'),
  displayName: z.string().optional().describe('Display name'),
  optional: z.boolean().optional().describe('Whether optional'),
  responseStatus: z
    .enum(['needsAction', 'declined', 'tentative', 'accepted'])
    .optional()
    .describe('Response status'),
  comment: z.string().optional().describe('Comment'),
  additionalGuests: z.number().int().optional().describe('Additional guests'),
});

const eventReminderSchema = z.object({
  method: z.enum(['email', 'popup']).describe('Reminder method'),
  minutes: z.number().int().min(0).describe('Minutes before the event'),
});

export function registerEventTools(server: McpServer, client: GoogleCalendarClient): void {
  // ===========================================================================
  // List Events
  // ===========================================================================
  server.tool(
    'googlecalendar_list_events',
    `List events on a calendar.

Returns events within the specified time range. Use singleEvents=true to expand recurring events.

Args:
  - calendarId: Calendar identifier (use 'primary' for primary calendar)
  - maxResults: Maximum events to return (1-2500)
  - pageToken: Token for pagination
  - timeMin: Lower bound (RFC3339, exclusive)
  - timeMax: Upper bound (RFC3339, exclusive)
  - q: Search query (searches summary, description, location, attendee names/emails)
  - singleEvents: Expand recurring events into instances
  - orderBy: Sort order ('startTime' requires singleEvents=true, or 'updated')
  - showDeleted: Include deleted events
  - showHiddenInvitations: Show hidden invitations
  - timeZone: Time zone for response
  - updatedMin: Filter by last modification time
  - iCalUID: Filter by iCalendar UID
  - format: Response format`,
    {
      calendarId: z.string().describe('Calendar ID'),
      maxResults: z.number().int().min(1).max(2500).optional().describe('Max results'),
      pageToken: z.string().optional().describe('Page token'),
      timeMin: z.string().optional().describe('Start time (RFC3339)'),
      timeMax: z.string().optional().describe('End time (RFC3339)'),
      q: z.string().optional().describe('Search query'),
      singleEvents: z.boolean().optional().describe('Expand recurring events'),
      orderBy: z.enum(['startTime', 'updated']).optional().describe('Sort order'),
      showDeleted: z.boolean().optional().describe('Show deleted'),
      showHiddenInvitations: z.boolean().optional().describe('Show hidden invitations'),
      timeZone: z.string().optional().describe('Time zone'),
      updatedMin: z.string().optional().describe('Updated after (RFC3339)'),
      iCalUID: z.string().optional().describe('iCalendar UID filter'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ calendarId, format, ...params }) => {
      try {
        const result = await client.listEvents(calendarId, params);
        return formatResponse(result, format, 'events');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Event
  // ===========================================================================
  server.tool(
    'googlecalendar_get_event',
    `Get a specific event.

Args:
  - calendarId: Calendar identifier
  - eventId: Event identifier
  - timeZone: Time zone for the response
  - maxAttendees: Maximum number of attendees to include
  - format: Response format`,
    {
      calendarId: z.string().describe('Calendar ID'),
      eventId: z.string().describe('Event ID'),
      timeZone: z.string().optional().describe('Time zone'),
      maxAttendees: z.number().int().optional().describe('Max attendees'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ calendarId, eventId, format, ...params }) => {
      try {
        const result = await client.getEvent(calendarId, eventId, params);
        return formatResponse(result, format, 'event');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Event
  // ===========================================================================
  server.tool(
    'googlecalendar_create_event',
    `Create a new event.

For all-day events, use 'date' in start/end. For timed events, use 'dateTime'.

Args:
  - calendarId: Calendar identifier
  - summary: Event title
  - description: Event description
  - location: Geographic location
  - start: Start time (object with date or dateTime and optional timeZone)
  - end: End time (object with date or dateTime and optional timeZone)
  - attendees: List of attendees
  - recurrence: RRULE strings for recurring events
  - visibility: Event visibility
  - colorId: Color ID
  - reminders: Reminder settings
  - guestsCanInviteOthers: Allow guests to invite others
  - guestsCanModify: Allow guests to modify
  - guestsCanSeeOtherGuests: Allow guests to see other guests
  - sendUpdates: Send notifications ('all', 'externalOnly', 'none')`,
    {
      calendarId: z.string().describe('Calendar ID'),
      summary: z.string().describe('Event title'),
      description: z.string().optional().describe('Description'),
      location: z.string().optional().describe('Location'),
      start: eventDateTimeSchema.describe('Start time'),
      end: eventDateTimeSchema.describe('End time'),
      attendees: z.array(eventAttendeeSchema).optional().describe('Attendees'),
      recurrence: z.array(z.string()).optional().describe('Recurrence rules'),
      visibility: z
        .enum(['default', 'public', 'private', 'confidential'])
        .optional()
        .describe('Visibility'),
      colorId: z.string().optional().describe('Color ID'),
      reminders: z
        .object({
          useDefault: z.boolean().describe('Use default reminders'),
          overrides: z.array(eventReminderSchema).optional().describe('Custom reminders'),
        })
        .optional()
        .describe('Reminders'),
      guestsCanInviteOthers: z.boolean().optional().describe('Guests can invite'),
      guestsCanModify: z.boolean().optional().describe('Guests can modify'),
      guestsCanSeeOtherGuests: z.boolean().optional().describe('Guests can see others'),
      sendUpdates: z.enum(['all', 'externalOnly', 'none']).optional().describe('Send notifications'),
    },
    async ({ calendarId, sendUpdates, ...input }) => {
      try {
        const result = await client.createEvent(calendarId, input, { sendUpdates });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Event created', event: result },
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
  // Update Event
  // ===========================================================================
  server.tool(
    'googlecalendar_update_event',
    `Update an event (full update).

All writable fields must be provided; unspecified fields will be cleared.

Args:
  - calendarId: Calendar identifier
  - eventId: Event identifier
  - summary: Event title
  - description: Event description
  - location: Geographic location
  - start: Start time
  - end: End time
  - attendees: List of attendees
  - recurrence: Recurrence rules
  - visibility: Event visibility
  - colorId: Color ID
  - status: Event status
  - reminders: Reminder settings
  - sendUpdates: Send notifications`,
    {
      calendarId: z.string().describe('Calendar ID'),
      eventId: z.string().describe('Event ID'),
      summary: z.string().optional().describe('Event title'),
      description: z.string().optional().describe('Description'),
      location: z.string().optional().describe('Location'),
      start: eventDateTimeSchema.optional().describe('Start time'),
      end: eventDateTimeSchema.optional().describe('End time'),
      attendees: z.array(eventAttendeeSchema).optional().describe('Attendees'),
      recurrence: z.array(z.string()).optional().describe('Recurrence rules'),
      visibility: z
        .enum(['default', 'public', 'private', 'confidential'])
        .optional()
        .describe('Visibility'),
      colorId: z.string().optional().describe('Color ID'),
      status: z.enum(['confirmed', 'tentative', 'cancelled']).optional().describe('Status'),
      reminders: z
        .object({
          useDefault: z.boolean().describe('Use default reminders'),
          overrides: z.array(eventReminderSchema).optional().describe('Custom reminders'),
        })
        .optional()
        .describe('Reminders'),
      sendUpdates: z.enum(['all', 'externalOnly', 'none']).optional().describe('Send notifications'),
    },
    async ({ calendarId, eventId, sendUpdates, ...input }) => {
      try {
        const result = await client.updateEvent(calendarId, eventId, input, { sendUpdates });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Event updated', event: result },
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
  // Patch Event
  // ===========================================================================
  server.tool(
    'googlecalendar_patch_event',
    `Partially update an event.

Only updates the specified fields, leaving others unchanged.

Args:
  - calendarId: Calendar identifier
  - eventId: Event identifier
  - summary: Event title
  - description: Event description
  - location: Geographic location
  - start: Start time
  - end: End time
  - attendees: List of attendees
  - visibility: Event visibility
  - colorId: Color ID
  - status: Event status
  - sendUpdates: Send notifications`,
    {
      calendarId: z.string().describe('Calendar ID'),
      eventId: z.string().describe('Event ID'),
      summary: z.string().optional().describe('Event title'),
      description: z.string().optional().describe('Description'),
      location: z.string().optional().describe('Location'),
      start: eventDateTimeSchema.optional().describe('Start time'),
      end: eventDateTimeSchema.optional().describe('End time'),
      attendees: z.array(eventAttendeeSchema).optional().describe('Attendees'),
      visibility: z
        .enum(['default', 'public', 'private', 'confidential'])
        .optional()
        .describe('Visibility'),
      colorId: z.string().optional().describe('Color ID'),
      status: z.enum(['confirmed', 'tentative', 'cancelled']).optional().describe('Status'),
      sendUpdates: z.enum(['all', 'externalOnly', 'none']).optional().describe('Send notifications'),
    },
    async ({ calendarId, eventId, sendUpdates, ...input }) => {
      try {
        const result = await client.patchEvent(calendarId, eventId, input, { sendUpdates });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Event patched', event: result },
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
  // Delete Event
  // ===========================================================================
  server.tool(
    'googlecalendar_delete_event',
    `Delete an event.

For recurring events, this deletes all instances.

Args:
  - calendarId: Calendar identifier
  - eventId: Event identifier
  - sendUpdates: Send cancellation notifications`,
    {
      calendarId: z.string().describe('Calendar ID'),
      eventId: z.string().describe('Event ID'),
      sendUpdates: z.enum(['all', 'externalOnly', 'none']).optional().describe('Send notifications'),
    },
    async ({ calendarId, eventId, sendUpdates }) => {
      try {
        await client.deleteEvent(calendarId, eventId, { sendUpdates });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `Event ${eventId} deleted` },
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
  // Import Event
  // ===========================================================================
  server.tool(
    'googlecalendar_import_event',
    `Import an event with a specified iCalendar UID.

This is used for importing events from other calendar systems.
The UID must be globally unique.

Args:
  - calendarId: Calendar identifier
  - iCalUID: Unique iCalendar identifier
  - summary: Event title
  - description: Event description
  - location: Geographic location
  - start: Start time
  - end: End time
  - attendees: List of attendees
  - recurrence: Recurrence rules
  - visibility: Event visibility
  - colorId: Color ID
  - status: Event status`,
    {
      calendarId: z.string().describe('Calendar ID'),
      iCalUID: z.string().describe('iCalendar UID'),
      summary: z.string().optional().describe('Event title'),
      description: z.string().optional().describe('Description'),
      location: z.string().optional().describe('Location'),
      start: eventDateTimeSchema.describe('Start time'),
      end: eventDateTimeSchema.describe('End time'),
      attendees: z.array(eventAttendeeSchema).optional().describe('Attendees'),
      recurrence: z.array(z.string()).optional().describe('Recurrence rules'),
      visibility: z
        .enum(['default', 'public', 'private', 'confidential'])
        .optional()
        .describe('Visibility'),
      colorId: z.string().optional().describe('Color ID'),
      status: z.enum(['confirmed', 'tentative', 'cancelled']).optional().describe('Status'),
    },
    async ({ calendarId, ...input }) => {
      try {
        const result = await client.importEvent(calendarId, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Event imported', event: result },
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
  // Move Event
  // ===========================================================================
  server.tool(
    'googlecalendar_move_event',
    `Move an event to another calendar.

The event is moved from the source calendar to the destination calendar.

Args:
  - calendarId: Source calendar identifier
  - eventId: Event identifier
  - destination: Destination calendar identifier
  - sendUpdates: Send notifications`,
    {
      calendarId: z.string().describe('Source calendar ID'),
      eventId: z.string().describe('Event ID'),
      destination: z.string().describe('Destination calendar ID'),
      sendUpdates: z.enum(['all', 'externalOnly', 'none']).optional().describe('Send notifications'),
    },
    async ({ calendarId, eventId, destination, sendUpdates }) => {
      try {
        const result = await client.moveEvent(calendarId, eventId, destination, { sendUpdates });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Event moved', event: result },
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
  // Quick Add Event
  // ===========================================================================
  server.tool(
    'googlecalendar_quick_add_event',
    `Create an event from a text string.

Parses natural language to create an event. Examples:
- "Meeting with John tomorrow at 3pm"
- "Dinner at 7pm on Friday"
- "Team standup every weekday at 9am"

Args:
  - calendarId: Calendar identifier
  - text: Natural language event description
  - sendUpdates: Send notifications`,
    {
      calendarId: z.string().describe('Calendar ID'),
      text: z.string().describe('Natural language event text'),
      sendUpdates: z.enum(['all', 'externalOnly', 'none']).optional().describe('Send notifications'),
    },
    async ({ calendarId, text, sendUpdates }) => {
      try {
        const result = await client.quickAddEvent(calendarId, text, { sendUpdates });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Event created from text', event: result },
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
  // List Event Instances
  // ===========================================================================
  server.tool(
    'googlecalendar_list_event_instances',
    `List instances of a recurring event.

Returns all instances of a recurring event within the specified time range.

Args:
  - calendarId: Calendar identifier
  - eventId: Recurring event identifier
  - maxResults: Maximum instances to return
  - pageToken: Token for pagination
  - timeMin: Lower bound (RFC3339)
  - timeMax: Upper bound (RFC3339)
  - timeZone: Time zone
  - showDeleted: Include deleted instances
  - maxAttendees: Maximum attendees per instance
  - format: Response format`,
    {
      calendarId: z.string().describe('Calendar ID'),
      eventId: z.string().describe('Recurring event ID'),
      maxResults: z.number().int().min(1).optional().describe('Max results'),
      pageToken: z.string().optional().describe('Page token'),
      timeMin: z.string().optional().describe('Start time (RFC3339)'),
      timeMax: z.string().optional().describe('End time (RFC3339)'),
      timeZone: z.string().optional().describe('Time zone'),
      showDeleted: z.boolean().optional().describe('Show deleted'),
      maxAttendees: z.number().int().optional().describe('Max attendees'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ calendarId, eventId, format, ...params }) => {
      try {
        const result = await client.listEventInstances(calendarId, eventId, params);
        return formatResponse(result, format, 'events');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
