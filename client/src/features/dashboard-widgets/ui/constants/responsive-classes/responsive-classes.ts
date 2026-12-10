interface DashboardWidgetResponsiveClasses {
  readonly header: string;
  readonly supportingValue: string;
}

export const DASHBOARD_WIDGET_RESPONSIVE_CLASSES: DashboardWidgetResponsiveClasses =
  {
    header:
      '[&>div:first-child>div>h3]:text-base [&>div:first-child>div>p]:text-sm lg:[&>div:first-child>div>h3]:text-sm lg:[&>div:first-child>div>p]:text-xs',
    supportingValue: 'text-base lg:text-sm',
  };
