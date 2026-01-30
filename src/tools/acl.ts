/**
 * ACL (Access Control List) Tools
 *
 * MCP tools for managing calendar sharing and access permissions.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GoogleCalendarClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const aclScopeSchema = z.object({
  type: z
    .enum(['default', 'user', 'group', 'domain'])
    .describe('Scope type: default (public), user, group, or domain'),
  value: z
    .string()
    .optional()
    .describe('Email for user/group, domain name for domain, omit for default'),
});

export function registerAclTools(server: McpServer, client: GoogleCalendarClient): void {
  // ===========================================================================
  // List ACL Rules
  // ===========================================================================
  server.tool(
    'googlecalendar_list_acl',
    `List access control rules for a calendar.

Returns all sharing rules and permissions for the specified calendar.

Args:
  - calendarId: Calendar identifier
  - maxResults: Maximum rules to return
  - pageToken: Token for pagination
  - showDeleted: Include deleted rules
  - format: Response format`,
    {
      calendarId: z.string().describe('Calendar ID'),
      maxResults: z.number().int().min(1).optional().describe('Max results'),
      pageToken: z.string().optional().describe('Page token'),
      showDeleted: z.boolean().optional().describe('Show deleted rules'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ calendarId, format, ...params }) => {
      try {
        const result = await client.listAcl(calendarId, params);
        return formatResponse(result, format, 'acl');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get ACL Rule
  // ===========================================================================
  server.tool(
    'googlecalendar_get_acl_rule',
    `Get a specific access control rule.

Args:
  - calendarId: Calendar identifier
  - ruleId: ACL rule identifier (e.g., 'user:email@example.com')
  - format: Response format`,
    {
      calendarId: z.string().describe('Calendar ID'),
      ruleId: z.string().describe('ACL rule ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ calendarId, ruleId, format }) => {
      try {
        const result = await client.getAclRule(calendarId, ruleId);
        return formatResponse(result, format, 'aclRule');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Insert ACL Rule (Share Calendar)
  // ===========================================================================
  server.tool(
    'googlecalendar_share_calendar',
    `Share a calendar by creating an access control rule.

Role descriptions:
- none: Remove access
- freeBusyReader: Can see free/busy only
- reader: Can see all event details
- writer: Can edit events
- owner: Full control (can share and delete the calendar)

Scope types:
- default: Public access (no value needed)
- user: Share with a specific user (value = email)
- group: Share with a Google group (value = group email)
- domain: Share with everyone in a domain (value = domain name)

Args:
  - calendarId: Calendar identifier
  - role: Access level to grant
  - scope: Who to share with
  - sendNotifications: Whether to send sharing notification`,
    {
      calendarId: z.string().describe('Calendar ID'),
      role: z
        .enum(['none', 'freeBusyReader', 'reader', 'writer', 'owner'])
        .describe('Access role'),
      scope: aclScopeSchema.describe('Scope of the rule'),
      sendNotifications: z.boolean().optional().describe('Send notification email'),
    },
    async ({ calendarId, role, scope, sendNotifications }) => {
      try {
        const result = await client.insertAclRule(calendarId, { role, scope }, { sendNotifications });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'Calendar shared', aclRule: result },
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
  // Update ACL Rule
  // ===========================================================================
  server.tool(
    'googlecalendar_update_acl_rule',
    `Update an access control rule (full update).

Args:
  - calendarId: Calendar identifier
  - ruleId: ACL rule identifier
  - role: New access level
  - scope: Scope of the rule
  - sendNotifications: Whether to send notification`,
    {
      calendarId: z.string().describe('Calendar ID'),
      ruleId: z.string().describe('ACL rule ID'),
      role: z
        .enum(['none', 'freeBusyReader', 'reader', 'writer', 'owner'])
        .describe('Access role'),
      scope: aclScopeSchema.describe('Scope of the rule'),
      sendNotifications: z.boolean().optional().describe('Send notification email'),
    },
    async ({ calendarId, ruleId, role, scope, sendNotifications }) => {
      try {
        const result = await client.updateAclRule(
          calendarId,
          ruleId,
          { role, scope },
          { sendNotifications }
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'ACL rule updated', aclRule: result },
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
  // Patch ACL Rule
  // ===========================================================================
  server.tool(
    'googlecalendar_patch_acl_rule',
    `Partially update an access control rule.

Only updates the specified fields.

Args:
  - calendarId: Calendar identifier
  - ruleId: ACL rule identifier
  - role: New access level
  - sendNotifications: Whether to send notification`,
    {
      calendarId: z.string().describe('Calendar ID'),
      ruleId: z.string().describe('ACL rule ID'),
      role: z
        .enum(['none', 'freeBusyReader', 'reader', 'writer', 'owner'])
        .optional()
        .describe('Access role'),
      sendNotifications: z.boolean().optional().describe('Send notification email'),
    },
    async ({ calendarId, ruleId, role, sendNotifications }) => {
      try {
        const input: { role?: 'none' | 'freeBusyReader' | 'reader' | 'writer' | 'owner' } = {};
        if (role) input.role = role;
        const result = await client.patchAclRule(calendarId, ruleId, input, { sendNotifications });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: 'ACL rule patched', aclRule: result },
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
  // Delete ACL Rule (Unshare)
  // ===========================================================================
  server.tool(
    'googlecalendar_unshare_calendar',
    `Remove calendar sharing by deleting an access control rule.

Args:
  - calendarId: Calendar identifier
  - ruleId: ACL rule identifier to delete`,
    {
      calendarId: z.string().describe('Calendar ID'),
      ruleId: z.string().describe('ACL rule ID'),
    },
    async ({ calendarId, ruleId }) => {
      try {
        await client.deleteAclRule(calendarId, ruleId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { success: true, message: `ACL rule ${ruleId} deleted` },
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
