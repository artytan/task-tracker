import { cn } from "@/lib/utils";

export function Grid({
  cols = 2,
  className,
  children,
}: {
  cols?: 2 | 3 | 4;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4",
        cols === 2 && "xl:grid-cols-2",
        cols === 3 && "xl:grid-cols-3",
        cols === 4 && "grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Cell({
  span,
  className,
  children,
}: {
  span?: 2;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 *:min-w-0 *:flex-1",
        span === 2 && "xl:col-span-2",
        className,
      )}
    >
      {children}
    </div>
  );
}
