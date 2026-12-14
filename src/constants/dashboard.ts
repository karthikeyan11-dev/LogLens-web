export const DASHBOARD_COPY = {
  brandName: 'LogLens',
  workspaceName: 'LogLens Workspace',
  workspaceEnvironment: 'INVESTIGATION',
  navGroups: {
    overview: 'OVERVIEW',
    logs: 'LOGS',
  },
  navItems: {
    overview: 'Overview',
    files: 'Uploaded Files',
    entries: 'Log Entries',
  },
  breadcrumbs: {
    overview: 'OVERVIEW / DASHBOARD',
    files: 'LOGS / UPLOADED FILES',
    entries: 'LOGS / LOG ENTRIES',
    fileDetail: 'LOGS / FILE INVESTIGATION',
  },
  titles: {
    overviewPrefix: 'Welcome back,',
    overviewFallback: 'Overview',
    overviewSubtitle:
      'Monitor uploaded log files, async processing status, and parsed diagnostics.',
    files: 'Uploaded Files',
    filesSubtitle: 'Inspect, search, and manage log files queued or processed in your workspace.',
    entries: 'Log Entries',
    entriesSubtitle: 'Search and filter structured log lines across your uploaded files.',
    fileDetail: 'File Investigation',
    fileDetailSubtitle:
      'Inspect parsed entries, severity distribution, and malformed lines for this file.',
  },
  topBar: {
    uploadButton: 'Upload log',
    openMenuAria: 'Open navigation menu',
    closeMenuAria: 'Close navigation menu',
  },
  profile: {
    signOutAria: 'Sign out',
    signOutLabel: 'Sign out',
    fallbackName: 'LogLens User',
    signOutDialog: {
      title: 'Sign out of LogLens?',
      message: 'You will need to sign in again to access your log investigations.',
      confirmLabel: 'Sign out',
      cancelLabel: 'Cancel',
    },
  },
  overview: {
    documentTitle: 'Overview — LogLens',
    metrics: {
      totalFilesLabel: 'UPLOADED FILES',
      totalFilesHint: 'Showing latest workspace files',
      activeJobsLabel: 'ACTIVE JOBS',
      activeJobsHint: 'Pending or processing in worker',
      parsedEntriesLabel: 'PARSED ENTRIES',
      parsedEntriesHint: 'Across loaded log files',
      issuesDetectedLabel: 'ERRORS & WARNINGS',
      issuesDetectedHint: 'Fatal, error, and warning entries',
    },
    recentFilesTitle: 'RECENT LOG FILES',
    viewAllFiles: 'View all files',
    exploreEntries: 'Open log explorer',
    emptyRecentTitle: 'No log files uploaded yet',
    emptyRecentDescription:
      'Upload a .log or .txt file to start asynchronous parsing and investigation.',
    timelineTitle: 'ACTIVITY TIMELINE',
    timelineHourlyLabel: 'Hourly UTC',
    timelineDailyLabel: 'Daily UTC',
    timelineEmptyTitle: 'No timestamped activity yet',
    timelineEmptyDescription: 'Upload a log file with timestamps to view activity distribution.',
    timelineLegend: {
      errors: 'Errors & Fatals',
      warnings: 'Warnings',
      info: 'Info',
      other: 'Other',
    },
  },
} as const;
