import {
  useCallback,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

import { buildTooltipStyle } from '#shared/ui/Tooltip/build-tooltip-style';
import { resolveTooltipPlacement } from '#shared/ui/Tooltip/resolve-tooltip-placement';
import { TOOLTIP_CONFIG } from '#shared/ui/Tooltip/tooltip-config';
import type { TooltipPlacement } from '#shared/ui/Tooltip/types';

interface TooltipProps {
  readonly content: string;
  readonly children: ReactNode;
  readonly placement?: TooltipPlacement;
  readonly maxWidth?: number;
  readonly className?: string;
  readonly noFlip?: boolean;
  readonly flipThreshold?: number;
  readonly clampTo?: string;
  readonly edgeGap?: number;
}

export const Tooltip = ({
  content,
  children,
  placement = 'top',
  maxWidth = TOOLTIP_CONFIG.defaultMaxWidth,
  className,
  noFlip = false,
  flipThreshold = TOOLTIP_CONFIG.defaultFlipThreshold,
  clampTo: _clampTo,
  edgeGap = TOOLTIP_CONFIG.defaultEdgeGap,
}: TooltipProps): React.JSX.Element => {
  const id = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useCallback(
    (node: HTMLSpanElement | null) => {
      if (!node || !triggerRef.current) {
        return;
      }

      // The portal's measured edges are available only after mounting; clamp the rendered node to the viewport.
      const tipRect = node.getBoundingClientRect();
      const vw = window.innerWidth;
      const rightClamp =
        tipRect.right > vw - edgeGap ? vw - tipRect.width - edgeGap : undefined;
      const clampedLeft = tipRect.left < edgeGap ? edgeGap : rightClamp;
      if (clampedLeft !== undefined) {
        setStyle((currentStyle) => ({
          ...currentStyle,
          left: clampedLeft,
          transform: 'translateY(-100%)',
        }));
      }
    },
    [edgeGap],
  );
  const [visible, setVisible] = useState(false);
  const [style, setStyle] = useState<CSSProperties>({});

  const show = useCallback((): void => {
    const el = triggerRef.current;
    if (!el) {
      return;
    }

    const rect = el.getBoundingClientRect();

    const resolved = resolveTooltipPlacement({
      placement,
      noFlip,
      flipThreshold,
      triggerTop: rect.top,
      triggerBottom: rect.bottom,
      viewportHeight: window.innerHeight,
    });

    const centerX = rect.left + rect.width / 2;

    switch (resolved) {
      case 'top':
        setStyle({
          top: rect.top - TOOLTIP_CONFIG.gap,
          left: centerX,
          transform: 'translate(-50%, -100%)',
        });
        break;
      case 'bottom':
        setStyle({
          top: rect.bottom + TOOLTIP_CONFIG.gap,
          left: centerX,
          transform: 'translate(-50%, 0)',
        });
        break;
      case 'left':
        setStyle({
          top: rect.top + rect.height / 2,
          left: rect.left - TOOLTIP_CONFIG.gap,
          transform: 'translate(-100%, -50%)',
        });
        break;
      case 'right':
        setStyle({
          top: rect.top + rect.height / 2,
          left: rect.right + TOOLTIP_CONFIG.gap,
          transform: 'translate(0, -50%)',
        });
        break;
    }

    setVisible(true);
  }, [placement, noFlip, flipThreshold]);

  const hide = useCallback((): void => {
    setVisible(false);
  }, []);

  return (
    <>
      <span
        ref={triggerRef}
        className="inline-flex max-w-full"
        tabIndex={0}
        aria-describedby={id}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        {children}
      </span>
      {visible &&
        createPortal(
          <span
            ref={tooltipRef}
            id={id}
            role="tooltip"
            className={`${TOOLTIP_CONFIG.classes} ${className ?? TOOLTIP_CONFIG.defaultTextClass}`}
            style={buildTooltipStyle(style, maxWidth)}
          >
            {content}
          </span>,
          document.body,
        )}
    </>
  );
};
