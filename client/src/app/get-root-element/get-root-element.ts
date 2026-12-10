export const getRootElement = (): HTMLElement => {
  const rootElement = document.getElementById('root');
  if (rootElement === null) {
    throw new Error('Root element not found');
  }

  return rootElement;
};
