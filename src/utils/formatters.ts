/**
 * Response Formatting Utilities
 *
 * Helpers for formatting tool responses in JSON or Markdown.
 */

import type {
  AclRule,
  CalendarListEntry,
  Event,
  PaginatedResponse,
  ResponseFormat,
  Setting,
} from '../types/entities.js';
import { GoogleCalendarApiError, formatErrorForLogging } from './errors.js';

/**
 * MCP tool response type
 */
export interface ToolResponse {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

/**
 * Format a successful response
 */
export function formatResponse(
  data: unknown,
  format: ResponseFormat,
  entityType: string
): ToolResponse {
  if (format === 'markdown') {
    return {
      content: [{ type: 'text', text: formatAsMarkdown(data, entityType) }],
    };
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

/**
 * Format an error response
 */
export function formatError(error: unknown): ToolResponse {
  const errorInfo = formatErrorForLogging(error);

  let message: string;
  if (error instanceof GoogleCalendarApiError) {
    message = `Error: ${error.message}`;
    if (error.retryable) {
      message += ' (retryable)';
    }
  } else if (error instanceof Error) {
    message = `Error: ${error.message}`;
  } else {
    message = `Error: ${String(error)}`;
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: message, details: errorInfo }, null, 2),
      },
    ],
    isError: true,
  };
}

/**
 * Format data as Markdown
 */
function formatAsMarkdown(data: unknown, entityType: string): string {
  if (isPaginatedResponse(data)) {
    return formatPaginatedAsMarkdown(data, entityType);
  }

  if (Array.isArray(data)) {
    return formatArrayAsMarkdown(data, entityType);
  }

  if (typeof data === 'object' && data !== null) {
    return formatObjectAsMarkdown(data as Record<string, unknown>, entityType);
  }

  return String(data);
}

/**
 * Type guard for paginated response
 */
function isPaginatedResponse(data: unknown): data is PaginatedResponse<unknown> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'items' in data &&
    Array.isArray((data as PaginatedResponse<unknown>).items)
  );
}

/**
 * Format paginated response as Markdown
 */
function formatPaginatedAsMarkdown(data: PaginatedResponse<unknown>, entityType: string): string {
  const lines: string[] = [];

  lines.push(`## ${capitalize(entityType)}`);
  lines.push('');
  lines.push(`**Showing:** ${data.count}`);

  if (data.hasMore) {
    lines.push(`**More available:** Yes (pageToken: \`${data.nextPageToken}\`)`);
  }
  lines.push('');

  if (data.items.length === 0) {
    lines.push('_No items found._');
    return lines.join('\n');
  }

  switch (entityType) {
    case 'calendars':
    case 'calendarList':
      lines.push(formatCalendarListTable(data.items as CalendarListEntry[]));
      break;
    case 'events':
      lines.push(formatEventsTable(data.items as Event[]));
      break;
    case 'acl':
      lines.push(formatAclTable(data.items as AclRule[]));
      break;
    case 'settings':
      lines.push(formatSettingsTable(data.items as Setting[]));
      break;
    default:
      lines.push(formatGenericTable(data.items));
  }

  return lines.join('\n');
}

/**
 * Format calendar list as Markdown table
 */
function formatCalendarListTable(calendars: CalendarListEntry[]): string {
  const lines: string[] = [];
  lines.push('| ID | Summary | Access Role | Time Zone |');
  lines.push('|---|---|---|---|');

  for (const cal of calendars) {
    const summary = cal.summaryOverride || cal.summary || '-';
    lines.push(
      `| ${truncate(cal.id, 40)} | ${summary} | ${cal.accessRole || '-'} | ${cal.timeZone || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format events as Markdown table
 */
function formatEventsTable(events: Event[]): string {
  const lines: string[] = [];
  lines.push('| ID | Summary | Start | End | Status |');
  lines.push('|---|---|---|---|---|');

  for (const event of events) {
    const start = event.start?.dateTime || event.start?.date || '-';
    const end = event.end?.dateTime || event.end?.date || '-';
    lines.push(
      `| ${truncate(event.id, 30)} | ${event.summary || '-'} | ${start} | ${end} | ${event.status || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format ACL rules as Markdown table
 */
function formatAclTable(rules: AclRule[]): string {
  const lines: string[] = [];
  lines.push('| ID | Role | Scope Type | Scope Value |');
  lines.push('|---|---|---|---|');

  for (const rule of rules) {
    lines.push(
      `| ${rule.id || '-'} | ${rule.role} | ${rule.scope.type} | ${rule.scope.value || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format settings as Markdown table
 */
function formatSettingsTable(settings: Setting[]): string {
  const lines: string[] = [];
  lines.push('| Setting | Value |');
  lines.push('|---|---|');

  for (const setting of settings) {
    lines.push(`| ${setting.id} | ${setting.value || '-'} |`);
  }

  return lines.join('\n');
}

/**
 * Format a generic array as Markdown table
 */
function formatGenericTable(items: unknown[]): string {
  if (items.length === 0) return '_No items_';

  const first = items[0] as Record<string, unknown>;
  const keys = Object.keys(first).slice(0, 5);

  const lines: string[] = [];
  lines.push(`| ${keys.join(' | ')} |`);
  lines.push(`|${keys.map(() => '---').join('|')}|`);

  for (const item of items) {
    const record = item as Record<string, unknown>;
    const values = keys.map((k) => String(record[k] ?? '-'));
    lines.push(`| ${values.join(' | ')} |`);
  }

  return lines.join('\n');
}

/**
 * Format an array as Markdown
 */
function formatArrayAsMarkdown(data: unknown[], entityType: string): string {
  return formatGenericTable(data);
}

/**
 * Format a single object as Markdown
 */
function formatObjectAsMarkdown(data: Record<string, unknown>, entityType: string): string {
  const lines: string[] = [];
  lines.push(`## ${capitalize(entityType.replace(/s$/, ''))}`);
  lines.push('');

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;

    if (typeof value === 'object') {
      lines.push(`**${formatKey(key)}:**`);
      lines.push('```json');
      lines.push(JSON.stringify(value, null, 2));
      lines.push('```');
    } else {
      lines.push(`**${formatKey(key)}:** ${value}`);
    }
  }

  return lines.join('\n');
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a key for display (camelCase to Title Case)
 */
function formatKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}

/**
 * Truncate a string to a maximum length
 */
function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}
