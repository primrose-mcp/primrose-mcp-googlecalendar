/**
 * Google Calendar MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 * It supports stateless mode with per-request OAuth credentials.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (OAuth tokens) are parsed from request headers,
 * allowing a single server deployment to serve multiple customers.
 *
 * Required Headers:
 * - X-Google-Access-Token: OAuth access token for Google Calendar API
 *
 * Optional Headers:
 * - X-Google-Refresh-Token: OAuth refresh token
 * - X-Google-Client-ID: OAuth client ID (for token refresh)
 * - X-Google-Client-Secret: OAuth client secret (for token refresh)
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createGoogleCalendarClient } from './client.js';
import {
  registerAclTools,
  registerCalendarListTools,
  registerCalendarTools,
  registerChannelsTools,
  registerColorsTools,
  registerEventTools,
  registerFreeBusyTools,
  registerSettingsTools,
} from './tools/index.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'primrose-mcp-googlecalendar';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

/**
 * McpAgent provides stateful MCP sessions backed by Durable Objects.
 *
 * NOTE: For multi-tenant deployments, use the stateless mode instead.
 */
export class GoogleCalendarMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with X-Google-Access-Token header instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended)
// =============================================================================

/**
 * Creates a stateless MCP server instance with tenant-specific credentials.
 */
function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  const client = createGoogleCalendarClient(credentials);

  // Register all tools
  registerCalendarListTools(server, client);
  registerCalendarTools(server, client);
  registerEventTools(server, client);
  registerAclTools(server, client);
  registerSettingsTools(server, client);
  registerColorsTools(server, client);
  registerFreeBusyTools(server, client);
  registerChannelsTools(server, client);

  // Test connection tool
  server.tool(
    'googlecalendar_test_connection',
    'Test the connection to the Google Calendar API',
    {},
    async () => {
      try {
        const result = await client.testConnection();
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  /**
   * Main fetch handler for the Worker
   */
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Stateless MCP endpoint
    if (url.pathname === '/mcp' && request.method === 'POST') {
      const credentials = parseTenantCredentials(request);

      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: ['X-Google-Access-Token'],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      const server = createStatelessServer(credentials);
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint for legacy clients
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Google Calendar MCP Server',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass OAuth credentials via request headers',
          required_headers: {
            'X-Google-Access-Token': 'OAuth access token for Google Calendar API',
          },
          optional_headers: {
            'X-Google-Refresh-Token': 'OAuth refresh token',
            'X-Google-Client-ID': 'OAuth client ID (for token refresh)',
            'X-Google-Client-Secret': 'OAuth client secret (for token refresh)',
          },
        },
        tools: [
          // CalendarList
          'googlecalendar_list_calendar_list',
          'googlecalendar_get_calendar_list_entry',
          'googlecalendar_insert_calendar_list_entry',
          'googlecalendar_update_calendar_list_entry',
          'googlecalendar_patch_calendar_list_entry',
          'googlecalendar_delete_calendar_list_entry',
          // Calendars
          'googlecalendar_get_calendar',
          'googlecalendar_create_calendar',
          'googlecalendar_update_calendar',
          'googlecalendar_patch_calendar',
          'googlecalendar_delete_calendar',
          'googlecalendar_clear_calendar',
          // Events
          'googlecalendar_list_events',
          'googlecalendar_get_event',
          'googlecalendar_create_event',
          'googlecalendar_update_event',
          'googlecalendar_patch_event',
          'googlecalendar_delete_event',
          'googlecalendar_import_event',
          'googlecalendar_move_event',
          'googlecalendar_quick_add_event',
          'googlecalendar_list_event_instances',
          // ACL
          'googlecalendar_list_acl',
          'googlecalendar_get_acl_rule',
          'googlecalendar_share_calendar',
          'googlecalendar_update_acl_rule',
          'googlecalendar_patch_acl_rule',
          'googlecalendar_unshare_calendar',
          // Settings
          'googlecalendar_list_settings',
          'googlecalendar_get_setting',
          // Colors
          'googlecalendar_get_colors',
          // FreeBusy
          'googlecalendar_query_freebusy',
          // Channels
          'googlecalendar_stop_channel',
          // Connection
          'googlecalendar_test_connection',
        ],
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
