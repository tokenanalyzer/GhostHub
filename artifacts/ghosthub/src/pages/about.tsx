import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Github, Twitter, Mail, Linkedin, FolderOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const LOGO_PATH = "public/assets/branding/logo.PNG";

function LogoBig() {
  const [imgError, setImgError] = useState(false);
  if (!imgError) {
    return (
      <img
        src="/assets/branding/logo.PNG"
        alt="GhostHub"
        className="h-24 w-auto mx-auto object-contain"
        onError={() => setImgError(true)}
        data-testid="img-about-logo"
      />
    );
  }
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl mx-auto flex items-center justify-center shadow-lg">
        <span className="text-white font-bold text-3xl tracking-tight">GH</span>
      </div>
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg">
        <FolderOpen className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
        <span className="text-xs text-amber-700 font-mono">{LOGO_PATH}</span>
      </div>
      <p className="text-xs text-gray-400 text-center max-w-xs">
        Drop <span className="font-mono font-semibold">logo.PNG</span> at the path above to activate branding.
      </p>
    </div>
  );
}

export default function About() {
  return (
    <div className="max-w-xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4">

      <div className="text-center space-y-4">
        <LogoBig />
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 mt-4">GhostHub</h1>
          <p className="text-gray-500 mt-1">Premium AI-assisted developer suite</p>
        </div>
        <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">v1.0.0</Badge>
      </div>

      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 px-8 py-5 border-b">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-1">Developer</h2>
          <p className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
            Adil Husain
          </p>
        </div>
        <CardContent className="p-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href="mailto:adilcryptonews@gmail.com"
              className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors text-gray-700 text-sm font-medium border border-gray-100"
              data-testid="link-email-primary"
            >
              <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
              <span className="truncate">adilcryptonews@gmail.com</span>
            </a>
            <a
              href="mailto:adilhusain3176@gmail.com"
              className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors text-gray-700 text-sm font-medium border border-gray-100"
              data-testid="link-email-secondary"
            >
              <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
              <span className="truncate">adilhusain3176@gmail.com</span>
            </a>
            <a
              href="https://x.com/HUSAIN3413"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors text-gray-700 text-sm font-medium border border-gray-100"
              data-testid="link-twitter"
            >
              <Twitter className="h-4 w-4 text-gray-400 flex-shrink-0" />
              @HUSAIN3413
            </a>
            <a
              href="https://github.com/tokenanalyzer"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors text-gray-700 text-sm font-medium border border-gray-100"
              data-testid="link-github"
            >
              <Github className="h-4 w-4 text-gray-400 flex-shrink-0" />
              tokenanalyzer
            </a>
            <a
              href="https://linkedin.com/in/adil-hussain"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors text-gray-700 text-sm font-medium border border-gray-100 sm:col-span-2"
              data-testid="link-linkedin"
            >
              <Linkedin className="h-4 w-4 text-gray-400 flex-shrink-0" />
              Adil Hussain
            </a>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-4">AI Council</h2>
          <div className="space-y-3 text-sm text-gray-600">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium text-gray-900">Groq</p>
                <p className="text-xs text-gray-500 mt-0.5">Fast parsing, issue isolation, first-pass analysis</p>
              </div>
              <Badge variant="secondary" className="text-xs ml-4 flex-shrink-0">llama-3.3-70b</Badge>
            </div>
            <Separator />
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium text-gray-900">Gemini</p>
                <p className="text-xs text-gray-500 mt-0.5">Primary reasoning, synthesis, patch strategy</p>
              </div>
              <Badge variant="secondary" className="text-xs ml-4 flex-shrink-0">gemini-2.0-flash</Badge>
            </div>
            <Separator />
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium text-gray-900">SambaNova</p>
                <p className="text-xs text-gray-500 mt-0.5">Audit, validation, confidence scoring</p>
              </div>
              <Badge variant="secondary" className="text-xs ml-4 flex-shrink-0">Llama-3.3-70B</Badge>
            </div>
            <Separator />
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium text-gray-900">OpenClaw</p>
                <p className="text-xs text-gray-500 mt-0.5">Internal Gemini-only multi-step orchestration mode</p>
              </div>
              <Badge className="text-xs ml-4 flex-shrink-0 bg-indigo-100 text-indigo-700 border-0">Internal</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
