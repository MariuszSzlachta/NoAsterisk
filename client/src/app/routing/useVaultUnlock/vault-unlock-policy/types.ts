export interface BootstrapEnvelopeState {
  readonly deviceEnvelope?: string;
  readonly passkeyEnvelope?: string;
  readonly securityProfile?: 'standard' | 'high-security';
}
