import { ADMIN_TAB_IDS } from '#pages/AdminPage/useAdminTabs/admin-tab-ids';
import type { AdminTabId } from '#pages/AdminPage/useAdminTabs/types';

export const isAdminTabId = (value: string): value is AdminTabId =>
  ADMIN_TAB_IDS.some((tabId) => tabId === value);
