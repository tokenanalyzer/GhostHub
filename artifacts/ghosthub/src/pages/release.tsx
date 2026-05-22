import { useState } from "react";
import { useGetReleaseChecklist, useGenerateReleaseNotes, useLockWorkspace } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Lock, FileText, Loader2, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Release() {
  const { data: checklist, isLoading: isLoadingChecklist } = useGetReleaseChecklist();
  const generateNotesMutation = useGenerateReleaseNotes();
  const lockMutation = useLockWorkspace();
  const { toast } = useToast();

  const [version, setVersion] = useState("");
  const [diffText, setDiffText] = useState("");
  const [description, setDescription] = useState("");
  const [notes, setNotes] = useState("");
  const [generatedNotes, setGeneratedNotes] = useState<any>(null);

  const handleGenerateNotes = () => {
    generateNotesMutation.mutate({ data: { diffText, description, version } }, {
      onSuccess: (data) => {
        setGeneratedNotes(data);
        setNotes(data.summary + "\n\n" + data.features.map((f: string) => "- " + f).join("\n"));
        toast({ title: "Release notes generated" });
      },
      onError: () => {
        toast({ title: "Failed to generate notes", variant: "destructive" });
      }
    });
  };

  const handleLock = () => {
    if (!version.trim()) {
      toast({ title: "Version required", description: "Please enter a version number.", variant: "destructive" });
      return;
    }
    
    lockMutation.mutate({ data: { version, notes } }, {
      onSuccess: () => {
        toast({ title: "Workspace Locked", description: `Version ${version} has been locked.` });
      },
      onError: () => {
        toast({ title: "Lock failed", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Anchor Lock</h1>
        <p className="text-gray-500 mt-2">Manage releases, ensure readiness, and lock versions.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Release Readiness</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {isLoadingChecklist ? (
                <div className="space-y-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
              ) : checklist ? (
                <>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Readiness Score</span>
                      <span className="font-medium">{checklist.readinessScore}%</span>
                    </div>
                    <Progress value={checklist.readinessScore} className="h-2" />
                  </div>
                  <div className="space-y-4">
                    {checklist.items.map((item) => (
                      <div key={item.id} className="flex items-start space-x-3">
                        <Checkbox id={item.id} checked={item.checked} disabled />
                        <label htmlFor={item.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                          {item.label}
                        </label>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Unable to load checklist.</p>
              )}
            </CardContent>
          </Card>

          <Card className="border-indigo-200 shadow-sm bg-indigo-50/30">
            <CardHeader>
              <CardTitle className="text-lg text-indigo-900">Lock Release</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Version Tag</label>
                <input 
                  type="text" 
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="e.g. v1.2.0"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
              <Button 
                onClick={handleLock} 
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                disabled={lockMutation.isPending || !version}
              >
                {lockMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Lock className="mr-2 h-4 w-4" />}
                Lock Workspace
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5 text-indigo-500" />
                Release Notes Generator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Context / Diff</label>
                <Textarea 
                  value={diffText}
                  onChange={(e) => setDiffText(e.target.value)}
                  placeholder="Paste diff or context..."
                  className="h-32"
                />
              </div>
              <Button 
                onClick={handleGenerateNotes} 
                variant="outline" 
                className="w-full"
                disabled={generateNotesMutation.isPending}
              >
                {generateNotesMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Generate Notes
              </Button>

              {(generatedNotes || notes) && (
                <div className="pt-4 border-t mt-4">
                  <label className="text-sm font-medium mb-2 block">Final Notes</label>
                  <Textarea 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="h-48 font-mono text-sm"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}