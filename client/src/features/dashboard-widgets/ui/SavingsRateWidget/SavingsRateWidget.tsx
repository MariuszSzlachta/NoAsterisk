import {
  DASHBOARD_WIDGET_RESPONSIVE_CLASSES,
  SAVINGS_RATE_RING_CONFIG,
} from '#features/dashboard-widgets/ui/constants';
import type { SavingsRateVM } from '#features/dashboard-widgets/ui/hooks/useSavingsRateWidget';
import { getSavingsRateColorStyle } from '#features/dashboard-widgets/ui/SavingsRateWidget/get-savings-rate-color-style';
import { Card, CardHeader } from '#shared/ui/Card';

interface SavingsRateWidgetProps {
  readonly data: SavingsRateVM;
  readonly title: string;
  readonly subtitle?: string;
}

export const SavingsRateWidget = ({
  data,
  title,
  subtitle,
}: SavingsRateWidgetProps): React.JSX.Element => (
  <Card className={DASHBOARD_WIDGET_RESPONSIVE_CLASSES.header}>
    <CardHeader title={title} subtitle={subtitle} />
    <div className="flex flex-1 flex-col items-center justify-center gap-3 pb-4">
      <div className="relative">
        <svg
          width={SAVINGS_RATE_RING_CONFIG.size}
          height={SAVINGS_RATE_RING_CONFIG.size}
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={SAVINGS_RATE_RING_CONFIG.size / 2}
            cy={SAVINGS_RATE_RING_CONFIG.size / 2}
            r={SAVINGS_RATE_RING_CONFIG.radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth={SAVINGS_RATE_RING_CONFIG.strokeWidth}
          />
          <circle
            cx={SAVINGS_RATE_RING_CONFIG.size / 2}
            cy={SAVINGS_RATE_RING_CONFIG.size / 2}
            r={SAVINGS_RATE_RING_CONFIG.radius}
            fill="none"
            stroke={data.color}
            strokeWidth={SAVINGS_RATE_RING_CONFIG.strokeWidth}
            strokeDasharray={SAVINGS_RATE_RING_CONFIG.circumference}
            strokeDashoffset={data.strokeOffset}
            strokeLinecap="round"
          />
        </svg>
        <span
          className="absolute inset-0 flex items-center justify-center font-mono text-2xl font-bold tabular-nums"
          style={getSavingsRateColorStyle(data.color)}
        >
          {data.rate}%
        </span>
      </div>
      <span
        className={`${DASHBOARD_WIDGET_RESPONSIVE_CLASSES.supportingValue} text-muted-foreground`}
      >
        {data.savedAmount} z {data.income}
      </span>
    </div>
  </Card>
);
