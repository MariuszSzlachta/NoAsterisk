export const deviceKey = (
  userId: string,
  workspaceId: string,
  deviceId: string,
): string => `${userId}:${workspaceId}:${deviceId}`;
