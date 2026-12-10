import { HttpStatus } from '@nestjs/common';
import { StepUpRequiredException } from '@shared/auth/step-up-required.exception';

describe('StepUpRequiredException', () => {
  it('preserves the forbidden status and public response body', () => {
    const exception = new StepUpRequiredException();

    expect(exception.getStatus()).toBe(HttpStatus.FORBIDDEN);
    expect(exception.getResponse()).toEqual({
      code: 'STEP_UP_REQUIRED',
      message: 'step-up-required',
    });
  });
});
