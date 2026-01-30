/**
 * Google Calendar Entity Types
 *
 * Type definitions based on Google Calendar API v3
 * https://developers.google.com/calendar/api/v3/reference
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  /** Maximum number of entries returned on one result page */
  maxResults?: number;
  /** Token specifying which result page to return */
  pageToken?: string;
}

export interface PaginatedResponse<T> {
  /** Array of items */
  items: T[];
  /** Number of items in this response */
  count: number;
  /** Whether more items are available */
  hasMore: boolean;
  /** Token used to access the next page */
  nextPageToken?: string;
}

// =============================================================================
// DateTime Types
// =============================================================================

export interface EventDateTime {
  /** The date in YYYY-MM-DD format (for all-day events) */
  date?: string;
  /** The time in RFC3339 format (for timed events) */
  dateTime?: string;
  /** The time zone (IANA Time Zone Database name) */
  timeZone?: string;
}

// =============================================================================
// Calendar
// =============================================================================

export interface Calendar {
  /** Identifier of the calendar */
  id: string;
  /** Title of the calendar */
  summary: string;
  /** Description of the calendar */
  description?: string;
  /** Geographic location of the calendar as free-form text */
  location?: string;
  /** The time zone of the calendar */
  timeZone?: string;
  /** ETag of the resource */
  etag?: string;
  /** Type of the resource ("calendar#calendar") */
  kind?: string;
}

export interface CalendarCreateInput {
  /** Title of the calendar */
  summary: string;
  /** Description of the calendar */
  description?: string;
  /** Geographic location */
  location?: string;
  /** The time zone */
  timeZone?: string;
}

export interface CalendarUpdateInput {
  /** Title of the calendar */
  summary?: string;
  /** Description of the calendar */
  description?: string;
  /** Geographic location */
  location?: string;
  /** The time zone */
  timeZone?: string;
}

// =============================================================================
// CalendarList (User's calendar entries)
// =============================================================================

export interface CalendarListEntry {
  /** Identifier of the calendar */
  id: string;
  /** Title of the calendar */
  summary: string;
  /** The summary that the authenticated user has set for this calendar */
  summaryOverride?: string;
  /** Description of the calendar */
  description?: string;
  /** Geographic location */
  location?: string;
  /** The time zone of the calendar */
  timeZone?: string;
  /** The color of the calendar */
  colorId?: string;
  /** The background color of the calendar */
  backgroundColor?: string;
  /** The foreground color of the calendar */
  foregroundColor?: string;
  /** Whether the calendar has been hidden from the list */
  hidden?: boolean;
  /** Whether the calendar content shows up in the calendar UI */
  selected?: boolean;
  /** The effective access role that the authenticated user has on the calendar */
  accessRole?: 'freeBusyReader' | 'reader' | 'writer' | 'owner';
  /** The default reminders that the authenticated user has for this calendar */
  defaultReminders?: EventReminder[];
  /** Whether the calendar is the primary calendar of the authenticated user */
  primary?: boolean;
  /** Whether this calendar list entry has been deleted from the calendar list */
  deleted?: boolean;
  /** Type of the resource */
  kind?: string;
  /** ETag of the resource */
  etag?: string;
}

export interface CalendarListInsertInput {
  /** Identifier of the calendar */
  id: string;
  /** The color of the calendar */
  colorId?: string;
  /** The background color of the calendar (hex) */
  backgroundColor?: string;
  /** The foreground color of the calendar (hex) */
  foregroundColor?: string;
  /** Whether the calendar has been hidden from the list */
  hidden?: boolean;
  /** Whether the calendar content shows up in the calendar UI */
  selected?: boolean;
  /** The summary that the authenticated user has set for this calendar */
  summaryOverride?: string;
  /** The default reminders that the authenticated user has for this calendar */
  defaultReminders?: EventReminder[];
}

