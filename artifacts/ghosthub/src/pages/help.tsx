import { useState } from "react";
import {
  BookOpen,
  Zap,
  LayoutDashboard,
  Wrench,
  GitMerge,
  Rocket,
  Settings,
  Database,
  Activity,
  Info,
  Cpu,
  ShieldAlert,
  BarChart2,
  Smartphone,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Search,
  KeyRound,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";

type Section = {
  id: string;
  label: string;
  icon: typeof BookOpen;
  color: string;
  content: React.ReactNode;
};

function Step({ n, text }: { n: number; text: string }) {
  return (
    <li className="flex gap-3 items-start">
      <span className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs mt-0.5">
        {n}
      </span>
      <span className="text-sm text-gray-700 leading-relaxed">{text}</span>
    </li>
  );
}

function TipBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 flex gap-2.5 items-start">
      <Zap className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
      <p className="text-sm text-amber-800 leading-relaxed">{children}</p>
    </div>
  );
}

function NoteBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 flex gap-2.5 items-start">
      <Info className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
      <p className="text-sm text-blue-800 leading-relaxed">{children}</p>
    </div>
  );
}

function WarningBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-3 bg-red-50 border border-red-200 rounded-lg px-4 py-3 flex gap-2.5 items-start">
      <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
      <p className="text-sm text-red-800 leading-relaxed">{children}</p>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, color }: { icon: typeof BookOpen; title: string; color: string }) {
  return (
    <div className="flex items-center gap-2.5 py-1">
      <div className={`flex items-center justify-center w-8 h-8 rounded-lg ${color}`}>
        <Icon className="h-4 w-4 text-white" />
      </div>
      <span className="font-semibold text-gray-900">{title}</span>
    </div>
  );
}

