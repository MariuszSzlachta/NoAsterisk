export const isAuthenticatorTransport = (
  value: string,
): value is AuthenticatorTransport =>
  value === 'ble' ||
  value === 'hybrid' ||
  value === 'internal' ||
  value === 'nfc' ||
  value === 'usb';