export interface CalendarListUpdateInput {
  /** The color of the calendar */
  colorId?: string;
  /** The background color of the calendar */
  backgroundColor?: string;
  /** The foreground color of the calendar */
  foregroundColor?: string;
  /** Whether the calendar has been hidden from the list */
  hidden?: boolean;
  /** Whether the calendar content shows up in the calendar UI */
  selected?: boolean;
  /** The summary that the authenticated user has set for this calendar */
  summaryOverride?: string;
  /** The default reminders that the authenticated user has for this calendar */
  defaultReminders?: EventReminder[];
}

// =============================================================================
// Event
// =============================================================================

export interface Event {
  /** Identifier of the event */
  id: string;
  /** Status of the event */
  status?: 'confirmed' | 'tentative' | 'cancelled';
  /** Title of the event */
  summary?: string;
  /** Description of the event */
  description?: string;
  /** Geographic location of the event */
  location?: string;
  /** The color of the event */
  colorId?: string;
  /** The creator of the event */
  creator?: EventPerson;
  /** The organizer of the event */
  organizer?: EventPerson;
  /** The start time of the event */
  start?: EventDateTime;
  /** The end time of the event */
  end?: EventDateTime;
  /** Whether the end time is actually unspecified */
  endTimeUnspecified?: boolean;
  /** Information about the event's recurrence */
  recurrence?: string[];
  /** For an instance of a recurring event, the id of the recurring event to which this instance belongs */
  recurringEventId?: string;
  /** Whether the organizer corresponds to the calendar on which this copy of the event appears */
  originalStartTime?: EventDateTime;
  /** The event's visibility */
  visibility?: 'default' | 'public' | 'private' | 'confidential';
  /** The event's iCalendar UID */
  iCalUID?: string;
  /** The order of the event within the sequence of events with the same organizer */
  sequence?: number;
  /** The attendees of the event */
  attendees?: EventAttendee[];
  /** Whether attendees may have been omitted from the event's representation */
  attendeesOmitted?: boolean;
  /** Extended properties of the event */
  extendedProperties?: {
    private?: Record<string, string>;
    shared?: Record<string, string>;
  };
  /** A link to a Hangout or Google Meet meeting */
  hangoutLink?: string;
  /** Google Meet conference data */
  conferenceData?: ConferenceData;
  /** File attachments */
  attachments?: EventAttachment[];
  /** Whether guests can invite others */
  guestsCanInviteOthers?: boolean;
  /** Whether guests can modify the event */
  guestsCanModify?: boolean;
  /** Whether guests can see other guests */
  guestsCanSeeOtherGuests?: boolean;
  /** Whether this is a private event copy */
  privateCopy?: boolean;
  /** Whether this is a locked event */
  locked?: boolean;
  /** Information about reminders for the event */
  reminders?: {
    useDefault: boolean;
    overrides?: EventReminder[];
  };
  /** Source from which the event was created */
  source?: {
    url: string;
    title: string;
  };
  /** The HTML link of the event */
  htmlLink?: string;
  /** Creation time of the event */
  created?: string;
  /** Last modification time of the event */
  updated?: string;
  /** Type of the resource */
  kind?: string;
  /** ETag of the resource */
  etag?: string;
  /** Event type: 'default', 'outOfOffice', 'focusTime', 'workingLocation' */
  eventType?: 'default' | 'outOfOffice' | 'focusTime' | 'workingLocation';
}

export interface EventPerson {
  /** The person's Profile ID (if available) */
  id?: string;
  /** The person's email address */
  email?: string;
  /** The person's name (if available) */
  displayName?: string;
  /** Whether this represents the calendar on which this copy of the event appears */
  self?: boolean;
}

export interface EventAttendee {
  /** The attendee's Profile ID (if available) */
  id?: string;
  /** The attendee's email address */
  email: string;
  /** The attendee's name */
  displayName?: string;
  /** Whether the attendee is the organizer */
  organizer?: boolean;
  /** Whether this is an optional attendee */
  optional?: boolean;
  /** Whether this represents the calendar on which this copy of the event appears */
  self?: boolean;
  /** Whether the attendee is a resource */
  resource?: boolean;
  /** The attendee's response status */
  responseStatus?: 'needsAction' | 'declined' | 'tentative' | 'accepted';
  /** The attendee's response comment */
  comment?: string;
  /** Number of additional guests */
  additionalGuests?: number;
}