const SECTIONS: Section[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    color: "bg-indigo-500",
    content: (
      <div className="space-y-4 text-sm text-gray-700">
        <p>
          The Dashboard is your mission control. It gives you an instant overview of your session state and AI council status.
        </p>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">What you see:</p>
          <ul className="space-y-2 ml-1">
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" /><span><strong>Patch Sessions</strong> — total number of error logs you've analyzed with Phantom Patch in this session.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" /><span><strong>Diffs Processed</strong> — total git diffs you've run through Spectral Diff.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" /><span><strong>Memory Items</strong> — total logs and diffs stored in Ghost Memory for later review.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" /><span><strong>Council Health Chip</strong> — top-right badge showing the AI council status. Green = at least one provider active. Red = offline (local fallback only).</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" /><span><strong>Recent Activity Feed</strong> — a live log of recent patch and diff events. Empty on first launch.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" /><span><strong>Configure Keys Banner</strong> — appears when no API keys are set. Click it to jump straight to Settings.</span></li>
          </ul>
        </div>
        <TipBox>Clicking a stat card (Patch Sessions, Diffs Processed, Memory Items) will navigate you directly to the relevant module.</TipBox>
      </div>
    ),
  },
  {
    id: "phantom-patch",
    label: "Phantom Patch",
    icon: Wrench,
    color: "bg-violet-500",
    content: (
      <div className="space-y-4 text-sm text-gray-700">
        <p>
          Phantom Patch is GhostHub's error intelligence engine. Paste any raw error log, stack trace, or compiler output and the AI council will normalize it, identify the root cause, score its severity, and generate actionable patch suggestions.
        </p>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">Step-by-step usage:</p>
          <ol className="space-y-2.5">
            <Step n={1} text="Navigate to Phantom Patch from the sidebar or bottom nav." />
            <Step n={2} text="Paste your full error log, stack trace, or compiler output into the text area. The more context the better — include surrounding lines if available." />
            <Step n={3} text="Optionally enable OpenClaw Mode (only available if a Gemini key is configured). OpenClaw uses a multi-step reasoning chain for more thorough root-cause analysis." />
            <Step n={4} text='Click "Analyze Log". The AI council will process the error and return results.' />
            <Step n={5} text="Review the Normalized Summary, Error Type, Root Cause, and Confidence Score." />
            <Step n={6} text="Follow the Patch Suggestions (numbered list). Each suggestion is a concrete remediation step." />
            <Step n={7} text="Check the Affected Files panel for filenames referenced in the error." />
          </ol>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">Output fields explained:</p>
          <ul className="space-y-2 ml-1">
            <li className="flex gap-2"><span className="font-medium text-gray-900 flex-shrink-0">Normalized Summary:</span><span>A human-readable restatement of the error, stripped of boilerplate.</span></li>
            <li className="flex gap-2"><span className="font-medium text-gray-900 flex-shrink-0">Error Type:</span><span>Classified category (e.g. TypeError, NetworkError, BuildError).</span></li>
            <li className="flex gap-2"><span className="font-medium text-gray-900 flex-shrink-0">Root Cause:</span><span>The AI's best explanation of why the error occurred.</span></li>
            <li className="flex gap-2"><span className="font-medium text-gray-900 flex-shrink-0">Severity:</span><span>Critical / High / Medium / Low — how urgently the error needs to be addressed.</span></li>
            <li className="flex gap-2"><span className="font-medium text-gray-900 flex-shrink-0">Confidence:</span><span>How confident the AI is in its analysis. 80%+ is reliable; below 60% means the error may be ambiguous.</span></li>
            <li className="flex gap-2"><span className="font-medium text-gray-900 flex-shrink-0">Patch Suggestions:</span><span>Ordered list of concrete fixes to try, most likely first.</span></li>
            <li className="flex gap-2"><span className="font-medium text-gray-900 flex-shrink-0">Affected Files:</span><span>Filenames and paths extracted from the error trace.</span></li>
          </ul>
        </div>
        <TipBox>For best results, include the full stack trace rather than just the error message line. Line numbers and file paths help the AI identify root cause more accurately.</TipBox>
        <NoteBox>Provider chain: Groq → Gemini → SambaNova. If all AI providers are unavailable, a local pattern-matching fallback runs instead. Look for the "Local Fallback" badge in results.</NoteBox>
      </div>
    ),
  },
  {
    id: "spectral-diff",
    label: "Spectral Diff",
    icon: GitMerge,
    color: "bg-blue-500",
    content: (
      <div className="space-y-4 text-sm text-gray-700">
        <p>
          Spectral Diff translates a raw git diff into three audience-ready communication formats: Technical (for engineers), Casual (for teammates), and Launch Hype (for product announcements).
        </p>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">Step-by-step usage:</p>
          <ol className="space-y-2.5">
            <Step n={1} text="Run `git diff` or `git diff HEAD~1` in your terminal and copy the output." />
            <Step n={2} text="Navigate to Spectral Diff and paste the diff into the text area." />
            <Step n={3} text="Optionally enable OpenClaw Mode for a deeper narrative with more context-aware language." />
            <Step n={4} text='Click "Process Diff" and wait for the three narratives to generate.' />
            <Step n={5} text="Switch between the Technical, Casual, and Launch Hype tabs to read each version." />
            <Step n={6} text="Copy the narrative best suited for your audience." />
          </ol>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">The three narrative formats:</p>
          <ul className="space-y-3 ml-1">
            <li><span className="font-semibold text-gray-900">Technical</span> — precise, implementation-focused. Mentions specific files, functions, and technical rationale. Best for code review comments, PR descriptions, or internal engineering updates.</li>
            <li><span className="font-semibold text-gray-900">Casual</span> — plain English. Explains what changed without jargon. Good for team Slack messages, standup notes, or manager updates.</li>
            <li><span className="font-semibold text-gray-900">Launch Hype</span> — energetic and outcome-focused. Frames the change as a user benefit. Ideal for release notes, Twitter/X announcements, or product changelogs.</li>
          </ul>
        </div>
        <TipBox>Paste a focused, scoped diff for the best narratives. Very large diffs (thousands of lines) may produce generic results. Break large PRs into logical chunks.</TipBox>
        <NoteBox>Provider chain: Gemini (primary) → Groq (fallback). If neither is available, a local template generates placeholder narratives.</NoteBox>
      </div>
    ),
  },
  {
    id: "anchor-lock",
    label: "Anchor Lock",
    icon: Rocket,
    color: "bg-rose-500",
    content: (
      <div className="space-y-4 text-sm text-gray-700">
        <p>
          Anchor Lock is your release readiness gate. Use it before every deployment to verify your release checklist, generate final release notes, and lock your workspace version.
        </p>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">Release Readiness Checklist:</p>
          <ol className="space-y-2.5">
            <Step n={1} text="Work through each item in the checklist by clicking the checkbox when it's complete." />
            <Step n={2} text="Items are grouped by category: Quality, Process, Documentation, Safety." />
            <Step n={3} text="The readiness percentage (shown top-right) updates in real time. Aim for 100% before releasing." />
            <Step n={4} text="Checklist state is persisted — it survives page refreshes." />
          </ol>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">Generating Release Notes:</p>
          <ol className="space-y-2.5">
            <Step n={1} text="Optionally paste a git diff or change description in the Context / diff field on the right panel." />
            <Step n={2} text='Click "Generate Notes" to produce AI-written release notes.' />
            <Step n={3} text="The notes appear below the button. Copy them for your changelog, GitHub release, or deployment ticket." />
          </ol>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">Locking a Release:</p>
          <ol className="space-y-2.5">
            <Step n={1} text='Type a version string (e.g. "v2.1.0") into the version field.' />
            <Step n={2} text='Click "Lock Workspace" to record the release. This creates a locked snapshot in Ghost Memory.' />
          </ol>
        </div>
        <TipBox>You can lock a workspace even if the checklist is not 100% complete. The readiness score is recorded alongside the lock so you have an audit trail.</TipBox>
        <WarningBox>Locking is not reversible from the UI. It records the state permanently in Ghost Memory. Use the version field to distinguish releases clearly (v1.0.0, v1.0.1, etc).</WarningBox>
      </div>
    ),
  },
  {
    id: "council-settings",
    label: "Council Settings",
    icon: Settings,
    color: "bg-gray-600",
    content: (
      <div className="space-y-4 text-sm text-gray-700">
        <p>
          Council Settings is where you configure your AI provider API keys. Keys are stored server-side only and are never returned to the browser — the frontend only ever sees a true/false per provider.
        </p>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">Adding a key:</p>
          <ol className="space-y-2.5">
            <Step n={1} text="Navigate to Settings from the sidebar." />
            <Step n={2} text="Find the provider card (Gemini, Groq, or SambaNova)." />
            <Step n={3} text="Paste your API key into the masked input field. The placeholder shows a hint of the expected key prefix." />
            <Step n={4} text='Click "Save" or press Enter. The badge on the card changes from "Not set" to "Active".' />
          </ol>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">The three providers:</p>
          <ul className="space-y-2 ml-1">
            <li><span className="font-semibold text-indigo-700">Gemini (Google)</span> — Primary AI for Spectral Diff and OpenClaw reasoning. Get a key at aistudio.google.com. Key prefix: AIza…</li>
            <li><span className="font-semibold text-indigo-700">Groq</span> — Fast first-pass parser for Phantom Patch. Get a key at console.groq.com. Key prefix: gsk_…</li>
            <li><span className="font-semibold text-indigo-700">SambaNova</span> — Confidence auditor and quality scorer. Get a key at cloud.sambanova.ai. Key prefix: snoa-…</li>
          </ul>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">Removing a key:</p>
          <p>Clear the input field completely and click Save, or use the Clear button if visible. The badge will revert to "Not set".</p>
        </div>
        <NoteBox>You don't need all three keys. Each module degrades gracefully — it skips unavailable providers and falls back down the chain. Even with zero keys, GhostHub runs in local fallback mode.</NoteBox>
        <TipBox>For maximum AI quality: add Groq + Gemini. Groq handles fast parsing; Gemini handles deep reasoning and all three narrative formats for Spectral Diff.</TipBox>
      </div>
    ),
  },
  {
    id: "council-health",
    label: "Council Health",
    icon: Activity,
    color: "bg-emerald-500",
    content: (
      <div className="space-y-4 text-sm text-gray-700">
        <p>
          Council Health shows the real-time connectivity status of each AI provider. It runs live pings against each provider's API when you visit the page.
        </p>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">Status meanings:</p>
          <ul className="space-y-2 ml-1">
            <li className="flex gap-2 items-center"><span className="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0" /><span><strong>Healthy</strong> — provider API is reachable and your key is valid.</span></li>
            <li className="flex gap-2 items-center"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 flex-shrink-0" /><span><strong>Degraded</strong> — provider responded but with an error (rate limit, quota exceeded, or API issue).</span></li>
            <li className="flex gap-2 items-center"><span className="w-2.5 h-2.5 rounded-full bg-red-500 flex-shrink-0" /><span><strong>Offline</strong> — provider is unreachable or key is invalid.</span></li>
            <li className="flex gap-2 items-center"><span className="w-2.5 h-2.5 rounded-full bg-gray-300 flex-shrink-0" /><span><strong>Unconfigured</strong> — no API key set for this provider.</span></li>
          </ul>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">Overall system status (top-right badge):</p>
          <ul className="space-y-2 ml-1">
            <li><strong>System: Healthy</strong> — at least one provider is fully operational.</li>
            <li><strong>System: Degraded</strong> — providers configured but none fully healthy.</li>
            <li><strong>System: Offline</strong> — no providers configured or all offline (local fallback mode active).</li>
          </ul>
        </div>
        <TipBox>Use the Refresh button to re-run all health checks without reloading the page. The "last checked" timestamp at the bottom tells you how recent the data is.</TipBox>
        <NoteBox>Health checks only run when at least one API key is configured. With no keys, the page shows an empty state with a link to Settings.</NoteBox>
      </div>
    ),
  },
  {
    id: "ghost-memory",
    label: "Ghost Memory",
    icon: Database,
    color: "bg-purple-500",
    content: (
      <div className="space-y-4 text-sm text-gray-700">
        <p>
          Ghost Memory stores all your Phantom Patch sessions, Spectral Diff history, and locked releases. It's a searchable archive you can browse and clear as needed.
        </p>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">What's stored:</p>
          <ul className="space-y-2 ml-1">
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-purple-500 flex-shrink-0 mt-0.5" /><span><strong>Patch sessions</strong> — every error log analyzed, including the result, severity, and confidence score.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-purple-500 flex-shrink-0 mt-0.5" /><span><strong>Diff history</strong> — every processed git diff with the three narratives.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-purple-500 flex-shrink-0 mt-0.5" /><span><strong>Release locks</strong> — every workspace lock with version string, readiness score, and timestamp.</span></li>
          </ul>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">Using Memory:</p>
          <ol className="space-y-2.5">
            <Step n={1} text="Use the type filter buttons (All / Patches / Diffs / Locks) to narrow the list." />
            <Step n={2} text="Each item shows its type, timestamp, and a short summary." />
            <Step n={3} text="Click the trash icon on any item to delete it. Deletion is immediate." />
            <Step n={4} text='Use "Clear All" to wipe the entire history.' />
          </ol>
        </div>
        <WarningBox>Memory is stored on the server in JSON files. Deleting items is permanent. There is no undo.</WarningBox>
        <TipBox>Memory persists across page refreshes and server restarts. It's the project's durable storage layer — use it to track your analysis history over time.</TipBox>
      </div>
    ),
  },
  {
    id: "about",
    label: "About",
    icon: Info,
    color: "bg-pink-500",
    content: (
      <div className="space-y-4 text-sm text-gray-700">
        <p>
          The About page shows the GhostHub version, developer contact info, and the complete AI Council roster — listing each AI provider, the model used, and its role in the system.
        </p>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">What you'll find:</p>
          <ul className="space-y-2 ml-1">
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-pink-500 flex-shrink-0 mt-0.5" /><span>Developer: Adil Husain — contact email, Twitter/X, GitHub, LinkedIn.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-pink-500 flex-shrink-0 mt-0.5" /><span>AI Council table — each member's name, model ID, and role.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-pink-500 flex-shrink-0 mt-0.5" /><span>App version badge — current GhostHub version.</span></li>
          </ul>
        </div>
        <NoteBox>If you've placed your own logo at <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">public/assets/branding/logo.PNG</code>, it appears here and throughout the app. Otherwise the GH gradient placeholder is shown.</NoteBox>
      </div>
    ),
  },
  {
    id: "openclaw",
    label: "OpenClaw Mode",
    icon: Sparkles,
    color: "bg-amber-500",
    content: (
      <div className="space-y-4 text-sm text-gray-700">
        <p>
          OpenClaw is GhostHub's enhanced reasoning mode. When enabled, instead of a single AI call, the system runs a multi-step chain of thought using Gemini — breaking the problem down into sub-questions before synthesizing a final answer.
        </p>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">How it works:</p>
          <ol className="space-y-2.5">
            <Step n={1} text="Step 1 — Decomposition: Gemini breaks the input into logical sub-problems." />
            <Step n={2} text="Step 2 — Deep analysis: Each sub-problem is analyzed individually." />
            <Step n={3} text="Step 3 — Synthesis: Results are combined into a final high-confidence answer." />
          </ol>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">When to use OpenClaw:</p>
          <ul className="space-y-2 ml-1">
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" /><span>Complex or ambiguous error logs where the root cause is unclear.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" /><span>Large diffs spanning many files or subsystems.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" /><span>When you need high-quality, publication-ready narratives from Spectral Diff.</span></li>
          </ul>
        </div>
        <TipBox>OpenClaw takes longer to run (typically 3–10 seconds vs under 2 seconds for standard mode) but produces significantly more detailed analysis. Toggle it off for fast iteration.</TipBox>
        <WarningBox>OpenClaw requires a Gemini API key. The toggle is hidden if no Gemini key is configured. Go to Council Settings to add one.</WarningBox>
      </div>
    ),
  },
  {
    id: "provider-badges",
    label: "Provider Badges",
    icon: Cpu,
    color: "bg-cyan-500",
    content: (
      <div className="space-y-4 text-sm text-gray-700">
        <p>
          Provider badges appear on result cards to tell you exactly which AI providers were used to produce an analysis. Understanding them helps you calibrate trust in the result.
        </p>
        <div className="space-y-3">
          <p className="font-semibold text-gray-900">Badge types:</p>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <Badge variant="secondary" className="flex-shrink-0 text-xs">Groq</Badge>
              <span>Groq processed this analysis. Fast inference, used as the first-pass parser for Phantom Patch.</span>
            </div>
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <Badge variant="secondary" className="flex-shrink-0 text-xs">Gemini</Badge>
              <span>Google Gemini processed this analysis. Primary provider for Spectral Diff and OpenClaw reasoning.</span>
            </div>
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <Badge variant="secondary" className="flex-shrink-0 text-xs">SambaNova</Badge>
              <span>SambaNova processed this analysis. Used as the confidence auditor and quality scorer.</span>
            </div>
            <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg border border-amber-100">
              <Badge variant="outline" className="flex-shrink-0 text-xs border-amber-200 text-amber-700 bg-amber-50">Local Fallback</Badge>
              <span>No AI provider was available. The result was generated by GhostHub's built-in local pattern analysis. Results are less detailed but always available.</span>
            </div>
          </div>
        </div>
        <NoteBox>Multiple badges can appear together — for example, Groq + Gemini means the analysis was processed through both providers in the routing chain.</NoteBox>
      </div>
    ),
  },
  {
    id: "confidence",
    label: "Confidence Score",
    icon: BarChart2,
    color: "bg-teal-500",
    content: (
      <div className="space-y-4 text-sm text-gray-700">
        <p>
          The Confidence Score is a percentage (0–100%) that reflects how certain the AI is about its analysis. It appears on Phantom Patch result cards.
        </p>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">Score ranges:</p>
          <ul className="space-y-3 ml-1">
            <li className="flex gap-3 items-start">
              <span className="w-14 flex-shrink-0 text-xs font-bold text-green-700 bg-green-100 rounded px-1.5 py-0.5 text-center">80–100%</span>
              <span><strong>High confidence.</strong> The AI has strong signal — the error type is well-recognized, the stack trace is clear, and the root cause is unambiguous. Follow the patch suggestions closely.</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="w-14 flex-shrink-0 text-xs font-bold text-amber-700 bg-amber-100 rounded px-1.5 py-0.5 text-center">60–79%</span>
              <span><strong>Moderate confidence.</strong> The analysis is reasonable but the error may have multiple possible causes. Review the suggestions and cross-check with your own knowledge.</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="w-14 flex-shrink-0 text-xs font-bold text-red-700 bg-red-100 rounded px-1.5 py-0.5 text-center">0–59%</span>
              <span><strong>Low confidence.</strong> The error is ambiguous, malformed, or from an unusual context. Treat suggestions as starting points, not definitive answers. Consider using OpenClaw mode.</span>
            </li>
          </ul>
        </div>
        <TipBox>If you get a low confidence score, try pasting more context — the full stack trace, the preceding log lines, or the relevant source code snippet alongside the error.</TipBox>
      </div>
    ),
  },
  {
    id: "fallback",
    label: "Fallback Mode",
    icon: ShieldAlert,
    color: "bg-orange-500",
    content: (
      <div className="space-y-4 text-sm text-gray-700">
        <p>
          Fallback Mode is GhostHub's safety net. When no AI providers are available (either no keys configured, or all providers are unreachable), the system automatically switches to local pattern-based analysis.
        </p>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">What fallback provides:</p>
          <ul className="space-y-2 ml-1">
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-orange-500 flex-shrink-0 mt-0.5" /><span>Basic error type classification using keyword matching.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-orange-500 flex-shrink-0 mt-0.5" /><span>Severity estimation based on error keywords (critical/error/warning).</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-orange-500 flex-shrink-0 mt-0.5" /><span>Generic patch suggestions derived from the error type.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-orange-500 flex-shrink-0 mt-0.5" /><span>File path extraction from the error text.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-orange-500 flex-shrink-0 mt-0.5" /><span>Template-based diff narratives for Spectral Diff.</span></li>
          </ul>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">How to identify fallback results:</p>
          <p>Look for the amber <Badge variant="outline" className="text-xs border-amber-200 text-amber-700 bg-amber-50">Local Fallback</Badge> badge on any result card. Results with this badge are less detailed and have lower confidence scores.</p>
        </div>
        <TipBox>GhostHub never crashes or shows an empty page due to AI provider issues. Fallback mode ensures you always get some output. Add API keys in Council Settings for full AI-powered results.</TipBox>
      </div>
    ),
  },
  {
    id: "missing-keys",
    label: "Missing Key Behavior",
    icon: KeyRound,
    color: "bg-red-500",
    content: (
      <div className="space-y-4 text-sm text-gray-700">
        <p>
          GhostHub is designed to run gracefully even with no API keys configured. Here's exactly what happens in each scenario:
        </p>
        <div className="space-y-3">
          <div className="p-3 rounded-lg border border-gray-200 bg-gray-50 space-y-1">
            <p className="font-semibold text-gray-900 text-xs uppercase tracking-wide">No keys at all</p>
            <p>A yellow warning banner appears on Phantom Patch and Spectral Diff pages. All analysis runs in local fallback mode. Results are generated but marked with the Local Fallback badge. The Dashboard shows "Council offline".</p>
          </div>
          <div className="p-3 rounded-lg border border-gray-200 bg-gray-50 space-y-1">
            <p className="font-semibold text-gray-900 text-xs uppercase tracking-wide">Only Groq key set</p>
            <p>Phantom Patch uses Groq for fast parsing. Spectral Diff falls back to Groq instead of Gemini — narratives are available but shorter. OpenClaw toggle is hidden.</p>
          </div>
          <div className="p-3 rounded-lg border border-gray-200 bg-gray-50 space-y-1">
            <p className="font-semibold text-gray-900 text-xs uppercase tracking-wide">Only Gemini key set</p>
            <p>Spectral Diff uses Gemini (primary). Phantom Patch skips Groq and goes directly to Gemini. OpenClaw toggle appears. SambaNova confidence auditing is skipped.</p>
          </div>
          <div className="p-3 rounded-lg border border-gray-200 bg-gray-50 space-y-1">
            <p className="font-semibold text-gray-900 text-xs uppercase tracking-wide">Groq + Gemini + SambaNova (full council)</p>
            <p>Maximum capability. Full routing chain: Groq parses → Gemini reasons → SambaNova audits confidence. All features including OpenClaw available.</p>
          </div>
        </div>
        <NoteBox>API keys are stored server-side only. Even if the browser is compromised, your keys are never exposed. The server only tells the frontend whether a key is "set" (true/false).</NoteBox>
      </div>
    ),
  },
  {
    id: "mobile-nav",
    label: "Mobile Navigation",
    icon: Smartphone,
    color: "bg-slate-500",
    content: (
      <div className="space-y-4 text-sm text-gray-700">
        <p>
          GhostHub is fully mobile-optimized. The layout adapts automatically based on your screen size.
        </p>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">Mobile layout:</p>
          <ul className="space-y-2 ml-1">
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-slate-500 flex-shrink-0 mt-0.5" /><span><strong>Sticky header</strong> — shows the GhostHub logo and a hamburger menu button at the top of every page.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-slate-500 flex-shrink-0 mt-0.5" /><span><strong>Bottom navigation bar</strong> — fixed at the bottom of the screen. Shows Dashboard, Phantom Patch, Spectral Diff, and Anchor Lock with icons and short labels. Active page is highlighted in indigo.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-slate-500 flex-shrink-0 mt-0.5" /><span><strong>Side drawer</strong> — tap the hamburger icon (top-right) to open a full navigation drawer with all pages including Settings, Memory, Health, About, and Help.</span></li>
          </ul>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-gray-900">Desktop layout:</p>
          <ul className="space-y-2 ml-1">
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-slate-500 flex-shrink-0 mt-0.5" /><span><strong>Sticky sidebar</strong> — persistent left sidebar with Core and System navigation groups.</span></li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-slate-500 flex-shrink-0 mt-0.5" /><span>No bottom nav on desktop — the sidebar handles all navigation.</span></li>
          </ul>
        </div>
        <TipBox>On mobile, use the bottom nav for the four most-used tools. Access Settings, Memory, Health, About, and Help via the hamburger drawer.</TipBox>
        <NoteBox>GhostHub is also installable as a PWA on Android and iOS. In your browser, tap "Add to Home Screen" to install it as a standalone app without needing an app store.</NoteBox>
      </div>
    ),
  },
];

