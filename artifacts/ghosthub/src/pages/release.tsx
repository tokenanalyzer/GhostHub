import { useState } from "react";
import {
  useGetReleaseChecklist,
  useGenerateReleaseNotes,
  useLockWorkspace,
  useToggleChecklistItem,
  getGetReleaseChecklistQueryKey,
} from "@workspace/api-client-react";
import type { ReleaseNotes } from "@workspace/api-client-react/src/generated/api.schemas";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Lock, FileText, Loader2, CheckCircle2, Tag } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Release() {
  const queryClient = useQueryClient();
  const { data: checklist, isLoading: isLoadingChecklist } = useGetReleaseChecklist();
  const generateNotesMutation = useGenerateReleaseNotes();
  const lockMutation = useLockWorkspace();
  const toggleMutation = useToggleChecklistItem();
  const { toast } = useToast();

  const [version, setVersion] = useState("");
  const [diffText, setDiffText] = useState("");
  const [generatedNotes, setGeneratedNotes] = useState<ReleaseNotes | null>(null);
  const [notes, setNotes] = useState("");

  const handleToggle = (id: string, currentChecked: boolean) => {
    toggleMutation.mutate(
      { id, data: { checked: !currentChecked } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetReleaseChecklistQueryKey() });
        },
      }
    );
  };

  const handleGenerateNotes = () => {
    generateNotesMutation.mutate(
      { data: { diffText, version } },
      {
        onSuccess: (data) => {
          setGeneratedNotes(data);
          const body = [
            data.summary,
            "",
            "Features:",
            ...data.features.map((f) => `- ${f}`),
            "",
            "Fixes:",
            ...data.fixes.map((f) => `- ${f}`),
          ].join("\n");
          setNotes(body);
          toast({ title: "Release notes generated" });
        },
        onError: () => {
          toast({ title: "Failed to generate notes", variant: "destructive" });
        },
      }
    );
  };

  const handleLock = () => {
    if (!version.trim()) {
      toast({ title: "Version required", description: "Enter a version tag (e.g. v1.0.0).", variant: "destructive" });
      return;
    }
    lockMutation.mutate(
      { data: { version, notes } },
      {
        onSuccess: () => {
          toast({ title: `Workspace locked at ${version}`, description: "Lock marker written." });
          queryClient.invalidateQueries({ queryKey: getGetReleaseChecklistQueryKey() });
        },
        onError: () => {
          toast({ title: "Lock failed", variant: "destructive" });
        },
      }
    );
  };

  const readinessColor =
    (checklist?.readinessScore ?? 0) >= 80
      ? "bg-green-500"
      : (checklist?.readinessScore ?? 0) >= 50
      ? "bg-amber-500"
      : "bg-red-500";

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Anchor Lock</h1>
        <p className="text-gray-500 mt-1 text-sm">Verify release readiness, generate notes, and lock your version.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Left column */}
        <div className="space-y-6">

          {/* Checklist */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b bg-gray-50/80">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Release Readiness</CardTitle>
                {checklist && (
                  <Badge
                    variant="outline"
                    className={
                      checklist.readinessScore >= 80
                        ? "border-green-200 bg-green-50 text-green-700"
                        : checklist.readinessScore >= 50
                        ? "border-amber-200 bg-amber-50 text-amber-700"
                        : "border-red-200 bg-red-50 text-red-700"
                    }
                  >
                    {checklist.readinessScore}%
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              {isLoadingChecklist ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-5 w-full" />)}
                </div>
              ) : checklist ? (
                <>
                  <div className="space-y-1.5">
                    <Progress value={checklist.readinessScore} className={`h-1.5 [&>div]:${readinessColor}`} />
                    {checklist.lastStableVersion && (
                      <p className="text-xs text-gray-400 flex items-center gap-1">
                        <Tag className="h-3 w-3" />
                        Last locked: {checklist.lastStableVersion}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2.5">
                    {checklist.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-3 group cursor-pointer"
                        onClick={() => handleToggle(item.id, item.checked)}
                      >
                        <Checkbox
                          id={item.id}
                          checked={item.checked}
                          className="mt-0.5 pointer-events-none"
                          data-testid={`checkbox-${item.id}`}
                        />
                        <label
                          htmlFor={item.id}
                          className={`text-sm leading-snug cursor-pointer select-none transition-colors ${
                            item.checked ? "text-gray-400 line-through" : "text-gray-700 group-hover:text-gray-900"
                          }`}
                        >
                          {item.label}
                          <span className="ml-2 text-[10px] font-medium uppercase tracking-wide text-gray-300">
                            {item.category}
                          </span>
                        </label>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-sm text-gray-400">Unable to load checklist.</p>
              )}
            </CardContent>
          </Card>

          {/* Lock card */}
          <Card className="shadow-sm border-indigo-100 bg-indigo-50/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-indigo-900 flex items-center gap-2">
                <Lock className="h-4 w-4 text-indigo-500" />
                Lock Release
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLock()}
                placeholder="e.g. v1.0.0"
                className="bg-white"
                data-testid="input-version"
              />
              <Button
                onClick={handleLock}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                disabled={lockMutation.isPending || !version.trim()}
                data-testid="button-lock"
              >
                {lockMutation.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Locking…</>
                ) : lockMutation.isSuccess ? (
                  <><CheckCircle2 className="mr-2 h-4 w-4" />Locked</>
                ) : (
                  <><Lock className="mr-2 h-4 w-4" />Lock Workspace</>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right column — release notes */}
        <Card className="shadow-sm">
          <CardHeader className="pb-3 border-b bg-gray-50/80">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-4 w-4 text-indigo-500" />
              Release Notes
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-gray-500">Context / diff (optional)</p>
              <Textarea
                value={diffText}
                onChange={(e) => setDiffText(e.target.value)}
                placeholder="Paste diff or description for richer notes…"
                className="min-h-[100px] text-sm resize-none bg-gray-50 border-gray-200 focus:bg-white transition-colors"
                data-testid="input-diff-notes"
              />
            </div>
            <Button
              onClick={handleGenerateNotes}
              variant="outline"
              className="w-full"
              disabled={generateNotesMutation.isPending}
              data-testid="button-generate-notes"
            >
              {generateNotesMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Generate Notes
            </Button>

            {generatedNotes && (
              <div className="pt-1 space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">{generatedNotes.version}</Badge>
                  <span className="text-xs text-gray-400 truncate">{generatedNotes.summary}</span>
                </div>
              </div>
            )}

            {notes && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-gray-500">Final notes (editable)</p>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-[180px] font-mono text-sm resize-none"
                  data-testid="textarea-final-notes"
                />
              </div>
            )}

            {!notes && !generateNotesMutation.isPending && (
              <div className="py-8 text-center text-gray-400">
                <FileText className="h-8 w-8 mx-auto mb-2 opacity-20" />
                <p className="text-sm">Click Generate Notes to produce release copy.</p>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
