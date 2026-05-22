import { useGetCouncilHealth } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, Clock, Server, Zap, RotateCcw, Cpu, ShieldOff } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { SiGoogle } from "react-icons/si";
import { Link } from "wouter";

const PROVIDER_ICONS: Record<string, React.ReactNode> = {
  gemini: <SiGoogle className="h-5 w-5" />,
  groq: <Zap className="h-5 w-5" />,
  sambanova: <Cpu className="h-5 w-5" />,
};

const STATUS_STYLES: Record<string, { badge: string; bar: string; label: string }> = {
  healthy:      { badge: "border-green-200 bg-green-50 text-green-700",  bar: "bg-green-400",  label: "Healthy" },
  degraded:     { badge: "border-amber-200 bg-amber-50 text-amber-700",  bar: "bg-amber-400",  label: "Degraded" },
  "rate-limited": { badge: "border-orange-200 bg-orange-50 text-orange-700", bar: "bg-orange-400", label: "Rate limited" },
  offline:      { badge: "border-red-200 bg-red-50 text-red-700",        bar: "bg-red-400",    label: "Offline" },
  unconfigured: { badge: "border-gray-200 bg-gray-50 text-gray-400",     bar: "bg-gray-200",   label: "Not configured" },
};

export default function Health() {
  const { data: health, isLoading, refetch, isFetching } = useGetCouncilHealth();

  const allUnconfigured = health?.members.every((m) => m.status === "unconfigured");

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Council Health</h1>
          <p className="text-gray-500 mt-1 text-sm">Live provider telemetry — results refresh on each page visit.</p>
        </div>
        <div className="flex items-center gap-2">
          {health && (
            <Badge
              variant="outline"
              className={STATUS_STYLES[health.overallStatus]?.badge ?? "border-gray-200 bg-gray-50 text-gray-500"}
            >
              System: {health.overallStatus.charAt(0).toUpperCase() + health.overallStatus.slice(1)}
            </Badge>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="gap-1.5"
            data-testid="button-refresh-health"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
            {isFetching ? "Checking…" : "Refresh"}
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-[160px] w-full rounded-xl" />)}
        </div>
      ) : allUnconfigured ? (
        <Card className="shadow-sm">
          <CardContent className="py-14 text-center flex flex-col items-center gap-4">
            <ShieldOff className="h-10 w-10 text-gray-200" />
            <div>
              <p className="text-sm font-medium text-gray-600">No AI keys configured</p>
              <p className="text-xs text-gray-400 mt-1">
                Health checks run against live providers — configure at least one key to see results.
              </p>
            </div>
            <Link href="/settings">
              <Button variant="outline" size="sm" className="text-indigo-600 border-indigo-200 hover:bg-indigo-50 mt-1">
                Configure keys →
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {health?.members.map((member) => {
            const styles = STATUS_STYLES[member.status] ?? STATUS_STYLES.offline;
            return (
              <Card key={member.provider} className="shadow-sm overflow-hidden">
                <CardHeader className="pb-3 border-b bg-gray-50/80">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-white rounded-lg shadow-sm text-gray-600">
                        {PROVIDER_ICONS[member.provider] ?? <Server className="h-5 w-5" />}
                      </div>
                      <CardTitle className="text-base">{member.name}</CardTitle>
                    </div>
                    <Badge variant="outline" className={`text-xs capitalize ${styles.badge}`}>
                      {styles.label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-gray-500">
                      <Activity className="h-3.5 w-3.5" />
                      Latency
                    </span>
                    <span className="font-mono font-medium text-gray-900">
                      {member.latencyMs ? `${member.latencyMs} ms` : "—"}
                    </span>
                  </div>
                  {member.latencyMs !== null && member.latencyMs !== undefined && (
                    <div className="w-full bg-gray-100 rounded-full h-1">
                      <div
                        className={`h-1 rounded-full transition-all ${styles.bar}`}
                        style={{ width: `${Math.min(100, (member.latencyMs / 5000) * 100)}%` }}
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3 w-3" />
                      Last check
                    </span>
                    <span>{formatDistanceToNow(new Date(member.lastChecked), { addSuffix: true })}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {health && !isLoading && (
        <p className="text-xs text-gray-400 text-center">
          Checked {formatDistanceToNow(new Date(health.checkedAt), { addSuffix: true })} · Each check sends a live ping to the provider
        </p>
      )}
    </div>
  );
}
