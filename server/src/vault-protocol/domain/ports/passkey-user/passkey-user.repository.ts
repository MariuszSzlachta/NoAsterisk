import type { PasskeyUser } from '@vault-protocol/domain/ports/passkey-user/types';

export interface PasskeyUserRepository {
  findById(id: string): Promise<PasskeyUser | undefined>;
  findByEmail(email: string): Promise<PasskeyUser | undefined>;
}
