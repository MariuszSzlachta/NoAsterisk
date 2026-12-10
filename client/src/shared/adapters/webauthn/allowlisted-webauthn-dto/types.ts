export interface AssertionResponseDto {
  readonly clientDataJSON: string;
  readonly authenticatorData: string;
  readonly signature: string;
  readonly userHandle?: string;
}

export interface AssertionDto {
  readonly id: string;
  readonly rawId: string;
  readonly type: 'public-key';
  readonly response: AssertionResponseDto;
}

export interface RegistrationResponseDto {
  readonly clientDataJSON: string;
  readonly attestationObject: string;
}

export interface RegistrationDto {
  readonly id: string;
  readonly rawId: string;
  readonly type: 'public-key';
  readonly response: RegistrationResponseDto;
}
