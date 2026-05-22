import { useGetCouncilHealth } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, Clock, Server, Zap, Brain, Cpu } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { SiGoogle } from "react-icons/si";

export default function Health() {
  const { data: health, isLoading } = useGetCouncilHealth();

  const getProviderIcon = (provider: string) => {
    switch (provider.toLowerCase()) {
      case 'gemini': return <SiGoogle className="h-6 w-6" />;
      case 'groq': return <Zap className="h-6 w-6" />;
      case 'sambanova': return <Cpu className="h-6 w-6" />;
      default: return <Server className="h-6 w-6" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-100 text-green-800 border-green-200';
      case 'degraded': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'rate-limited': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'offline': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Council Health</h1>
          <p className="text-gray-500 mt-2">Real-time telemetry for AI providers.</p>
        </div>
        {health && (
          <Badge className={`px-3 py-1 ${health.overallStatus === 'healthy' ? 'bg-green-500' : 'bg-red-500'}`}>
            System: {health.overallStatus.toUpperCase()}
          </Badge>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-[200px] w-full rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {health?.members.map((member) => (
            <Card key={member.provider} className="overflow-hidden">
              <CardHeader className="bg-gray-50/50 border-b pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white rounded-md shadow-sm text-gray-700">
                      {getProviderIcon(member.provider)}
                    </div>
                    <CardTitle className="text-lg">{member.name}</CardTitle>
                  </div>
                  <Badge variant="outline" className={`capitalize ${getStatusColor(member.status)}`}>
                    {member.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-gray-500">
                    <Activity className="h-4 w-4" />
                    Latency
                  </span>
                  <span className="font-mono font-medium">
                    {member.latencyMs ? `${member.latencyMs}ms` : '--'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-gray-500">
                    <Clock className="h-4 w-4" />
                    Last Check
                  </span>
                  <span className="text-gray-900 text-xs">
                    {formatDistanceToNow(new Date(member.lastChecked), { addSuffix: true })}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}