const TROUBLESHOOTING = [
  {
    q: "The Analyze Log / Process Diff button does nothing",
    a: "Make sure you've pasted content into the text area. The buttons are disabled while a previous request is loading. Check that the API server is running (orange dot in browser console means network error).",
  },
  {
    q: "All results show 'Local Fallback' badge",
    a: "No API keys are configured. Go to Council Settings and add at least one key (Groq is recommended for Phantom Patch, Gemini for Spectral Diff). If keys are set but fallback persists, visit Council Health to check provider status.",
  },
  {
    q: "Council Health shows 'Offline' even though I saved a key",
    a: "Click Refresh on the Health page. If still offline, the key may be invalid or the provider's API may be down. Double-check the key by copying it fresh from the provider's dashboard. Ensure there are no extra spaces around the key.",
  },
  {
    q: "OpenClaw toggle is not visible",
    a: "OpenClaw requires a Gemini API key. Go to Council Settings and add a Gemini key (prefix: AIza…). The toggle will appear automatically on Phantom Patch and Spectral Diff pages once the key is active.",
  },
  {
    q: "Checklist items reset after refresh",
    a: "Checklist state is persisted to the server. If it resets, the API server may not be running or the data directory may not be writable. Check the API server logs for errors.",
  },
  {
    q: "The app is blank or shows a white screen",
    a: "This is usually a JavaScript error. Open browser DevTools (F12), go to the Console tab, and look for red errors. If you see 'Failed to fetch' errors, the API server may be down. Try refreshing. If the error persists, check the workflow logs.",
  },
  {
    q: "Settings badges still show 'Not set' after saving a key",
    a: "Wait one second after clicking Save — the badge updates via a server round-trip. If it stays as 'Not set', the key may have been rejected (check for invalid characters). Try clearing and re-pasting the key.",
  },
  {
    q: "Mobile bottom navigation is covered by phone keyboard",
    a: "This is a common mobile browser behavior. Dismiss the keyboard by tapping outside the text area before using the bottom nav. The nav is designed to stay above the safe area.",
  },
  {
    q: "The app is slow or taking a long time to analyze",
    a: "AI provider response times vary by load. Groq is typically fastest (under 2 seconds). Gemini varies from 1–5 seconds. OpenClaw mode runs multiple steps and can take 5–15 seconds. If the spinner runs for more than 30 seconds, the request may have timed out — try again.",
  },
  {
    q: "How do I reset everything and start fresh?",
    a: "Go to Ghost Memory and use 'Clear All' to wipe analysis history. Re-check your checklist items in Anchor Lock. API keys persist until manually cleared in Settings.",
  },
];

