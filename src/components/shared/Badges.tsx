import { cn, PROJECT_STATUS_COLORS, PROJECT_STATUS_LABELS, REQUEST_STATUS_COLORS } from '@/lib/utils';

export function ProjectStatusBadge({ status, pendingStatus }: { status: string, pendingStatus?: string | null }) {
  return (
    <div className="flex flex-col gap-1">
      <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center w-fit', PROJECT_STATUS_COLORS[status] || 'bg-gray-100 text-gray-600')}>
        {PROJECT_STATUS_LABELS[status] || status}
      </span>
      {pendingStatus && (
        <span className="text-[10px] text-yellow-600 font-bold bg-yellow-50 px-1.5 py-0.5 rounded border border-yellow-100 w-fit flex items-center gap-1 animate-pulse">
          <span className="w-1 h-1 rounded-full bg-yellow-500"></span>
          Pending: {PROJECT_STATUS_LABELS[pendingStatus] || pendingStatus}
        </span>
      )}
    </div>
  );
}

export function RequestStatusBadge({ status }: { status: string }) {
  return (
    <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium capitalize', REQUEST_STATUS_COLORS[status] || 'bg-gray-100 text-gray-600')}>
      {status}
    </span>
  );
}

export function RoleBadge({ role }: { role: string }) {
  const colors: Record<string, string> = {
    admin: 'bg-purple-100 text-purple-700',
    employee: 'bg-blue-100 text-blue-700',
    client: 'bg-green-100 text-green-700',
  };
  return (
    <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium capitalize', colors[role] || 'bg-gray-100 text-gray-600')}>
      {role}
    </span>
  );
}
