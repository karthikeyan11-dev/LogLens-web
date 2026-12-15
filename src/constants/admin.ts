import {
  ContactInquirySummaryCategoryEnum,
  ContactInquirySummaryStatusEnum,
  ListAdminInquiriesLimitEnum,
  ListAdminUsersLimitEnum,
  ListAdminUsersRoleEnum,
  ListAdminUsersSortByEnum,
  ListAdminUsersSortOrderEnum,
} from '@/api/sdk';
import type { SelectOption } from '@/components/common/AppSelectView';

export type AdminUserStatusFilter = 'all' | 'active' | 'inactive';
export type AdminInquiryStatusFilter = 'all' | ContactInquirySummaryStatusEnum;

export const ADMIN_INQUIRIES_DEFAULT_LIMIT: ListAdminInquiriesLimitEnum =
  ListAdminInquiriesLimitEnum.NUMBER_20;

export const ADMIN_INQUIRIES_LIMIT_OPTIONS: readonly SelectOption[] = [
  { value: String(ListAdminInquiriesLimitEnum.NUMBER_10), label: '10 / page' },
  { value: String(ListAdminInquiriesLimitEnum.NUMBER_20), label: '20 / page' },
  { value: String(ListAdminInquiriesLimitEnum.NUMBER_50), label: '50 / page' },
] as const;

export const ADMIN_INQUIRIES_TRIAGE_OPTIONS: readonly {
  readonly value: ContactInquirySummaryStatusEnum;
  readonly label: string;
}[] = [
  { value: ContactInquirySummaryStatusEnum.Open, label: 'Open' },
  { value: ContactInquirySummaryStatusEnum.InReview, label: 'In Review' },
  { value: ContactInquirySummaryStatusEnum.Resolved, label: 'Resolved' },
] as const;

export const ADMIN_INQUIRIES_STATUS_OPTIONS: readonly {
  readonly value: AdminInquiryStatusFilter;
  readonly label: string;
}[] = [{ value: 'all', label: 'All' }, ...ADMIN_INQUIRIES_TRIAGE_OPTIONS] as const;

export const ADMIN_INQUIRIES_TRANSITION_OPTIONS: Record<
  ContactInquirySummaryStatusEnum,
  readonly SelectOption<ContactInquirySummaryStatusEnum>[]
> = {
  [ContactInquirySummaryStatusEnum.Open]: [
    { value: ContactInquirySummaryStatusEnum.InReview, label: 'In Review' },
    { value: ContactInquirySummaryStatusEnum.Resolved, label: 'Resolved' },
  ],
  [ContactInquirySummaryStatusEnum.InReview]: [
    { value: ContactInquirySummaryStatusEnum.Resolved, label: 'Resolved' },
  ],
  [ContactInquirySummaryStatusEnum.Resolved]: [],
};

export const ADMIN_INQUIRIES_CATEGORY_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'All topics' },
  { value: ContactInquirySummaryCategoryEnum.Discussion, label: 'Discussion' },
  { value: ContactInquirySummaryCategoryEnum.BugReport, label: 'Bug Report' },
] as const;

export const ADMIN_USERS_DEFAULT_LIMIT: ListAdminUsersLimitEnum = ListAdminUsersLimitEnum.NUMBER_20;

export const ADMIN_USERS_LIMIT_OPTIONS: readonly SelectOption[] = [
  { value: String(ListAdminUsersLimitEnum.NUMBER_10), label: '10 / page' },
  { value: String(ListAdminUsersLimitEnum.NUMBER_20), label: '20 / page' },
  { value: String(ListAdminUsersLimitEnum.NUMBER_50), label: '50 / page' },
] as const;

export const ADMIN_USERS_STATUS_OPTIONS: readonly {
  readonly value: AdminUserStatusFilter;
  readonly label: string;
}[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
] as const;

export const ADMIN_USERS_ROLE_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'All roles' },
  { value: ListAdminUsersRoleEnum.User, label: 'User' },
  { value: ListAdminUsersRoleEnum.SuperAdmin, label: 'Super Admin' },
] as const;

export const ADMIN_USERS_SORT_BY_OPTIONS: readonly SelectOption[] = [
  { value: ListAdminUsersSortByEnum.CreatedAt, label: 'Joined date' },
  { value: ListAdminUsersSortByEnum.LastLoginAt, label: 'Last login' },
  { value: ListAdminUsersSortByEnum.Name, label: 'Name' },
  { value: ListAdminUsersSortByEnum.Email, label: 'Email' },
] as const;

export const ADMIN_USERS_SORT_ORDER_OPTIONS: readonly SelectOption[] = [
  { value: ListAdminUsersSortOrderEnum.Desc, label: 'Descending' },
  { value: ListAdminUsersSortOrderEnum.Asc, label: 'Ascending' },
] as const;