export default function Help() {
  const [search, setSearch] = useState("");
  const searchLower = search.toLowerCase();

  const filteredSections = SECTIONS.filter(
    (s) =>
      !search ||
      s.label.toLowerCase().includes(searchLower)
  );

  const filteredTroubleshooting = TROUBLESHOOTING.filter(
    (t) =>
      !search ||
      t.q.toLowerCase().includes(searchLower) ||
      t.a.toLowerCase().includes(searchLower)
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Help Center</h1>
        </div>
        <p className="text-gray-500 ml-12">User manual and reference guide for all GhostHub modules.</p>
      </div>

      {/* Quick Start */}
      <Card className="border-2 border-indigo-100 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2 font-bold text-indigo-900">
            <Zap className="h-5 w-5 text-indigo-500" />
            Quick Start — Be up and running in 3 steps
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-4">
            <li className="flex gap-4 items-start">
              <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-indigo-500 text-white font-bold text-sm">1</span>
              <div>
                <p className="font-semibold text-gray-900">Configure your API keys</p>
                <p className="text-sm text-gray-600 mt-0.5">Go to <strong>Settings</strong> → add at least one key. Groq (free tier available at console.groq.com) is the fastest way to get started. GhostHub also works without keys using local fallback mode.</p>
              </div>
            </li>
            <Separator />
            <li className="flex gap-4 items-start">
              <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-purple-500 text-white font-bold text-sm">2</span>
              <div>
                <p className="font-semibold text-gray-900">Analyze your first error</p>
                <p className="text-sm text-gray-600 mt-0.5">Go to <strong>Phantom Patch</strong> → paste any error log or stack trace → click <strong>Analyze Log</strong>. You'll get a root cause analysis, severity score, and patch suggestions in seconds.</p>
              </div>
            </li>
            <Separator />
            <li className="flex gap-4 items-start">
              <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-pink-500 text-white font-bold text-sm">3</span>
              <div>
                <p className="font-semibold text-gray-900">Process a diff before merging</p>
                <p className="text-sm text-gray-600 mt-0.5">Run <code className="text-xs bg-white px-1.5 py-0.5 rounded border border-gray-200">git diff HEAD~1</code> → copy the output → go to <strong>Spectral Diff</strong> → paste and click <strong>Process Diff</strong>. Get three ready-to-use narrative formats for different audiences.</p>
              </div>
            </li>
          </ol>
        </CardContent>
      </Card>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          className="pl-10 bg-white"
          placeholder="Search help topics…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Module Reference */}
      {filteredSections.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">Module Reference</h2>
          <Accordion type="multiple" className="space-y-2">
            {filteredSections.map((section) => (
              <AccordionItem
                key={section.id}
                value={section.id}
                className="border border-gray-100 rounded-xl bg-white shadow-sm overflow-hidden"
              >
                <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-gray-50 [&[data-state=open]]:bg-gray-50">
                  <SectionHeader icon={section.icon} title={section.label} color={section.color} />
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-5 pt-1 border-t border-gray-100">
                  {section.content}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      )}

      {/* Troubleshooting */}
      {filteredTroubleshooting.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">Troubleshooting</h2>
          <Accordion type="multiple" className="space-y-2">
            {filteredTroubleshooting.map((item, i) => (
              <AccordionItem
                key={i}
                value={`trouble-${i}`}
                className="border border-gray-100 rounded-xl bg-white shadow-sm overflow-hidden"
              >
                <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-gray-50 [&[data-state=open]]:bg-gray-50 text-left">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0" />
                    <span className="font-medium text-gray-900 text-sm">{item.q}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4 pt-1 border-t border-gray-100">
                  <p className="text-sm text-gray-700 leading-relaxed pl-6">{item.a}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      )}

      {search && filteredSections.length === 0 && filteredTroubleshooting.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No help topics matching "{search}"</p>
          <button className="mt-2 text-sm text-indigo-500 underline" onClick={() => setSearch("")}>Clear search</button>
        </div>
      )}

      {/* Footer note */}
      <div className="text-center text-xs text-gray-400 pb-4">
        GhostHub v1.0.0 · AI-assisted developer suite · Built by Adil Husain
      </div>
    </div>
  );
}
