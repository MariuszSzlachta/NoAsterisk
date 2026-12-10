interface SkeletonProps {
  readonly className?: string;
}

export const Skeleton = ({
  className = '',
}: SkeletonProps): React.JSX.Element => {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-surface-3 ${className}`}
    />
  );
};
