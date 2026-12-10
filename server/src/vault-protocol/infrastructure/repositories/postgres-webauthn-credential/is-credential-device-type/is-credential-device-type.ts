export const isCredentialDeviceType = (
  value: string | null,
): value is 'singleDevice' | 'multiDevice' =>
  value === 'singleDevice' || value === 'multiDevice';
