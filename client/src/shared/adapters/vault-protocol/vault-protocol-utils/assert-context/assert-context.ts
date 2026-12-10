export const assertContext = (header: object, context: object): void => {
  const headerValue = Object.entries(header);
  const contextValue = Object.entries(context);
  const matches = ['accountId', 'workspaceId', 'vaultId', 'keyId'].every(
    (key) =>
      headerValue.find(([name]) => name === key)?.[1] ===
      contextValue.find(([name]) => name === key)?.[1],
  );
  if (!matches) {
    throw new Error('Vault context mismatch');
  }
};
