/**
 * Google Calendar API Client
 *
 * Implements all Google Calendar API v3 endpoints.
 * https://developers.google.com/calendar/api/v3/reference
 */

import type {
  AclRule,
  AclRuleInput,
  Calendar,
  CalendarCreateInput,
  CalendarListEntry,
  CalendarListInsertInput,
  CalendarListUpdateInput,
  CalendarUpdateInput,
  Colors,
  Event,
  EventCreateInput,
  EventImportInput,
  EventUpdateInput,
  FreeBusyRequest,
  FreeBusyResponse,
  PaginatedResponse,
  Setting,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import { AuthenticationError, GoogleCalendarApiError, RateLimitError } from './utils/errors.js';

// =============================================================================
// Configuration
// =============================================================================

const API_BASE_URL = 'https://www.googleapis.com/calendar/v3';

// =============================================================================
// Google Calendar Client Interface
// =============================================================================

export interface GoogleCalendarClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;

  // CalendarList
  listCalendarList(params?: {
    maxResults?: number;
    pageToken?: string;
    minAccessRole?: 'freeBusyReader' | 'owner' | 'reader' | 'writer';
    showDeleted?: boolean;
    showHidden?: boolean;
  }): Promise<PaginatedResponse<CalendarListEntry>>;
  getCalendarListEntry(calendarId: string): Promise<CalendarListEntry>;
  insertCalendarListEntry(input: CalendarListInsertInput): Promise<CalendarListEntry>;
  updateCalendarListEntry(
    calendarId: string,
    input: CalendarListUpdateInput
  ): Promise<CalendarListEntry>;
  patchCalendarListEntry(
    calendarId: string,
    input: Partial<CalendarListUpdateInput>
  ): Promise<CalendarListEntry>;
  deleteCalendarListEntry(calendarId: string): Promise<void>;

  // Calendars
  getCalendar(calendarId: string): Promise<Calendar>;
  createCalendar(input: CalendarCreateInput): Promise<Calendar>;
  updateCalendar(calendarId: string, input: CalendarUpdateInput): Promise<Calendar>;
  patchCalendar(calendarId: string, input: Partial<CalendarUpdateInput>): Promise<Calendar>;
  deleteCalendar(calendarId: string): Promise<void>;
  clearCalendar(calendarId: string): Promise<void>;

  // Events
  listEvents(
    calendarId: string,
    params?: {
      maxResults?: number;
      pageToken?: string;
      timeMin?: string;
      timeMax?: string;
      q?: string;
      singleEvents?: boolean;
      orderBy?: 'startTime' | 'updated';
      showDeleted?: boolean;
      showHiddenInvitations?: boolean;
      timeZone?: string;
      updatedMin?: string;
      iCalUID?: string;
      privateExtendedProperty?: string;
      sharedExtendedProperty?: string;
      eventTypes?: string[];
    }
  ): Promise<PaginatedResponse<Event>>;
  getEvent(
    calendarId: string,
    eventId: string,
    params?: { timeZone?: string; maxAttendees?: number }
  ): Promise<Event>;
  createEvent(
    calendarId: string,
    input: EventCreateInput,
    params?: {
      sendUpdates?: 'all' | 'externalOnly' | 'none';
      conferenceDataVersion?: number;
      maxAttendees?: number;
      supportsAttachments?: boolean;
    }
  ): Promise<Event>;
  updateEvent(
    calendarId: string,
    eventId: string,
    input: EventUpdateInput,
    params?: {
      sendUpdates?: 'all' | 'externalOnly' | 'none';
      conferenceDataVersion?: number;
      maxAttendees?: number;
      supportsAttachments?: boolean;
    }
  ): Promise<Event>;
  patchEvent(
    calendarId: string,
    eventId: string,
    input: Partial<EventUpdateInput>,
    params?: {
      sendUpdates?: 'all' | 'externalOnly' | 'none';
      conferenceDataVersion?: number;
      maxAttendees?: number;
      supportsAttachments?: boolean;
    }
  ): Promise<Event>;
  deleteEvent(
    calendarId: string,
    eventId: string,
    params?: { sendUpdates?: 'all' | 'externalOnly' | 'none' }
  ): Promise<void>;
  importEvent(calendarId: string, input: EventImportInput): Promise<Event>;
  moveEvent(
    calendarId: string,
    eventId: string,
    destination: string,
    params?: { sendUpdates?: 'all' | 'externalOnly' | 'none' }
  ): Promise<Event>;
  quickAddEvent(
    calendarId: string,
    text: string,
    params?: { sendUpdates?: 'all' | 'externalOnly' | 'none' }
  ): Promise<Event>;
  listEventInstances(
    calendarId: string,
    eventId: string,
    params?: {
      maxResults?: number;
      pageToken?: string;
      timeMin?: string;
      timeMax?: string;
      timeZone?: string;
      showDeleted?: boolean;
      maxAttendees?: number;
    }
  ): Promise<PaginatedResponse<Event>>;

  // ACL
  listAcl(
    calendarId: string,
    params?: {
      maxResults?: number;
      pageToken?: string;
      showDeleted?: boolean;
    }
  ): Promise<PaginatedResponse<AclRule>>;
  getAclRule(calendarId: string, ruleId: string): Promise<AclRule>;
  insertAclRule(
    calendarId: string,
    input: AclRuleInput,
    params?: { sendNotifications?: boolean }
  ): Promise<AclRule>;
  updateAclRule(
    calendarId: string,
    ruleId: string,
    input: AclRuleInput,
    params?: { sendNotifications?: boolean }
  ): Promise<AclRule>;
  patchAclRule(
    calendarId: string,
    ruleId: string,
    input: Partial<AclRuleInput>,
    params?: { sendNotifications?: boolean }
  ): Promise<AclRule>;
  deleteAclRule(calendarId: string, ruleId: string): Promise<void>;

  // Settings
  listSettings(params?: { maxResults?: number; pageToken?: string }): Promise<
    PaginatedResponse<Setting>
  >;
  getSetting(settingId: string): Promise<Setting>;

  // Colors
  getColors(): Promise<Colors>;

  // FreeBusy
  queryFreeBusy(request: FreeBusyRequest): Promise<FreeBusyResponse>;

  // Channels
  stopChannel(channel: { id: string; resourceId: string }): Promise<void>;
}

