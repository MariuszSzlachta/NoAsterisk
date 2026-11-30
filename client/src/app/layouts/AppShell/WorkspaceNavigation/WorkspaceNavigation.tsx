import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

interface WorkspaceNavigationProps {
  readonly isAdminArea: boolean;
}

export const WorkspaceNavigation = ({
  isAdminArea,
}: WorkspaceNavigationProps): React.JSX.Element => {
  const { t } = useTranslation();

  return (
    <nav
      aria-label={t('workspaceNavigation.label')}
      className="flex shrink-0 gap-2 border-b border-border bg-surface px-4 py-2 lg:px-6"
    >
      <Link
        to="/dashboard"
        aria-current={!isAdminArea ? 'location' : undefined}
        className={`rounded-md px-3 py-1.5 text-sm font-medium ${!isAdminArea ? 'bg-primary-soft text-primary' : 'text-muted-foreground hover:bg-surface-2'}`}
      >
        {t('workspaceNavigation.user')}
      </Link>
      <Link
        to="/admin"
        aria-current={isAdminArea ? 'location' : undefined}
        className={`rounded-md px-3 py-1.5 text-sm font-medium ${isAdminArea ? 'bg-primary-soft text-primary' : 'text-muted-foreground hover:bg-surface-2'}`}
      >
        {t('workspaceNavigation.admin')}
      </Link>
    </nav>
  );
};