export interface EventReminder {
  /** The method used by this reminder */
  method: 'email' | 'popup';
  /** Number of minutes before the start of the event */
  minutes: number;
}

export interface EventAttachment {
  /** URL link to the attachment */
  fileUrl: string;
  /** Attachment title */
  title?: string;
  /** MIME type of the attachment */
  mimeType?: string;
  /** URL link to the attachment's icon */
  iconLink?: string;
  /** ID of the attached file */
  fileId?: string;
}

export interface ConferenceData {
  /** The type of conference solution */
  createRequest?: {
    requestId: string;
    conferenceSolutionKey?: { type: string };
    status?: { statusCode: string };
  };
  /** Information about the conference entry points */
  entryPoints?: ConferenceEntryPoint[];
  /** Information about the conference solution */
  conferenceSolution?: {
    key: { type: string };
    name: string;
    iconUri: string;
  };
  /** The ID of the conference */
  conferenceId?: string;
  /** Additional notes (such as instructions) */
  notes?: string;
}

export interface ConferenceEntryPoint {
  /** The type of conference entry point */
  entryPointType: 'video' | 'phone' | 'sip' | 'more';
  /** The URI of the entry point */
  uri?: string;
  /** The label for the URI */
  label?: string;
  /** The PIN for the entry point */
  pin?: string;
  /** The access code for the entry point */
  accessCode?: string;
  /** The meeting code for the entry point */
  meetingCode?: string;
  /** The passcode for the entry point */
  passcode?: string;
  /** The password for the entry point */
  password?: string;
}

export interface EventCreateInput {
  /** Title of the event */
  summary: string;
  /** Description of the event */
  description?: string;
  /** Geographic location */
  location?: string;
  /** The start time of the event */
  start: EventDateTime;
  /** The end time of the event */
  end: EventDateTime;
  /** The attendees of the event */
  attendees?: EventAttendee[];
  /** Recurrence rules (RRULE, EXRULE, RDATE, EXDATE) */
  recurrence?: string[];
  /** The event's visibility */
  visibility?: 'default' | 'public' | 'private' | 'confidential';
  /** The color of the event */
  colorId?: string;
  /** Information about reminders for the event */
  reminders?: {
    useDefault: boolean;
    overrides?: EventReminder[];
  };
  /** Google Meet conference data */
  conferenceData?: ConferenceData;
  /** Whether guests can invite others */
  guestsCanInviteOthers?: boolean;
  /** Whether guests can modify the event */
  guestsCanModify?: boolean;
  /** Whether guests can see other guests */
  guestsCanSeeOtherGuests?: boolean;
}

export interface EventUpdateInput {
  /** Title of the event */
  summary?: string;
  /** Description of the event */
  description?: string;
  /** Geographic location */
  location?: string;
  /** The start time of the event */
  start?: EventDateTime;
  /** The end time of the event */
  end?: EventDateTime;
  /** The attendees of the event */
  attendees?: EventAttendee[];
  /** Recurrence rules */
  recurrence?: string[];
  /** The event's visibility */
  visibility?: 'default' | 'public' | 'private' | 'confidential';
  /** The color of the event */
  colorId?: string;
  /** Status of the event */
  status?: 'confirmed' | 'tentative' | 'cancelled';
  /** Information about reminders for the event */
  reminders?: {
    useDefault: boolean;
    overrides?: EventReminder[];
  };
  /** Google Meet conference data */
  conferenceData?: ConferenceData;
  /** Whether guests can invite others */
  guestsCanInviteOthers?: boolean;
  /** Whether guests can modify the event */
  guestsCanModify?: boolean;
  /** Whether guests can see other guests */
  guestsCanSeeOtherGuests?: boolean;
}

export interface EventImportInput {
  /** The event's iCalendar UID */
  iCalUID: string;
  /** Title of the event */
  summary?: string;
  /** Description of the event */
  description?: string;
  /** Geographic location */
  location?: string;
  /** The start time of the event */
  start: EventDateTime;
  /** The end time of the event */
  end: EventDateTime;
  /** The attendees of the event */
  attendees?: EventAttendee[];
  /** Recurrence rules */
  recurrence?: string[];
  /** The event's visibility */
  visibility?: 'default' | 'public' | 'private' | 'confidential';
  /** The color of the event */
  colorId?: string;
  /** Status of the event */
  status?: 'confirmed' | 'tentative' | 'cancelled';
}

