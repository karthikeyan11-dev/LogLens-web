import {
  ListAllLogEntriesLimitEnum,
  ListAllLogEntriesSeverityEnum,
  ListAllLogEntriesSortByEnum,
  ListAllLogEntriesSortOrderEnum,
  ListLogFilesSortByEnum,
  ListLogFilesSortOrderEnum,
  ListLogFilesStatusEnum,
} from '@/api/sdk';

export const LOG_POLL_INTERVAL_MS = 2500;
export const LOG_FILES_DEFAULT_LIMIT = 20;
export const LOG_ENTRIES_DEFAULT_LIMIT = ListAllLogEntriesLimitEnum.NUMBER_20;
export const LOG_ENTRIES_LIMIT_VALUES = [
  ListAllLogEntriesLimitEnum.NUMBER_20,
  ListAllLogEntriesLimitEnum.NUMBER_50,
  ListAllLogEntriesLimitEnum.NUMBER_100,
] as const;
export const LOGGERS_DEFAULT_LIMIT = 15;
export const LOG_FILES_FILTER_LIMIT = 15;
export const ERROR_GROUPS_DEFAULT_LIMIT = 5;
export const SEARCH_DEBOUNCE_MS = 500;
export const LOG_UPLOAD_MAX_SIZE_MB = 10;
export const LOG_UPLOAD_ALLOWED_EXTENSIONS = ['.log', '.txt'] as const;

export const PROCESSING_STATUS_LABELS: Record<ListLogFilesStatusEnum, string> = {
  [ListLogFilesStatusEnum.Pending]: 'Pending',
  [ListLogFilesStatusEnum.Processing]: 'Processing',
  [ListLogFilesStatusEnum.Completed]: 'Completed',
  [ListLogFilesStatusEnum.CompletedWithErrors]: 'Completed with errors',
  [ListLogFilesStatusEnum.Failed]: 'Failed',
};

export const SEVERITY_LABELS: Record<ListAllLogEntriesSeverityEnum, string> = {
  [ListAllLogEntriesSeverityEnum.Fatal]: 'FATAL',
  [ListAllLogEntriesSeverityEnum.Error]: 'ERROR',
  [ListAllLogEntriesSeverityEnum.Warn]: 'WARN',
  [ListAllLogEntriesSeverityEnum.Info]: 'INFO',
  [ListAllLogEntriesSeverityEnum.Debug]: 'DEBUG',
  [ListAllLogEntriesSeverityEnum.Trace]: 'TRACE',
  [ListAllLogEntriesSeverityEnum.Unknown]: 'UNKNOWN',
};

export const LOG_FILES_COPY = {
  documentTitle: 'Uploaded Files — LogLens',
  searchPlaceholder: 'Search by filename...',
  statusAllOption: 'All statuses',
  sortLabels: {
    [ListLogFilesSortByEnum.CreatedAt]: 'Uploaded date',
    [ListLogFilesSortByEnum.OriginalFilename]: 'Filename',
    [ListLogFilesSortByEnum.FileSizeBytes]: 'File size',
    [ListLogFilesSortByEnum.ParsedEntryCount]: 'Parsed entries',
    [ListLogFilesSortByEnum.ProcessingStatus]: 'Status',
  },
  orderLabels: {
    [ListLogFilesSortOrderEnum.Desc]: 'Descending',
    [ListLogFilesSortOrderEnum.Asc]: 'Ascending',
  },
  columns: {
    filename: 'File',
    status: 'Status',
    size: 'Size',
    entries: 'Entries',
    malformed: 'Malformed',
    uploadedAt: 'Uploaded',
    actions: 'Actions',
  },
  inspectAction: 'Inspect',
  deleteAction: 'Delete',
  emptyTitle: 'No matching log files',
  emptyDescription: 'Adjust your search or status filter, or upload a new log file.',
  deleteModalTitle: 'Delete log file',
  deleteModalMessage:
    'This permanently removes the file metadata and all associated parsed log entries. This action cannot be undone.',
  deleteConfirmLabel: 'Delete file',
  deleteCancelLabel: 'Cancel',
} as const;

export const LOG_UPLOAD_COPY = {
  title: 'Upload log file',
  subtitle: 'Files are stored in Redis and processed asynchronously by LogLens workers.',
  dropzoneTitle: 'Click to select a log file',
  dropzoneHint: `Supported formats: ${LOG_UPLOAD_ALLOWED_EXTENSIONS.join(', ')} (max ${String(LOG_UPLOAD_MAX_SIZE_MB)} MB)`,
  selectedFileLabel: 'Selected file',
  submitLabel: 'Queue for processing',
  submittingLabel: 'Uploading...',
  cancelLabel: 'Cancel',
  errors: {
    missingFile: 'Please select a .log or .txt file to upload.',
    unsupportedExtension: 'Only .log and .txt files are supported.',
    emptyFile: 'Selected file cannot be empty.',
    fileTooLarge: `File exceeds the ${String(LOG_UPLOAD_MAX_SIZE_MB)} MB upload limit.`,
  },
} as const;

