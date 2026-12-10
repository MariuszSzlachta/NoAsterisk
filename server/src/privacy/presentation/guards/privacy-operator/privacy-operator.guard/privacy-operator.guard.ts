import {
  Inject,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import type { PrivacyOperatorRequest } from '@privacy/presentation/dto/privacy-operator/types';
import { PRIVACY_OPERATORS } from '@privacy/application/constants/privacy-operators';

@Injectable()
export class PrivacyOperatorGuard implements CanActivate {
  constructor(
    @Inject(PRIVACY_OPERATORS) private readonly operators: ReadonlySet<string>,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const { user } = context
      .switchToHttp()
      .getRequest<Partial<Pick<PrivacyOperatorRequest, 'user'>>>();
    return user?.role === 'Superuser' && this.operators.has(user.userId);
  }
}
