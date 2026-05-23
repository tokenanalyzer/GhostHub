import { useState } from "react";
import { useNormalizeError, useGetApiKeys } from "@workspace/api-client-react";
import type { PatchResult } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, FileCode2, Lightbulb, Loader2, Sparkles, ShieldAlert, Link, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Patch() {
  const [log, setLog] = useState("");
  const [result, setResult] = useState<PatchResult | null>(null);
  const [openClawMode, setOpenClawMode] = useState(false);
  const { toast } = useToast();

  const normalizeMutation = useNormalizeError();
  const { data: keys } = useGetApiKeys();

  const noKeys = keys && !keys.gemini && !keys.groq && !keys.sambanova;
  const openClawAvailable = keys?.gemini === true;

  const handleSubmit = () => {
    if (!log.trim()) {
      toast({ title: "Input required", description: "Please paste an error log.", variant: "destructive" });
      return;
    }
    normalizeMutation.mutate({ data: { rawLog: log, openClawMode: openClawMode || undefined } }, {
      onSuccess: (data) => {
        setResult(data);
        const source = data.aiPowered
          ? `Analysis via ${data.providersUsed.join(" + ")}`
          : "Local fallback — configure API keys for AI analysis";
        toast({ title: "Log analyzed", description: source });
      },
      onError: () => {
        toast({ title: "Analysis failed", description: "Could not process the log. Check your API keys.", variant: "destructive" });
      },
    });
  };

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-red-500 text-white border-0";
      case "high": return "bg-orange-500 text-white border-0";
      case "medium": return "bg-yellow-500 text-white border-0";
      default: return "bg-green-500 text-white border-0";
    }
  };

  const getConfidenceColor = (c: number) => {
    if (c >= 0.8) return "text-green-600";
    if (c >= 0.6) return "text-amber-600";
    return "text-red-500";
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Phantom Patch</h1>
        <p className="text-gray-500 mt-1 text-sm">Decode error logs into actionable intelligence via the AI council.</p>
      </div>

      {noKeys && (
        <Alert className="border-amber-200 bg-amber-50">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-800 text-sm">
            No API keys configured. Results will use local analysis.{" "}
            <a href="/settings" className="underline font-medium">Configure keys in Settings.</a>
          </AlertDescription>
        </Alert>
      )}

      <Card className="shadow-sm">
        <CardContent className="pt-5">
          <Textarea
            data-testid="input-error-log"
            placeholder="Paste raw error log, stack trace, or compiler output here..."
            className="min-h-[180px] font-mono text-sm bg-gray-50 border-gray-200 focus:bg-white transition-colors resize-none"
            value={log}
            onChange={(e) => setLog(e.target.value)}
          />
          <div className="mt-4 flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-6">
              <p className="text-xs text-gray-400">Routes: Groq → Gemini → SambaNova</p>
              {openClawAvailable && (
                <div className="flex items-center gap-2">
                  <Switch
                    id="openclaw-patch"
                    checked={openClawMode}
                    onCheckedChange={setOpenClawMode}
                    data-testid="switch-openclaw"
                  />
                  <Label htmlFor="openclaw-patch" className="text-xs text-gray-600 cursor-pointer flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-indigo-500" />
                    OpenClaw
                  </Label>
                </div>
              )}
            </div>
            <Button
              data-testid="button-analyze-log"
              onClick={handleSubmit}
              disabled={normalizeMutation.isPending}
              className="min-w-[120px]"
            >
              {normalizeMutation.isPending
                ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing…</>
                : "Analyze Log"
              }
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-5 animate-in slide-in-from-bottom-4 duration-400">

          <Card className="shadow-sm overflow-hidden">
            <CardHeader className="pb-3 border-b bg-gray-50/80">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <AlertCircle className="h-4 w-4 text-indigo-500" />
                  Analysis Result
                </CardTitle>
                <div className="flex items-center gap-2 flex-wrap">
                  {result.aiPowered ? (
                    <Badge variant="outline" className="border-indigo-200 text-indigo-700 bg-indigo-50 text-xs gap-1">
                      <Sparkles className="h-3 w-3" />
                      AI Powered
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="border-amber-200 text-amber-700 bg-amber-50 text-xs gap-1">
                      <ShieldAlert className="h-3 w-3" />
                      Local Fallback
                    </Badge>
                  )}
                  {result.providersUsed.map((p: string) => (
                    <Badge key={p} variant="secondary" className="text-xs">{p}</Badge>
                  ))}
                  <Badge className={`text-xs ${getSeverityStyle(result.severity)}`}>
                    {result.severity.toUpperCase()}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-5 space-y-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-1.5">Normalized Summary</p>
                <p className="text-gray-900 leading-relaxed" data-testid="text-normalized-summary">{result.normalizedSummary}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-1.5">Error Type</p>
                  <code className="text-sm bg-gray-100 px-2 py-1 rounded text-gray-800 font-mono" data-testid="text-error-type">
                    {result.errorType}
                  </code>
                </div>
                <div className="md:col-span-2">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-1.5">Root Cause</p>
                  <p className="text-gray-700 text-sm leading-relaxed" data-testid="text-likely-cause">{result.likelyCause}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-1 border-t border-gray-100">
                <span className="text-xs text-gray-400 flex-shrink-0">Confidence</span>
                <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                  <div
                    className="h-1.5 rounded-full bg-indigo-500 transition-all duration-700"
                    style={{ width: `${Math.round(result.confidence * 100)}%` }}
                  />
                </div>
                <span className={`text-sm font-semibold tabular-nums flex-shrink-0 ${getConfidenceColor(result.confidence)}`} data-testid="text-confidence">
                  {Math.round(result.confidence * 100)}%
                </span>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2 font-semibold">
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  Patch Suggestions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3">
                  {result.patchSuggestions.map((suggestion: string, i: number) => (
                    <li key={i} className="flex gap-3 text-sm" data-testid={`text-suggestion-${i}`}>
                      <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-[10px]">
                        {i + 1}
                      </span>
                      <span className="text-gray-700 leading-relaxed">{suggestion}</span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2 font-semibold">
                  <FileCode2 className="h-4 w-4 text-blue-500" />
                  Affected Files
                </CardTitle>
              </CardHeader>
              <CardContent>
                {result.affectedFiles.length > 0 ? (
                  <ul className="space-y-2">
                    {result.affectedFiles.map((file: string, i: number) => (
                      <li
                        key={i}
                        className="text-sm font-mono text-gray-600 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100 flex items-center gap-2"
                        data-testid={`text-file-${i}`}
                      >
                        <Link className="h-3 w-3 text-gray-400 flex-shrink-0" />
                        <span className="truncate">{file}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="py-6 text-center">
                    <p className="text-sm text-gray-400">No specific files detected in the log.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

        </div>
      )}

      {!result && !normalizeMutation.isPending && (
        <div className="py-12 text-center text-gray-400">
          <AlertCircle className="h-10 w-10 mx-auto mb-3 opacity-20" />
          <p className="text-sm">Paste an error log above and click Analyze Log to begin.</p>
        </div>
      )}
    </div>
  );
}