// =============================================================================
// ACL (Access Control List)
// =============================================================================

export interface AclRule {
  /** Identifier of the ACL rule */
  id?: string;
  /** The role assigned to the scope */
  role: 'none' | 'freeBusyReader' | 'reader' | 'writer' | 'owner';
  /** The scope of the rule */
  scope: {
    /** The type of the scope */
    type: 'default' | 'user' | 'group' | 'domain';
    /** The email address of a user or group, or domain name */
    value?: string;
  };
  /** ETag of the resource */
  etag?: string;
  /** Type of the resource */
  kind?: string;
}

export interface AclRuleInput {
  /** The role assigned to the scope */
  role: 'none' | 'freeBusyReader' | 'reader' | 'writer' | 'owner';
  /** The scope of the rule */
  scope: {
    /** The type of the scope */
    type: 'default' | 'user' | 'group' | 'domain';
    /** The email address of a user or group, or domain name */
    value?: string;
  };
}

// =============================================================================
// Settings
// =============================================================================

export interface Setting {
  /** The id of the user setting */
  id: string;
  /** Value of the user setting */
  value?: string;
  /** ETag of the resource */
  etag?: string;
  /** Type of the resource */
  kind?: string;
}

// =============================================================================
// Colors
// =============================================================================

export interface Colors {
  /** A global palette of calendar colors */
  calendar?: Record<
    string,
    {
      background: string;
      foreground: string;
    }
  >;
  /** A global palette of event colors */
  event?: Record<
    string,
    {
      background: string;
      foreground: string;
    }
  >;
  /** Last modification time of the colors */
  updated?: string;
  /** Type of the resource */
  kind?: string;
}

// =============================================================================
// FreeBusy
// =============================================================================

export interface FreeBusyRequest {
  /** The start of the interval for the query formatted as per RFC3339 */
  timeMin: string;
  /** The end of the interval for the query formatted as per RFC3339 */
  timeMax: string;
  /** Time zone used in the response. Optional. The default is UTC. */
  timeZone?: string;
  /** Maximal number of calendars for which FreeBusy information is to be provided. Optional. Maximum value is 50. */
  groupExpansionMax?: number;
  /** Maximal number of calendar identifiers to be provided for a single group. Optional. */
  calendarExpansionMax?: number;
  /** List of calendars and/or groups to query */
  items: Array<{ id: string }>;
}

export interface FreeBusyResponse {
  /** The start of the interval */
  timeMin?: string;
  /** The end of the interval */
  timeMax?: string;
  /** List of free/busy information for calendars */
  calendars?: Record<
    string,
    {
      busy: Array<{
        start: string;
        end: string;
      }>;
      errors?: Array<{
        domain: string;
        reason: string;
      }>;
    }
  >;
  /** Expansion of groups */
  groups?: Record<
    string,
    {
      calendars: string[];
      errors?: Array<{
        domain: string;
        reason: string;
      }>;
    }
  >;
  /** Type of the resource */
  kind?: string;
}

// =============================================================================
// Channel (for push notifications)
// =============================================================================

export interface Channel {
  /** A UUID that identifies this channel */
  id: string;
  /** An arbitrary string delivered to the target address with each notification */
  token?: string;
  /** The type of delivery mechanism used for this channel */
  type: 'web_hook';
  /** The address where notifications are delivered for this channel */
  address: string;
  /** Additional parameters controlling delivery channel behavior */
  params?: Record<string, string>;
  /** A version number of the resource */
  resourceId?: string;
  /** An opaque ID that identifies the resource being watched */
  resourceUri?: string;
  /** Date and time of notification channel expiration, as a Unix timestamp in milliseconds */
  expiration?: string;
  /** Type of the resource */
  kind?: string;
}

// =============================================================================
// Response Format
// =============================================================================

export type ResponseFormat = 'json' | 'markdown';
