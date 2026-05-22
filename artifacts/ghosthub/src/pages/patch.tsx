import { useState } from "react";
import { useNormalizeError } from "@workspace/api-client-react";
import type { PatchResult } from "@workspace/api-client-react/src/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, FileCode2, Lightbulb, Loader2 } from "lucide-react";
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
        toast({ title: "Log processed", description: "Phantom Patch analysis complete." });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to process the log.", variant: "destructive" });
      }
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-red-500";
      case "high": return "bg-orange-500";
      case "medium": return "bg-yellow-500";
      default: return "bg-green-500";
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Phantom Patch</h1>
        <p className="text-gray-500 mt-2">Normalize and decode cryptic error logs into actionable intelligence.</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Textarea 
            placeholder="Paste raw error log or stack trace here..." 
            className="min-h-[200px] font-mono text-sm"
            value={log}
            onChange={(e) => setLog(e.target.value)}
          />
          <div className="mt-4 flex justify-end">
            <Button onClick={handleSubmit} disabled={normalizeMutation.isPending}>
              {normalizeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Analyze Log
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          <Card>
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-indigo-500" />
                  Analysis Summary
                </CardTitle>
                <Badge className={getSeverityColor(result.severity)}>
                  {result.severity.toUpperCase()}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Normalized Output</h3>
                <p className="text-gray-900">{result.normalizedSummary}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Error Type</h3>
                  <p className="font-mono text-sm bg-gray-100 px-2 py-1 rounded inline-block">{result.errorType}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Likely Cause</h3>
                  <p className="text-gray-900 text-sm">{result.likelyCause}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  Suggested Patches
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {result.patchSuggestions.map((suggestion, i) => (
                    <li key={i} className="flex gap-3 text-sm">
                      <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 font-medium text-xs">
                        {i + 1}
                      </span>
                      <span className="text-gray-700">{suggestion}</span>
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
                      <li key={i} className="text-sm font-mono text-gray-600 bg-gray-50 px-3 py-2 rounded-md border border-gray-100">
                        {file}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500 italic">No specific files identified.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}