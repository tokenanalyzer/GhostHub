import { Card, CardContent } from "@/components/ui/card";
import { Github, Twitter, Mail, Linkedin } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function About() {
  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-8">
      <div className="text-center space-y-4">
        <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl mx-auto flex items-center justify-center shadow-lg">
          <span className="text-white font-bold text-3xl">GH</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-gray-900">GhostHub</h1>
        <p className="text-xl text-gray-500">Premium AI-assisted code operations.</p>
        <Badge variant="outline" className="mx-auto bg-gray-50">v1.0.0</Badge>
      </div>

      <Card className="mt-12">
        <CardContent className="p-8 text-center space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-1">Developer</h2>
            <p className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
              Adil Husain
            </p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <a href="mailto:adilcryptonews@gmail.com" className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-50 hover:bg-gray-100 transition-colors text-gray-700 text-sm font-medium">
              <Mail className="h-4 w-4" />
              adilcryptonews@gmail.com
            </a>
            <a href="https://x.com/HUSAIN3413" target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-50 hover:bg-gray-100 transition-colors text-gray-700 text-sm font-medium">
              <Twitter className="h-4 w-4" />
              @HUSAIN3413
            </a>
            <a href="https://github.com/tokenanalyzer" target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-50 hover:bg-gray-100 transition-colors text-gray-700 text-sm font-medium">
              <Github className="h-4 w-4" />
              tokenanalyzer
            </a>
            <a href="#" className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-50 hover:bg-gray-100 transition-colors text-gray-700 text-sm font-medium">
              <Linkedin className="h-4 w-4" />
              Adil Hussain
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}