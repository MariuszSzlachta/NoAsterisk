import { isAdminTabId } from '#pages/AdminPage/useAdminTabs/is-admin-tab-id';
import type { AdminTabId } from '#pages/AdminPage/useAdminTabs/types';

export const reduceAdminTab = (
  activeTab: AdminTabId,
  requestedTab: string,
): AdminTabId => (isAdminTabId(requestedTab) ? requestedTab : activeTab);
