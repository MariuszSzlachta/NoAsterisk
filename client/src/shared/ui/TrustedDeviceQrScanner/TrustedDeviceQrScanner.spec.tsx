import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TrustedDeviceQrScanner } from '#shared/ui/TrustedDeviceQrScanner/TrustedDeviceQrScanner';

interface MockMediaTrack {
  readonly stop: () => void;
}

interface MockMediaStream {
  readonly getTracks: () => ReadonlyArray<MockMediaTrack>;
}

interface MockBarcodeResult {
  readonly rawValue: string;
}

describe('TrustedDeviceQrScanner', () => {
  it('reports unsupported browser capability and renders an accessible video', () => {
    const onError = vi.fn<() => void>();
    render(
      <TrustedDeviceQrScanner
        active
        onScan={vi.fn<() => void>()}
        onError={onError}
      />,
    );
    expect(
      screen.getByLabelText('Trusted-device QR scanner'),
    ).toBeInTheDocument();
    expect(onError).toHaveBeenCalledWith(
      'QR scanning is not supported in this browser',
    );
  });

  it('does not request camera access when inactive', () => {
    const getUserMedia = vi.fn<() => void>();
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia },
    });
    render(
      <TrustedDeviceQrScanner
        active={false}
        onScan={vi.fn<() => void>()}
        onError={vi.fn<() => void>()}
      />,
    );
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it('requests the camera and forwards the first decoded QR value', async () => {
    const onScan = vi.fn<() => void>();
    const stop = vi.fn<() => void>();
    const play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockResolvedValue(undefined);
    const getUserMedia = vi
      .fn<() => Promise<MockMediaStream>>()
      .mockResolvedValue({
        getTracks: () => [{ stop }],
      });
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia },
    });
    vi.stubGlobal(
      'BarcodeDetector',
      class {
        detect = vi
          .fn<() => Promise<ReadonlyArray<MockBarcodeResult>>>()
          .mockResolvedValue([{ rawValue: 'noasterisk-qr-payload' }]);
      },
    );
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn<() => void>());

    const view = render(
      <TrustedDeviceQrScanner
        active
        onScan={onScan}
        onError={vi.fn<() => void>()}
      />,
    );

    await waitFor(() => {
      expect(onScan).toHaveBeenCalledWith('noasterisk-qr-payload');
    });
    expect(getUserMedia).toHaveBeenCalledWith({
      video: { facingMode: { ideal: 'environment' } },
      audio: false,
    });
    expect(stop).toHaveBeenCalled();
    view.unmount();
    play.mockRestore();
    vi.unstubAllGlobals();
  });

  it('reports a camera permission failure without exposing the browser error', async () => {
    const onError = vi.fn<(error: string) => void>();
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi
          .fn<() => Promise<MockMediaStream>>()
          .mockRejectedValue(new Error('private browser detail')),
      },
    });
    vi.stubGlobal(
      'BarcodeDetector',
      class {
        detect = vi.fn<() => Promise<ReadonlyArray<MockBarcodeResult>>>();
      },
    );

    render(
      <TrustedDeviceQrScanner
        active
        onScan={vi.fn<(value: string) => void>()}
        onError={onError}
      />,
    );

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith(
        'Camera permission is required to scan the QR code',
      );
    });
    expect(onError).not.toHaveBeenCalledWith('private browser detail');
    vi.unstubAllGlobals();
  });
});
