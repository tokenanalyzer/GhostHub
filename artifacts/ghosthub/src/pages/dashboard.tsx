import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Activity, Database, GitMerge, Wrench, Tag } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";

function CouncilChip({ status }: { status: string }) {
  const cfg = (
    {
      healthy:  { bg: "bg-green-100",  text: "text-green-800",  dot: "bg-green-500",  label: "Council healthy"  },
      degraded: { bg: "bg-amber-100",  text: "text-amber-800",  dot: "bg-amber-400",  label: "Council degraded" },
      offline:  { bg: "bg-gray-100",   text: "text-gray-500",   dot: "bg-gray-400",   label: "Council offline"  },
    } as Record<string, { bg: string; text: string; dot: string; label: string }>
  )[status] ?? { bg: "bg-gray-100", text: "text-gray-500", dot: "bg-gray-400", label: status };

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${cfg.bg} ${cfg.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

const ACTIVITY_ICONS: Record<string, string> = {
  patch: "🩹",
  diff:  "🔀",
  lock:  "🔒",
};

export default function Dashboard() {
  const { data: summary, isLoading, error } = useGetDashboardSummary();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-6 w-32 rounded-full" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="shadow-sm">
              <CardContent className="p-5">
                <Skeleton className="h-4 w-24 mb-3" />
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="shadow-sm">
          <CardContent className="p-5 space-y-4">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="py-12 text-center">
        <p className="text-red-500 text-sm">Failed to load dashboard. Check the API server is running.</p>
      </div>
    );
  }

  const stats = [
    { label: "Patch Sessions",  value: summary.totalPatchSessions,  icon: Wrench,   href: "/patch",   color: "text-indigo-500" },
    { label: "Diffs Processed", value: summary.totalDiffProcessed,  icon: GitMerge, href: "/diff",    color: "text-purple-500" },
    { label: "Memory Items",    value: summary.totalMemoryItems,    icon: Database, href: "/memory",  color: "text-pink-500"   },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-400">

      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Overview</h1>
        <div className="flex items-center gap-2 flex-wrap">
          {summary.lastLockVersion && (
            <span className="inline-flex items-center gap-1 text-xs text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">
              <Tag className="h-3 w-3" />
              {summary.lastLockVersion}
            </span>
          )}
          <CouncilChip status={summary.councilStatus} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, href, color }) => (
          <Link key={label} href={href}>
            <Card className="shadow-sm hover:shadow-md hover:border-indigo-100 transition-all cursor-pointer group">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-1">{label}</p>
                  <p className="text-3xl font-bold text-gray-900 tabular-nums">{value}</p>
                </div>
                <Icon className={`h-7 w-7 ${color} opacity-60 group-hover:opacity-100 transition-opacity`} />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="shadow-sm">
        <CardHeader className="pb-3 border-b bg-gray-50/80">
          <CardTitle className="text-base flex items-center gap-2">
            <Activity className="h-4 w-4 text-gray-400" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {summary.recentActivity.length === 0 ? (
            <div className="py-12 text-center">
              <Activity className="h-8 w-8 text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-400">No activity yet.</p>
              <p className="text-xs text-gray-300 mt-1">Run Phantom Patch or Spectral Diff to get started.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {summary.recentActivity.map((item) => (
                <div key={item.id} className="flex items-start gap-3 px-5 py-3.5 hover:bg-gray-50/50 transition-colors">
                  <span className="text-base flex-shrink-0 mt-0.5">
                    {ACTIVITY_ICONS[item.type] ?? "◆"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800 leading-snug truncate">{item.description}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {summary.councilStatus === "offline" && (
        <div className="rounded-xl border border-gray-100 bg-gray-50 px-5 py-4 flex items-center justify-between gap-4 flex-wrap">
          <p className="text-sm text-gray-600">
            No AI keys configured — results will use local analysis.
          </p>
          <Link href="/settings">
            <Button variant="outline" size="sm" className="text-indigo-600 border-indigo-200 hover:bg-indigo-50">
              Configure keys →
            </Button>
          </Link>
        </div>
      )}

    </div>
  );
}
