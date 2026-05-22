import { useState } from "react";
import { useProcessDiff, useGetApiKeys } from "@workspace/api-client-react";
import type { DiffResult } from "@workspace/api-client-react/src/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Plus, Minus, FileText, Sparkles, ShieldAlert, Copy, Check, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(text); } catch { /* ignore */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors px-2 py-1 rounded hover:bg-gray-100"
      data-testid="button-copy-narrative"
    >
      {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
      <span>{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

function NarrativePane({ text, testId }: { text: string; testId: string }) {
  return (
    <div className="mt-0 outline-none">
      <div className="flex justify-end mb-3">
        <CopyButton text={text} />
      </div>
      <div
        className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap"
        data-testid={testId}
      >
        {text}
      </div>
    </div>
  );
}

export default function Diff() {
  const [diffText, setDiffText] = useState("");
  const [result, setResult] = useState<DiffResult | null>(null);
  const [openClawMode, setOpenClawMode] = useState(false);
  const { toast } = useToast();

  const processMutation = useProcessDiff();
  const { data: keys } = useGetApiKeys();

  const noKeys = keys && !keys.gemini && !keys.groq && !keys.sambanova;
  const openClawAvailable = keys?.gemini === true;

  const handleSubmit = () => {
    if (!diffText.trim()) {
      toast({ title: "Input required", description: "Please paste a git diff.", variant: "destructive" });
      return;
    }
    processMutation.mutate({ data: { diffText, openClawMode: openClawMode || undefined } }, {
      onSuccess: (data) => {
        setResult(data);
        const source = data.aiPowered
          ? `Narratives via ${data.providersUsed.join(" + ")}`
          : "Local generation — configure API keys for AI narratives";
        toast({ title: "Diff processed", description: source });
      },
      onError: () => {
        toast({ title: "Processing failed", description: "Could not process the diff. Check your API keys.", variant: "destructive" });
      },
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Spectral Diff</h1>
        <p className="text-gray-500 mt-1 text-sm">Translate code changes into three targeted communication formats.</p>
      </div>

      {noKeys && (
        <Alert className="border-amber-200 bg-amber-50">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-800 text-sm">
            No API keys configured. Narratives will use local templates.{" "}
            <a href="/settings" className="underline font-medium">Configure keys in Settings.</a>
          </AlertDescription>
        </Alert>
      )}

      <Card className="shadow-sm">
        <CardContent className="pt-5">
          <Textarea
            data-testid="input-git-diff"
            placeholder="Paste git diff here..."
            className="min-h-[180px] font-mono text-sm bg-gray-50 border-gray-200 focus:bg-white transition-colors resize-none"
            value={diffText}
            onChange={(e) => setDiffText(e.target.value)}
          />
          <div className="mt-4 flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-6">
              <p className="text-xs text-gray-400">Gemini primary · Groq fallback</p>
              {openClawAvailable && (
                <div className="flex items-center gap-2">
                  <Switch
                    id="openclaw-diff"
                    checked={openClawMode}
                    onCheckedChange={setOpenClawMode}
                    data-testid="switch-openclaw-diff"
                  />
                  <Label htmlFor="openclaw-diff" className="text-xs text-gray-600 cursor-pointer flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-indigo-500" />
                    OpenClaw
                  </Label>
                </div>
              )}
            </div>
            <Button
              data-testid="button-process-diff"
              onClick={handleSubmit}
              disabled={processMutation.isPending}
              className="min-w-[120px]"
            >
              {processMutation.isPending
                ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Processing…</>
                : "Process Diff"
              }
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-5 animate-in slide-in-from-bottom-4 duration-400">

          <div className="grid grid-cols-3 gap-3">
            <Card className="shadow-sm bg-gray-50/50">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-500">
                  <FileText className="h-4 w-4" />
                  <span className="text-xs font-medium">Files</span>
                </div>
                <span className="font-bold text-gray-900 tabular-nums" data-testid="text-files-changed">{result.filesChanged}</span>
              </CardContent>
            </Card>
            <Card className="shadow-sm bg-green-50/60">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-green-600">
                  <Plus className="h-4 w-4" />
                  <span className="text-xs font-medium">Added</span>
                </div>
                <span className="font-bold text-green-700 tabular-nums" data-testid="text-lines-added">{result.linesAdded}</span>
              </CardContent>
            </Card>
            <Card className="shadow-sm bg-red-50/60">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-red-500">
                  <Minus className="h-4 w-4" />
                  <span className="text-xs font-medium">Removed</span>
                </div>
                <span className="font-bold text-red-600 tabular-nums" data-testid="text-lines-removed">{result.linesRemoved}</span>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-sm overflow-hidden">
            <CardHeader className="border-b pb-3 bg-gray-50/80">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <CardTitle className="text-base">Generated Narratives</CardTitle>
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
                  {result.providersUsed.map((p) => (
                    <Badge key={p} variant="secondary" className="text-xs">{p}</Badge>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs defaultValue="casual" className="w-full">
                <TabsList className="w-full justify-start rounded-none border-b bg-transparent p-0 h-auto">
                  <TabsTrigger
                    value="technical"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-5 py-3 text-sm"
                    data-testid="tab-technical"
                  >
                    Technical
                  </TabsTrigger>
                  <TabsTrigger
                    value="casual"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-5 py-3 text-sm"
                    data-testid="tab-casual"
                  >
                    Casual
                  </TabsTrigger>
                  <TabsTrigger
                    value="hype"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-5 py-3 text-sm"
                    data-testid="tab-hype"
                  >
                    Launch Hype
                  </TabsTrigger>
                </TabsList>
                <div className="p-6">
                  <TabsContent value="technical" className="mt-0">
                    <NarrativePane text={result.technical} testId="text-technical-narrative" />
                  </TabsContent>
                  <TabsContent value="casual" className="mt-0">
                    <NarrativePane text={result.casual} testId="text-casual-narrative" />
                  </TabsContent>
                  <TabsContent value="hype" className="mt-0">
                    <NarrativePane text={result.hype} testId="text-hype-narrative" />
                  </TabsContent>
                </div>
              </Tabs>
            </CardContent>
          </Card>

        </div>
      )}

      {!result && !processMutation.isPending && (
        <div className="py-12 text-center text-gray-400">
          <FileText className="h-10 w-10 mx-auto mb-3 opacity-20" />
          <p className="text-sm">Paste a git diff above and click Process Diff.</p>
        </div>
      )}
    </div>
  );
}
