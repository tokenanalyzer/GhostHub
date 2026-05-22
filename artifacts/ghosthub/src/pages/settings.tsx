import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetApiKeys,
  useSetApiKey,
  useClearApiKey,
  getGetApiKeysQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Key, CheckCircle2, AlertCircle, Zap, Cpu } from "lucide-react";
import { SiGoogle } from "react-icons/si";

const PROVIDERS = [
  {
    id: "gemini" as const,
    title: "Gemini",
    description: "Primary reasoning, patch synthesis, Spectral Diff, OpenClaw orchestration",
    icon: <SiGoogle className="h-4 w-4" />,
    placeholder: "AIza…",
  },
  {
    id: "groq" as const,
    title: "Groq",
    description: "Fast first-pass error parsing and Phantom Patch triage",
    icon: <Zap className="h-4 w-4" />,
    placeholder: "gsk_…",
  },
  {
    id: "sambanova" as const,
    title: "SambaNova",
    description: "Confidence audit and patch quality scoring",
    icon: <Cpu className="h-4 w-4" />,
    placeholder: "snoa-…",
  },
] as const;

export default function Settings() {
  const { data: keys, isLoading } = useGetApiKeys();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Council Settings</h1>
        <p className="text-gray-500 mt-1 text-sm">
          API keys are stored server-side only — never transmitted back to the browser.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-[120px] w-full rounded-xl" />)}
        </div>
      ) : (
        <div className="space-y-4">
          {PROVIDERS.map((p) => (
            <ApiKeyCard
              key={p.id}
              provider={p.id}
              configured={keys?.[p.id] === true}
              title={p.title}
              description={p.description}
              icon={p.icon}
              placeholder={p.placeholder}
            />
          ))}
        </div>
      )}

      <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
        <p className="text-xs text-gray-500 leading-relaxed">
          <strong className="text-gray-700">Security note:</strong> Keys are saved to disk on the server in
          <code className="mx-1 text-[11px] bg-gray-100 px-1 py-0.5 rounded">data/api_keys.json</code> and
          never returned to the browser — the API only returns <code className="text-[11px] bg-gray-100 px-1 py-0.5 rounded">true/false</code> per provider.
          For production deployments, use environment secrets instead.
        </p>
      </div>
    </div>
  );
}

function ApiKeyCard({
  provider,
  configured,
  title,
  description,
  icon,
  placeholder,
}: {
  provider: "gemini" | "groq" | "sambanova";
  configured: boolean;
  title: string;
  description: string;
  icon: React.ReactNode;
  placeholder: string;
}) {
  const [keyValue, setKeyValue] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const setKeyMutation = useSetApiKey();
  const clearKeyMutation = useClearApiKey();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetApiKeysQueryKey() });

  const handleSave = () => {
    if (!keyValue.trim()) return;
    setKeyMutation.mutate(
      { provider, data: { key: keyValue.trim() } },
      {
        onSuccess: () => {
          toast({ title: `${title} key saved` });
          setKeyValue("");
          invalidate();
        },
        onError: () => {
          toast({ title: `Failed to save ${title} key`, variant: "destructive" });
        },
      }
    );
  };

  const handleClear = () => {
    clearKeyMutation.mutate(
      { provider },
      {
        onSuccess: () => {
          toast({ title: `${title} key cleared` });
          invalidate();
        },
        onError: () => {
          toast({ title: `Failed to clear ${title} key`, variant: "destructive" });
        },
      }
    );
  };

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 rounded-lg text-gray-600 flex-shrink-0">{icon}</div>
            <div>
              <CardTitle className="text-base">{title}</CardTitle>
              <CardDescription className="text-xs mt-0.5 leading-snug">{description}</CardDescription>
            </div>
          </div>
          <Badge
            variant="outline"
            className={`flex-shrink-0 text-xs ${
              configured
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-gray-200 bg-gray-50 text-gray-500"
            }`}
          >
            {configured ? (
              <span className="flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Configured
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                Not set
              </span>
            )}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <Key className="absolute left-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
            <Input
              type="password"
              placeholder={configured ? "••••••••••••••••••••••" : placeholder}
              className="pl-9 font-mono text-sm"
              value={keyValue}
              onChange={(e) => setKeyValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              data-testid={`input-key-${provider}`}
            />
          </div>
          <Button
            onClick={handleSave}
            disabled={!keyValue.trim() || setKeyMutation.isPending}
            data-testid={`button-save-${provider}`}
          >
            {setKeyMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save
          </Button>
          {configured && (
            <Button
              variant="outline"
              onClick={handleClear}
              disabled={clearKeyMutation.isPending}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
              data-testid={`button-clear-${provider}`}
            >
              {clearKeyMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Clear"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