// =============================================================================
// Google Calendar Client Implementation
// =============================================================================

class GoogleCalendarClientImpl implements GoogleCalendarClient {
  private credentials: TenantCredentials;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    if (!this.credentials.accessToken) {
      throw new AuthenticationError(
        'No credentials provided. Include X-Google-Access-Token header.'
      );
    }

    return {
      Authorization: `Bearer ${this.credentials.accessToken}`,
      'Content-Type': 'application/json',
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    queryParams?: Record<string, string | number | boolean | undefined>
  ): Promise<T> {
    let url = `${API_BASE_URL}${endpoint}`;

    // Add query parameters
    if (queryParams) {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(queryParams)) {
        if (value !== undefined) {
          params.set(key, String(value));
        }
      }
      const queryString = params.toString();
      if (queryString) {
        url += `?${queryString}`;
      }
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    // Handle rate limiting
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded', retryAfter ? parseInt(retryAfter, 10) : 60);
    }

    // Handle authentication errors
    if (response.status === 401 || response.status === 403) {
      throw new AuthenticationError('Authentication failed. Check your OAuth access token.');
    }

    // Handle other errors
    if (!response.ok) {
      const errorBody = await response.text();
      let message = `API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.error?.message || errorJson.message || message;
      } catch {
        // Use default message
      }
      throw new GoogleCalendarApiError(message, response.status);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      await this.listCalendarList({ maxResults: 1 });
      return { connected: true, message: 'Successfully connected to Google Calendar API' };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // CalendarList
  // ===========================================================================

  async listCalendarList(params?: {
    maxResults?: number;
    pageToken?: string;
    minAccessRole?: 'freeBusyReader' | 'owner' | 'reader' | 'writer';
    showDeleted?: boolean;
    showHidden?: boolean;
  }): Promise<PaginatedResponse<CalendarListEntry>> {
    const response = await this.request<{
      items?: CalendarListEntry[];
      nextPageToken?: string;
    }>('/users/me/calendarList', { method: 'GET' }, params as Record<string, string | number | boolean | undefined>);

    return {
      items: response.items || [],
      count: response.items?.length || 0,
      hasMore: !!response.nextPageToken,
      nextPageToken: response.nextPageToken,
    };
  }

  async getCalendarListEntry(calendarId: string): Promise<CalendarListEntry> {
    return this.request<CalendarListEntry>(`/users/me/calendarList/${encodeURIComponent(calendarId)}`);
  }

  async insertCalendarListEntry(input: CalendarListInsertInput): Promise<CalendarListEntry> {
    return this.request<CalendarListEntry>('/users/me/calendarList', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateCalendarListEntry(
    calendarId: string,
    input: CalendarListUpdateInput
  ): Promise<CalendarListEntry> {
    return this.request<CalendarListEntry>(`/users/me/calendarList/${encodeURIComponent(calendarId)}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async patchCalendarListEntry(
    calendarId: string,
    input: Partial<CalendarListUpdateInput>
  ): Promise<CalendarListEntry> {
    return this.request<CalendarListEntry>(`/users/me/calendarList/${encodeURIComponent(calendarId)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  }

  async deleteCalendarListEntry(calendarId: string): Promise<void> {
    await this.request<void>(`/users/me/calendarList/${encodeURIComponent(calendarId)}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Calendars
  // ===========================================================================

  async getCalendar(calendarId: string): Promise<Calendar> {
    return this.request<Calendar>(`/calendars/${encodeURIComponent(calendarId)}`);
  }

  async createCalendar(input: CalendarCreateInput): Promise<Calendar> {
    return this.request<Calendar>('/calendars', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateCalendar(calendarId: string, input: CalendarUpdateInput): Promise<Calendar> {
    return this.request<Calendar>(`/calendars/${encodeURIComponent(calendarId)}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async patchCalendar(calendarId: string, input: Partial<CalendarUpdateInput>): Promise<Calendar> {
    return this.request<Calendar>(`/calendars/${encodeURIComponent(calendarId)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  }

  async deleteCalendar(calendarId: string): Promise<void> {
    await this.request<void>(`/calendars/${encodeURIComponent(calendarId)}`, {
      method: 'DELETE',
    });
  }

  async clearCalendar(calendarId: string): Promise<void> {
    await this.request<void>(`/calendars/${encodeURIComponent(calendarId)}/clear`, {
      method: 'POST',
    });
  }

  // ===========================================================================
  // Events
  // ===========================================================================

  async listEvents(
    calendarId: string,
    params?: {
      maxResults?: number;
      pageToken?: string;
      timeMin?: string;
      timeMax?: string;
      q?: string;
      singleEvents?: boolean;
      orderBy?: 'startTime' | 'updated';
      showDeleted?: boolean;
      showHiddenInvitations?: boolean;
      timeZone?: string;
      updatedMin?: string;
      iCalUID?: string;
      privateExtendedProperty?: string;
      sharedExtendedProperty?: string;
      eventTypes?: string[];
    }
  ): Promise<PaginatedResponse<Event>> {
    const { eventTypes, ...rest } = params || {};
    const queryParams: Record<string, string | number | boolean | undefined> = { ...rest };
    if (eventTypes) {
      queryParams.eventTypes = eventTypes.join(',');
    }

    const response = await this.request<{
      items?: Event[];
      nextPageToken?: string;
    }>(`/calendars/${encodeURIComponent(calendarId)}/events`, { method: 'GET' }, queryParams);

    return {
      items: response.items || [],
      count: response.items?.length || 0,
      hasMore: !!response.nextPageToken,
      nextPageToken: response.nextPageToken,
    };
  }

  async getEvent(
    calendarId: string,
    eventId: string,
    params?: { timeZone?: string; maxAttendees?: number }
  ): Promise<Event> {
    return this.request<Event>(
      `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`,
      { method: 'GET' },
      params as Record<string, string | number | boolean | undefined>
    );
  }

  async createEvent(
    calendarId: string,
    input: EventCreateInput,
    params?: {
      sendUpdates?: 'all' | 'externalOnly' | 'none';
      conferenceDataVersion?: number;
      maxAttendees?: number;
      supportsAttachments?: boolean;
    }
  ): Promise<Event> {
    return this.request<Event>(
      `/calendars/${encodeURIComponent(calendarId)}/events`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
      params as Record<string, string | number | boolean | undefined>
    );
  }

  async updateEvent(
    calendarId: string,
    eventId: string,
    input: EventUpdateInput,
    params?: {
      sendUpdates?: 'all' | 'externalOnly' | 'none';
      conferenceDataVersion?: number;
      maxAttendees?: number;
      supportsAttachments?: boolean;
    }
  ): Promise<Event> {
    return this.request<Event>(
      `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`,
      {
        method: 'PUT',
        body: JSON.stringify(input),
      },
      params as Record<string, string | number | boolean | undefined>
    );
  }

  async patchEvent(
    calendarId: string,
    eventId: string,
    input: Partial<EventUpdateInput>,
    params?: {
      sendUpdates?: 'all' | 'externalOnly' | 'none';
      conferenceDataVersion?: number;
      maxAttendees?: number;
      supportsAttachments?: boolean;
    }
  ): Promise<Event> {
    return this.request<Event>(
      `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      },
      params as Record<string, string | number | boolean | undefined>
    );
  }

  async deleteEvent(
    calendarId: string,
    eventId: string,
    params?: { sendUpdates?: 'all' | 'externalOnly' | 'none' }
  ): Promise<void> {
    await this.request<void>(
      `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`,
      { method: 'DELETE' },
      params as Record<string, string | number | boolean | undefined>
    );
  }

  async importEvent(calendarId: string, input: EventImportInput): Promise<Event> {
    return this.request<Event>(`/calendars/${encodeURIComponent(calendarId)}/events/import`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async moveEvent(
    calendarId: string,
    eventId: string,
    destination: string,
    params?: { sendUpdates?: 'all' | 'externalOnly' | 'none' }
  ): Promise<Event> {
    return this.request<Event>(
      `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}/move`,
      { method: 'POST' },
      { destination, ...params }
    );
  }

  async quickAddEvent(
    calendarId: string,
    text: string,
    params?: { sendUpdates?: 'all' | 'externalOnly' | 'none' }
  ): Promise<Event> {
    return this.request<Event>(
      `/calendars/${encodeURIComponent(calendarId)}/events/quickAdd`,
      { method: 'POST' },
      { text, ...params }
    );
  }

  async listEventInstances(
    calendarId: string,
    eventId: string,
    params?: {
      maxResults?: number;
      pageToken?: string;
      timeMin?: string;
      timeMax?: string;
      timeZone?: string;
      showDeleted?: boolean;
      maxAttendees?: number;
    }
  ): Promise<PaginatedResponse<Event>> {
    const response = await this.request<{
      items?: Event[];
      nextPageToken?: string;
    }>(
      `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}/instances`,
      { method: 'GET' },
      params as Record<string, string | number | boolean | undefined>
    );

    return {
      items: response.items || [],
      count: response.items?.length || 0,
      hasMore: !!response.nextPageToken,
      nextPageToken: response.nextPageToken,
    };
  }

  // ===========================================================================
  // ACL
  // ===========================================================================

  async listAcl(
    calendarId: string,
    params?: {
      maxResults?: number;
      pageToken?: string;
      showDeleted?: boolean;
    }
  ): Promise<PaginatedResponse<AclRule>> {
    const response = await this.request<{
      items?: AclRule[];
      nextPageToken?: string;
    }>(
      `/calendars/${encodeURIComponent(calendarId)}/acl`,
      { method: 'GET' },
      params as Record<string, string | number | boolean | undefined>
    );

    return {
      items: response.items || [],
      count: response.items?.length || 0,
      hasMore: !!response.nextPageToken,
      nextPageToken: response.nextPageToken,
    };
  }

  async getAclRule(calendarId: string, ruleId: string): Promise<AclRule> {
    return this.request<AclRule>(
      `/calendars/${encodeURIComponent(calendarId)}/acl/${encodeURIComponent(ruleId)}`
    );
  }

  async insertAclRule(
    calendarId: string,
    input: AclRuleInput,
    params?: { sendNotifications?: boolean }
  ): Promise<AclRule> {
    return this.request<AclRule>(
      `/calendars/${encodeURIComponent(calendarId)}/acl`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
      params as Record<string, string | number | boolean | undefined>
    );
  }

  async updateAclRule(
    calendarId: string,
    ruleId: string,
    input: AclRuleInput,
    params?: { sendNotifications?: boolean }
  ): Promise<AclRule> {
    return this.request<AclRule>(
      `/calendars/${encodeURIComponent(calendarId)}/acl/${encodeURIComponent(ruleId)}`,
      {
        method: 'PUT',
        body: JSON.stringify(input),
      },
      params as Record<string, string | number | boolean | undefined>
    );
  }

  async patchAclRule(
    calendarId: string,
    ruleId: string,
    input: Partial<AclRuleInput>,
    params?: { sendNotifications?: boolean }
  ): Promise<AclRule> {
    return this.request<AclRule>(
      `/calendars/${encodeURIComponent(calendarId)}/acl/${encodeURIComponent(ruleId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      },
      params as Record<string, string | number | boolean | undefined>
    );
  }

  async deleteAclRule(calendarId: string, ruleId: string): Promise<void> {
    await this.request<void>(
      `/calendars/${encodeURIComponent(calendarId)}/acl/${encodeURIComponent(ruleId)}`,
      { method: 'DELETE' }
    );
  }

  // ===========================================================================
  // Settings
  // ===========================================================================

  async listSettings(params?: {
    maxResults?: number;
    pageToken?: string;
  }): Promise<PaginatedResponse<Setting>> {
    const response = await this.request<{
      items?: Setting[];
      nextPageToken?: string;
    }>('/users/me/settings', { method: 'GET' }, params as Record<string, string | number | boolean | undefined>);

    return {
      items: response.items || [],
      count: response.items?.length || 0,
      hasMore: !!response.nextPageToken,
      nextPageToken: response.nextPageToken,
    };
  }

  async getSetting(settingId: string): Promise<Setting> {
    return this.request<Setting>(`/users/me/settings/${encodeURIComponent(settingId)}`);
  }

  // ===========================================================================
  // Colors
  // ===========================================================================

  async getColors(): Promise<Colors> {
    return this.request<Colors>('/colors');
  }

  // ===========================================================================
  // FreeBusy
  // ===========================================================================

  async queryFreeBusy(request: FreeBusyRequest): Promise<FreeBusyResponse> {
    return this.request<FreeBusyResponse>('/freeBusy', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // ===========================================================================
  // Channels
  // ===========================================================================

  async stopChannel(channel: { id: string; resourceId: string }): Promise<void> {
    await this.request<void>('/channels/stop', {
      method: 'POST',
      body: JSON.stringify(channel),
    });
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create a Google Calendar client instance with tenant-specific credentials.
 */
export function createGoogleCalendarClient(credentials: TenantCredentials): GoogleCalendarClient {
  return new GoogleCalendarClientImpl(credentials);
}
