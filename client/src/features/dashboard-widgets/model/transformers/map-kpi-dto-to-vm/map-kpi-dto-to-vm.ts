import type {
  KpiDto,
  KpiItemVM,
  KpiMapConfig,
} from '#features/dashboard-widgets/model/types';

export const mapKpiDtoToVm = (
  dto: KpiDto,
  config: KpiMapConfig,
): KpiItemVM => ({
  label: dto.label,
  value: dto.value,
  icon: config.icon,
  delta: dto.deltaPercent,
  trend: dto.trend,
  invertColor: config.invertColor,
  tooltip: dto.tooltip,
  iconHref: config.iconHref,
  iconTooltip: config.iconTooltip,
});
