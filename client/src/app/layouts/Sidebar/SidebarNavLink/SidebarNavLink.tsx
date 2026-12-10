import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';

import { ACTIVE_CLASSES } from '#app/layouts/Sidebar/SidebarNavLink/active-classes';
import { BASE_CLASSES } from '#app/layouts/Sidebar/SidebarNavLink/base-classes';
import { INACTIVE_CLASSES } from '#app/layouts/Sidebar/SidebarNavLink/inactive-classes';
import { MOBILE_CLASSES } from '#app/layouts/Sidebar/SidebarNavLink/mobile-classes';

interface SidebarNavLinkProps {
  readonly icon: LucideIcon;
  readonly to: string;
  readonly children: ReactNode;
  readonly trailing?: ReactNode;
  readonly onClick?: () => void;
  readonly mobile?: boolean;
}

export const SidebarNavLink = ({
  icon: Icon,
  to,
  children,
  trailing,
  onClick,
  mobile = false,
}: SidebarNavLinkProps): React.JSX.Element => {
  const { pathname } = useLocation();
  const isActive = pathname === to;

  return (
    <Link
      to={to}
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={`${BASE_CLASSES} ${mobile ? MOBILE_CLASSES : ''} ${isActive ? ACTIVE_CLASSES : INACTIVE_CLASSES}`}
    >
      <Icon size={18} aria-hidden="true" />
      <span className="flex-1">{children}</span>
      {trailing}
    </Link>
  );
};