export const LOG_ENTRIES_COPY = {
  documentTitle: 'Log Entries — LogLens',
  searchPlaceholder: 'Search log messages...',
  searchHelpAria: 'How message search works',
  searchHelpTooltip:
    'Matches whole words in log messages (case-insensitive). Use spaces for multiple terms or "quotes" for exact phrases.',
  loggerAllOption: 'All loggers',
  loggerSearchPlaceholder: 'Search loggers...',
  loggerLoadingMoreLabel: 'Loading more loggers...',
  loggerEmptySearchLabel: 'No matching loggers',
  allFilesOption: 'All files',
  fileFilterAria: 'Filter by file',
  fileSearchPlaceholder: 'Search files...',
  fileLoadingMoreLabel: 'Loading more files...',
  fileEmptySearchLabel: 'No matching files',
  severityAllOption: 'All severities',
  malformedAllOption: 'All entries',
  malformedOnlyOption: 'Malformed only',
  validOnlyOption: 'Valid only',
  clearFiltersLabel: 'Reset filters',
  sortLabels: {
    [ListAllLogEntriesSortByEnum.Timestamp]: 'Timestamp',
    [ListAllLogEntriesSortByEnum.LineNumber]: 'Line number',
    [ListAllLogEntriesSortByEnum.Severity]: 'Severity',
  },
  orderLabels: {
    [ListAllLogEntriesSortOrderEnum.Desc]: 'Descending',
    [ListAllLogEntriesSortOrderEnum.Asc]: 'Ascending',
  },
  columns: {
    line: 'Line',
    timestamp: 'Timestamp',
    severity: 'Severity',
    logger: 'Logger',
    message: 'Message',
  },
  emptyTitle: 'No log entries found',
  emptyDescription: 'Try clearing filters or searching with different keywords.',
  backToFilesLabel: 'Back to files',
  exportCsvLabel: 'Export CSV',
  exportingCsvLabel: 'Exporting...',
  fingerprintFilterLabel: 'Filtered by error pattern',
  clearFingerprintLabel: 'Clear pattern',
  analytics: {
    severityTitle: 'Severity Distribution',
    severityHelpAria: 'About File Severity Distribution',
    severityHelpTooltip:
      'Aggregates parsed severity counts and parse health for this specific log file, including malformed and untimestamped line totals.',
    untimestampedPrefix: 'Untimestamped entries:',
    parsedPrefix: 'Parsed:',
    malformedPrefix: 'Malformed:',
    errorGroupsTitle: 'Repeated Error Groups',
    errorGroupsSubtitle: 'Normalized recurring FATAL, ERROR, and WARN patterns',
    errorGroupsEmptyTitle: 'No repeated error groups',
    errorGroupsEmptyDescription: 'No FATAL, ERROR, or WARN entries were found in this file.',
    filterGroupAction: 'Filter entries',
    activeGroupAction: 'Filtering',
    errorGroupColumns: {
      severity: 'Severity',
      occurrences: 'Count',
      pattern: 'Normalized Pattern',
      lastSeen: 'Last Seen',
      action: 'Inspect',
    },
  },
  drawer: {
    title: 'Log Entry Details',
    closeAria: 'Close details',
    lineRange: 'Line range',
    timestamp: 'Timestamp',
    severity: 'Severity',
    logger: 'Logger',
    thread: 'Thread',
    fingerprint: 'Fingerprint',
    normalizedMessage: 'Normalized message',
    parseErrorReason: 'Parse error reason',
    rawContent: 'Raw content',
    notAvailable: '—',
  },
} as const;

export const PAGINATION_COPY = {
  navAriaLabel: 'Pagination',
  limitAriaLabel: 'Rows per page',
  limitSuffix: '/ page',
  previousLabel: 'Previous',
  nextLabel: 'Next',
  pageAriaPrefix: 'Go to page',
  ellipsis: '...',
  pagePrefix: 'Page',
  showingPrefix: 'Showing',
  itemsSuffix: 'items',
  endOfResults: 'End of results',
} as const;

export const LOG_TOAST_MESSAGES = {
  uploadQueuedSuccess: 'Log file queued for background processing.',
  deleteSuccess: 'Log file and parsed entries deleted.',
  exportCsvSuccess: 'CSV investigation report downloaded.',
} as const;

export const COMMON_UI_COPY = {
  loadingLabel: 'Loading...',
  loadingFileSummaryLabel: 'Loading file summary...',
  errorTitle: 'Unable to load data',
  fileErrorTitle: 'Unable to load log file summary',
  retryLabel: 'Retry',
} as const;

export const DATE_RANGE_COPY = {
  placeholder: 'Date range',
  ariaLabel: 'Filter by date range',
  clearAria: 'Clear date range',
  prevMonthAria: 'Previous month',
  nextMonthAria: 'Next month',
  prevYearsAria: 'Previous years',
  nextYearsAria: 'Next years',
  selectYearAria: 'Select year',
  clearLabel: 'Clear',
  applyHint: 'Click a date twice for a single day',
  helpAria: 'How date range selection works',
  helpTooltip:
    'Click a start date and an end date to filter a range. To filter a single day, click the same date twice.',
  weekdays: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const,
  months: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ] as const,
} as const;
