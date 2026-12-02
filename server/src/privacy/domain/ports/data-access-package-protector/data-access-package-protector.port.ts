export interface DataAccessPackageProtectorPort {
  seal(body: string, context: string): string;
  open(ciphertext: string, context: string): string;
  fingerprint(value: string): string;
}
