import {
  ListAdminUsersLimitEnum,
  ListAdminUsersRoleEnum,
  ListAdminUsersSortByEnum,
  ListAdminUsersSortOrderEnum,
} from '@/api/sdk';
import type { SelectOption } from '@/components/common/AppSelectView';

export type AdminUserStatusFilter = 'all' | 'active' | 'inactive';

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
} as const;
