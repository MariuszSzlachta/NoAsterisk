import { useEffect, useEffectEvent, useRef } from 'react';

interface BarcodeDetectorLike {
  readonly detect: (
    source: HTMLVideoElement,
  ) => Promise<ReadonlyArray<{ readonly rawValue?: string }>>;
}

interface BarcodeDetectorConstructorLike {
  new (options?: {
    readonly formats?: ReadonlyArray<string>;
  }): BarcodeDetectorLike;
}

declare global {
  var BarcodeDetector: BarcodeDetectorConstructorLike | undefined;
}

interface TrustedDeviceQrScannerProps {
  readonly onScan: (value: string) => void;
  readonly onError: (error: string) => void;
  readonly active: boolean;
}

export const TrustedDeviceQrScanner = ({
  onScan,
  onError,
  active,
}: TrustedDeviceQrScannerProps): React.JSX.Element => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reportScan = useEffectEvent(onScan);
  const reportError = useEffectEvent(onError);

  useEffect(() => {
    if (!active) {
      return;
    }

    const video = videoRef.current;
    const detectorConstructor = globalThis.BarcodeDetector;
    const detector =
      detectorConstructor === undefined
        ? undefined
        : new detectorConstructor({ formats: ['qr_code'] });
    if (
      video === null ||
      detector === undefined ||
      !Reflect.has(navigator, 'mediaDevices') ||
      !Reflect.has(navigator.mediaDevices, 'getUserMedia')
    ) {
      reportError('QR scanning is not supported in this browser');
      return;
    }

    const controller = new AbortController();
    const ABORTED = Symbol('aborted');
    const abortPromise = new Promise<typeof ABORTED>((resolve) => {
      controller.signal.addEventListener(
        'abort',
        () => {
          resolve(ABORTED);
        },
        { once: true },
      );
    });
    const streamPromise = navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false,
    });
    controller.signal.addEventListener(
      'abort',
      () => {
        void streamPromise.then(
          (stream) => {
            stream.getTracks().forEach((track) => {
              track.stop();
            });
          },
          () => {},
        );
      },
      { once: true },
    );
    const stop = (): void => {
      controller.abort();
      const source = video.srcObject;
      if (source instanceof MediaStream) {
        source.getTracks().forEach((track) => {
          track.stop();
        });
      }

      video.srcObject = null;
    };
    const scan = async (): Promise<void> => {
      try {
        const results = await Promise.race([
          detector.detect(video),
          abortPromise,
        ]);
        if (results === ABORTED) {
          return;
        }

        const value = results.find(
          (result) =>
            typeof result.rawValue === 'string' && result.rawValue.length > 0,
        )?.rawValue;
        if (value !== undefined) {
          reportScan(value);
          stop();
          return;
        }
      } catch {
        // A frame can be unavailable while the camera is starting; retry safely.
      }
      requestAnimationFrame(() => void scan());
    };
    void (async () => {
      try {
        const stream = await Promise.race([streamPromise, abortPromise]);
        if (stream === ABORTED) {
          return;
        }

        video.srcObject = stream;
        const playback = await Promise.race([
          video.play().then(() => true),
          abortPromise,
        ]);
        if (playback === ABORTED) {
          return;
        }

        requestAnimationFrame(() => void scan());
      } catch {
        stop();
        reportError('Camera permission is required to scan the QR code');
      }
    })();
    return () => {
      stop();
    };
  }, [active]);

  return (
    <video
      ref={videoRef}
      className="mx-auto aspect-square w-full rounded-md bg-black object-cover"
      muted
      playsInline
      aria-label="Trusted-device QR scanner"
    />
  );
};
