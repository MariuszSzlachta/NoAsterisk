import { ForbiddenException } from '@nestjs/common';

export class StepUpRequiredException extends ForbiddenException {
  constructor() {
    super({ code: 'STEP_UP_REQUIRED', message: 'step-up-required' });
  }
}
