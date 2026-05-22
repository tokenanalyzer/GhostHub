import { useState } from "react";
import { useNormalizeError } from "@workspace/api-client-react";
import type { PatchResult } from "@workspace/api-client-react/src/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, FileCode2, Lightbulb, Loader2, Cpu, Sparkles, ShieldAlert, Link } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Patch() {
  const [log, setLog] = useState("");
  const [result, setResult] = useState<PatchResult | null>(null);
  const { toast } = useToast();

  const normalizeMutation = useNormalizeError();

  const handleSubmit = () => {
    if (!log.trim()) {
      toast({ title: "Input required", description: "Please paste an error log.", variant: "destructive" });
      return;
    }
    normalizeMutation.mutate({ data: { rawLog: log } }, {
      onSuccess: (data) => {
        setResult(data);
        const source = data.aiPowered
          ? `AI analysis via ${data.providersUsed.join(" + ")}`
          : "Local analysis (configure API keys for AI)";
        toast({ title: "Log analyzed", description: source });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to process the log.", variant: "destructive" });
      },
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-red-500 text-white";
      case "high": return "bg-orange-500 text-white";
      case "medium": return "bg-yellow-500 text-white";
      default: return "bg-green-500 text-white";
    }
  };

  const getConfidenceColor = (c: number) => {
    if (c >= 0.8) return "text-green-600";
    if (c >= 0.6) return "text-amber-600";
    return "text-red-600";
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Phantom Patch</h1>
        <p className="text-gray-500 mt-2">Normalize and decode error logs into actionable intelligence using the AI council.</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Textarea
            data-testid="input-error-log"
            placeholder="Paste raw error log, stack trace, or compiler output here..."
            className="min-h-[200px] font-mono text-sm"
            value={log}
            onChange={(e) => setLog(e.target.value)}
          />
          <div className="mt-4 flex items-center justify-between">
            <p className="text-xs text-gray-400 flex items-center gap-1">
              <Cpu className="h-3 w-3" />
              Routes through Groq — Gemini — SambaNova
            </p>
            <Button
              data-testid="button-analyze-log"
              onClick={handleSubmit}
              disabled={normalizeMutation.isPending}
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
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">

          {/* Header card */}
          <Card>
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-indigo-500" />
                  Analysis Summary
                </CardTitle>
                <div className="flex items-center gap-2 flex-wrap">
                  {result.aiPowered ? (
                    <Badge variant="outline" className="border-indigo-200 text-indigo-700 bg-indigo-50 flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      AI Powered
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="border-amber-200 text-amber-700 bg-amber-50 flex items-center gap-1">
                      <ShieldAlert className="h-3 w-3" />
                      Local Fallback
                    </Badge>
                  )}
                  {result.providersUsed.map((p) => (
                    <Badge key={p} variant="secondary" className="text-xs">
                      {p}
                    </Badge>
                  ))}
                  <Badge className={getSeverityColor(result.severity)}>
                    {result.severity.toUpperCase()}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Normalized Output</h3>
                <p className="text-gray-900 leading-relaxed" data-testid="text-normalized-summary">{result.normalizedSummary}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Error Type</h3>
                  <p className="font-mono text-sm bg-gray-100 px-2 py-1 rounded inline-block" data-testid="text-error-type">{result.errorType}</p>
                </div>
                <div className="md:col-span-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Likely Cause</h3>
                  <p className="text-gray-700 text-sm leading-relaxed" data-testid="text-likely-cause">{result.likelyCause}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-1 border-t">
                <span className="text-xs text-gray-400">Confidence:</span>
                <span className={`text-sm font-semibold tabular-nums ${getConfidenceColor(result.confidence)}`} data-testid="text-confidence">
                  {Math.round(result.confidence * 100)}%
                </span>
                <div className="flex-1 bg-gray-100 rounded-full h-1.5 ml-1">
                  <div
                    className="h-1.5 rounded-full bg-indigo-500 transition-all"
                    style={{ width: `${Math.round(result.confidence * 100)}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  Patch Suggestions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {result.patchSuggestions.map((suggestion, i) => (
                    <li key={i} className="flex gap-3 text-sm" data-testid={`text-suggestion-${i}`}>
                      <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 font-medium text-xs">
                        {i + 1}
                      </span>
                      <span className="text-gray-700 leading-relaxed">{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileCode2 className="h-4 w-4 text-blue-500" />
                  Affected Files
                </CardTitle>
              </CardHeader>
              <CardContent>
                {result.affectedFiles.length > 0 ? (
                  <ul className="space-y-2">
                    {result.affectedFiles.map((file, i) => (
                      <li key={i} className="text-sm font-mono text-gray-600 bg-gray-50 px-3 py-2 rounded-md border border-gray-100 flex items-center gap-2" data-testid={`text-file-${i}`}>
                        <Link className="h-3 w-3 text-gray-400 flex-shrink-0" />
                        {file}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-400 italic">No specific files detected in the log.</p>
                )}
              </CardContent>
            </Card>
          </div>

        </div>
      )}
    </div>
  );
}