export const ADMIN_COPY = {
  overview: {
    metrics: {
      totalUsersLabel: 'TOTAL USERS',
      activeAccountsLabel: 'ACTIVE ACCOUNTS',
      totalFilesLabel: 'PLATFORM LOG FILES',
      parsedEntriesLabel: 'PARSED LOG ENTRIES',
    },
    processingHealthTitle: 'PLATFORM PROCESSING & STORAGE',
    processingHealthSubtitle: 'Live aggregate across all workspaces and background workers.',
    storageLabel: 'Total ingested storage',
    statuses: {
      completed: 'Completed',
      completedWithErrors: 'Completed w/ Errors',
      pending: 'Pending Queue',
      processing: 'Processing',
      failed: 'Failed',
    },
    manageUsersAction: 'Manage users',
    charts: {
      outcomesTitle: 'FILE PROCESSING OUTCOMES',
      outcomesHelpAria: 'About File Processing Outcomes',
      outcomesHelpTooltip:
        'Distribution of all uploaded log files across the platform by worker processing outcome.',
      outcomesCenterUnit: 'Files',
      outcomesLabels: {
        completed: 'Completed',
        completedWithErrors: 'Completed w/ Errors',
        queued: 'Pending / Processing',
        failed: 'Failed',
      },
      governanceTitle: 'USER GOVERNANCE & PARSE QUALITY',
      governanceHelpAria: 'About User Governance and Parse Quality',
      governanceHelpTooltip:
        'Compares platform account status and role distribution alongside global log-line parse quality.',
      userAccountsPrefix: 'User Accounts',
      activeLabel: 'Active',
      inactiveLabel: 'Inactive',
      standardUsersLabel: 'Standard Users',
      superAdminsLabel: 'Super Admins',
      ingestionQualityPrefix: 'Ingestion Quality',
      linesUnit: 'lines',
      cleanParsedLabel: 'Clean Parsed Entries',
      malformedLabel: 'Malformed Lines',
      errorGroupsSuffix: 'Recurring Error Groups',
    },
  },
  users: {
    searchPlaceholder: 'Search by name or email...',
    searchTooltip: 'Case-insensitive search across user full name and email address.',
    statusToggleAriaLabel: 'Filter users by account status',
    roleFilterAriaLabel: 'Filter by role',
    sortByAriaLabel: 'Sort users by',
    sortOrderAriaLabel: 'Sort order',
    limitAriaLabel: 'Users per page',
    resetFiltersLabel: 'Reset filters',
    columns: {
      user: 'USER',
      role: 'ROLE',
      status: 'STATUS',
      lastLogin: 'LAST LOGIN',
      createdAt: 'JOINED',
      action: 'ACTION',
    },
    roles: {
      superAdmin: 'SUPER ADMIN',
      user: 'USER',
    },
    statuses: {
      active: 'Active',
      inactive: 'Inactive',
    },
    actions: {
      activate: 'Activate',
      deactivate: 'Deactivate',
      protected: 'Protected',
      selfTag: 'You',
    },
    emptyTitle: 'No matching users found',
    emptyDescription: 'Try adjusting your search query, status toggle, or role filter.',
    pagination: {
      navAriaLabel: 'Users pagination',
      previousLabel: 'Previous',
      nextLabel: 'Next',
      pagePrefix: 'Page',
      ofPrefix: 'of',
      showingPrefix: 'Showing',
      usersSuffix: 'users',
      ellipsis: '...',
      pageAriaPrefix: 'Go to page',
    },
    confirmDialog: {
      activateTitle: 'Activate user account?',
      activateMessagePrefix: 'Restore platform access for',
      activateConfirm: 'Activate',
      deactivateTitle: 'Deactivate user account?',
      deactivateMessagePrefix: 'Revoke active sessions and block sign-in for',
      deactivateConfirm: 'Deactivate',
      cancelLabel: 'Cancel',
    },
  },
  inquiries: {
    searchPlaceholder: 'Search sender, subject, or message...',
    searchAriaLabel: 'Search inquiries and bug reports',
    searchTooltip: 'Matches sender name, email, subject, or message content.',
    searchTooltipAriaLabel: 'Search inquiries instructions',
    statusToggleAriaLabel: 'Filter inquiries by triage status',
    categoryAriaLabel: 'Filter inquiries by topic',
    limitAriaLabel: 'Inquiries per page',
    resetFiltersLabel: 'Reset filters',
    columns: {
      sender: 'SENDER',
      topic: 'TOPIC',
      subject: 'SUBJECT & MESSAGE',
      status: 'STATUS',
      submitted: 'SUBMITTED',
      action: 'ACTION',
    },
    categories: {
      discussion: 'DISCUSSION',
      bugReport: 'BUG REPORT',
    },
    statuses: {
      open: 'Open',
      inReview: 'In Review',
      resolved: 'Resolved',
    },
    actions: {
      inspect: 'Inspect',
      statusSelectLabel: 'Update status',
      statusSelectAriaLabel: 'Update inquiry triage status',
      finalizedLabel: 'Finalized',
      close: 'Close',
    },
    confirmDialog: {
      inReviewTitle: 'Move inquiry to In Review?',
      inReviewMessagePrefix: 'This will mark',
      inReviewMessageSuffix: 'as In Review. Once moved, it cannot be returned to Open.',
      inReviewConfirm: 'Move to In Review',
      resolvedTitle: 'Mark inquiry as Resolved?',
      resolvedMessagePrefix: 'This will permanently mark',
      resolvedMessageSuffix: 'as Resolved. Once resolved, this status cannot be undone.',
      resolvedConfirm: 'Mark Resolved',
      cancelLabel: 'Cancel',
    },
    emptyTitle: 'No inquiries or bug reports found',
    emptyDescription: 'Submissions from the landing page contact form will appear here for triage.',
    detailModal: {
      title: 'Inquiry Details',
      fromLabel: 'From',
      submittedLabel: 'Submitted',
      resolvedLabel: 'Resolved',
      messageLabel: 'Message',
      triageLabel: 'Update Triage Status',
    },
    pagination: {
      navAriaLabel: 'Inquiries pagination',
      previousLabel: 'Previous',
      nextLabel: 'Next',
      pagePrefix: 'Page',
      ofPrefix: 'of',
      showingPrefix: 'Showing',
      inquiriesSuffix: 'inquiries',
      ellipsis: '...',
      pageAriaPrefix: 'Go to page',
    },
  },
} as const;
