import { Link } from 'react-router-dom';

interface WidgetLinkProps {
  readonly to: string;
  readonly children: string;
}

export const WidgetLink = ({
  to,
  children,
}: WidgetLinkProps): React.JSX.Element => (
  <Link
    to={to}
    className="text-xs font-medium text-primary transition-colors hover:text-primary/80"
  >
    {children}
  </Link>
);
