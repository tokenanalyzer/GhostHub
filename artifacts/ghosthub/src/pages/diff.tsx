import { useState } from "react";
import { useProcessDiff } from "@workspace/api-client-react";
import type { DiffResult } from "@workspace/api-client-react/src/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Minus, FileText, Sparkles, ShieldAlert, Copy, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors"
      data-testid="button-copy-narrative"
    >
      {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export default function Diff() {
  const [diffText, setDiffText] = useState("");
  const [result, setResult] = useState<DiffResult | null>(null);
  const { toast } = useToast();

  const processMutation = useProcessDiff();

  const handleSubmit = () => {
    if (!diffText.trim()) {
      toast({ title: "Input required", description: "Please paste a git diff.", variant: "destructive" });
      return;
    }
    processMutation.mutate({ data: { diffText } }, {
      onSuccess: (data) => {
        setResult(data);
        const source = data.aiPowered
          ? `Narratives generated via ${data.providersUsed.join(" + ")}`
          : "Local generation (configure API keys for AI narratives)";
        toast({ title: "Diff processed", description: source });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to process the diff.", variant: "destructive" });
      },
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Spectral Diff</h1>
        <p className="text-gray-500 mt-2">Translate code changes into three targeted communication formats using the AI council.</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Textarea
            data-testid="input-git-diff"
            placeholder="Paste git diff here..."
            className="min-h-[200px] font-mono text-sm"
            value={diffText}
            onChange={(e) => setDiffText(e.target.value)}
          />
          <div className="mt-4 flex items-center justify-between">
            <p className="text-xs text-gray-400">Gemini generates — Groq backs up if needed</p>
            <Button
              data-testid="button-process-diff"
              onClick={handleSubmit}
              disabled={processMutation.isPending}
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
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="bg-gray-50/50">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <FileText className="h-4 w-4" />
                  <span className="text-sm font-medium">Files</span>
                </div>
                <span className="font-bold tabular-nums" data-testid="text-files-changed">{result.filesChanged}</span>
              </CardContent>
            </Card>
            <Card className="bg-green-50/50">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-green-600">
                  <Plus className="h-4 w-4" />
                  <span className="text-sm font-medium">Added</span>
                </div>
                <span className="font-bold text-green-700 tabular-nums" data-testid="text-lines-added">{result.linesAdded}</span>
              </CardContent>
            </Card>
            <Card className="bg-red-50/50">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-red-600">
                  <Minus className="h-4 w-4" />
                  <span className="text-sm font-medium">Removed</span>
                </div>
                <span className="font-bold text-red-700 tabular-nums" data-testid="text-lines-removed">{result.linesRemoved}</span>
              </CardContent>
            </Card>
          </div>

          {/* Narrative tabs */}
          <Card>
            <CardHeader className="border-b pb-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <CardTitle className="text-lg">Generated Narratives</CardTitle>
                <div className="flex items-center gap-2">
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
                    <Badge key={p} variant="secondary" className="text-xs">{p}</Badge>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs defaultValue="casual" className="w-full">
                <TabsList className="w-full justify-start rounded-none border-b bg-transparent p-0">
                  <TabsTrigger
                    value="technical"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-6 py-3"
                    data-testid="tab-technical"
                  >
                    Deep Technical
                  </TabsTrigger>
                  <TabsTrigger
                    value="casual"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-6 py-3"
                    data-testid="tab-casual"
                  >
                    Casual Progress
                  </TabsTrigger>
                  <TabsTrigger
                    value="hype"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-6 py-3"
                    data-testid="tab-hype"
                  >
                    Launch Hype
                  </TabsTrigger>
                </TabsList>
                <div className="p-6">
                  <TabsContent value="technical" className="mt-0 outline-none">
                    <div className="flex justify-end mb-3">
                      <CopyButton text={result.technical} />
                    </div>
                    <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap" data-testid="text-technical-narrative">
                      {result.technical}
                    </div>
                  </TabsContent>
                  <TabsContent value="casual" className="mt-0 outline-none">
                    <div className="flex justify-end mb-3">
                      <CopyButton text={result.casual} />
                    </div>
                    <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap" data-testid="text-casual-narrative">
                      {result.casual}
                    </div>
                  </TabsContent>
                  <TabsContent value="hype" className="mt-0 outline-none">
                    <div className="flex justify-end mb-3">
                      <CopyButton text={result.hype} />
                    </div>
                    <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap" data-testid="text-hype-narrative">
                      {result.hype}
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            </CardContent>
          </Card>

        </div>
      )}
    </div>
  );
}
