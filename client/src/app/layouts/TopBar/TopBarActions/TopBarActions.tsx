import { ImportCsvLink } from '#app/layouts/TopBar/ImportCsvLink/ImportCsvLink';
import { NotificationBell } from '#app/layouts/TopBar/NotificationBell/NotificationBell';
import { SearchButton } from '#app/layouts/TopBar/SearchButton/SearchButton';
import { ThemeToggle } from '#app/layouts/TopBar/ThemeToggle';

interface TopBarActionsProps {
  readonly isAdminArea: boolean;
}

export const TopBarActions = ({
  isAdminArea,
}: TopBarActionsProps): React.JSX.Element => {
  if (isAdminArea) {
    return <ThemeToggle />;
  }

  return (
    <div className="flex items-center gap-2">
      <div className="hidden lg:block">
        <SearchButton />
      </div>
      <NotificationBell />
      <ThemeToggle />
      <div className="hidden sm:block">
        <ImportCsvLink />
      </div>
    </div>
  );
};
