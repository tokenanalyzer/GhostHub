import { useState } from "react";
import { useProcessDiff } from "@workspace/api-client-react";
import type { DiffResult } from "@workspace/api-client-react/src/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Plus, Minus, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
        toast({ title: "Diff processed", description: "Narratives generated successfully." });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to process the diff.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Spectral Diff</h1>
        <p className="text-gray-500 mt-2">Translate raw code changes into targeted communication threads.</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Textarea 
            placeholder="Paste git diff here..." 
            className="min-h-[200px] font-mono text-sm"
            value={diffText}
            onChange={(e) => setDiffText(e.target.value)}
          />
          <div className="mt-4 flex justify-end">
            <Button onClick={handleSubmit} disabled={processMutation.isPending}>
              {processMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Process Diff
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-3 gap-4">
            <Card className="bg-gray-50/50">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <FileText className="h-4 w-4" />
                  <span className="text-sm font-medium">Files</span>
                </div>
                <span className="font-bold">{result.filesChanged}</span>
              </CardContent>
            </Card>
            <Card className="bg-green-50/50">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-green-600">
                  <Plus className="h-4 w-4" />
                  <span className="text-sm font-medium">Added</span>
                </div>
                <span className="font-bold text-green-700">{result.linesAdded}</span>
              </CardContent>
            </Card>
            <Card className="bg-red-50/50">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-red-600">
                  <Minus className="h-4 w-4" />
                  <span className="text-sm font-medium">Removed</span>
                </div>
                <span className="font-bold text-red-700">{result.linesRemoved}</span>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="border-b pb-4">
              <CardTitle className="text-lg">Generated Narratives</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs defaultValue="casual" className="w-full">
                <TabsList className="w-full justify-start rounded-none border-b bg-transparent p-0">
                  <TabsTrigger 
                    value="technical" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-6 py-3"
                  >
                    Deep Technical
                  </TabsTrigger>
                  <TabsTrigger 
                    value="casual" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-6 py-3"
                  >
                    Casual Progress
                  </TabsTrigger>
                  <TabsTrigger 
                    value="hype" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-6 py-3"
                  >
                    Launch Hype
                  </TabsTrigger>
                </TabsList>
                <div className="p-6">
                  <TabsContent value="technical" className="mt-0 outline-none">
                    <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                      {result.technical}
                    </div>
                  </TabsContent>
                  <TabsContent value="casual" className="mt-0 outline-none">
                    <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                      {result.casual}
                    </div>
                  </TabsContent>
                  <TabsContent value="hype" className="mt-0 outline-none">
                    <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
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