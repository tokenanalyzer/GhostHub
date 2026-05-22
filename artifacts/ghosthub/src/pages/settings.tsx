import { useState } from "react";
import { useGetApiKeys, useSetApiKey, useClearApiKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Key, CheckCircle2, AlertCircle, Zap, Cpu } from "lucide-react";
import { SiGoogle } from "react-icons/si";

export default function Settings() {
  const { data: keys, isLoading } = useGetApiKeys();
  
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Council Settings</h1>
        <p className="text-gray-500 mt-2">Manage credentials for your AI council members.</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-[200px] w-full rounded-xl" />
          <Skeleton className="h-[200px] w-full rounded-xl" />
        </div>
      ) : (
        <div className="space-y-6">
          <ApiKeyCard provider="gemini" configured={keys?.gemini || false} title="Gemini" icon={<SiGoogle className="h-5 w-5" />} />
          <ApiKeyCard provider="groq" configured={keys?.groq || false} title="Groq" icon={<Zap className="h-5 w-5" />} />
          <ApiKeyCard provider="sambanova" configured={keys?.sambanova || false} title="SambaNova" icon={<Cpu className="h-5 w-5" />} />
        </div>
      )}
    </div>
  );
}

function ApiKeyCard({ provider, configured, title, icon }: { provider: 'gemini' | 'groq' | 'sambanova', configured: boolean, title: string, icon: React.ReactNode }) {
  const [keyValue, setKeyValue] = useState("");
  const { toast } = useToast();
  
  const setKeyMutation = useSetApiKey();
  const clearKeyMutation = useClearApiKey();

  const handleSave = () => {
    if (!keyValue.trim()) return;
    setKeyMutation.mutate({ provider, data: { key: keyValue } }, {
      onSuccess: () => {
        toast({ title: `${title} Key Saved` });
        setKeyValue("");
      }
    });
  };

  const handleClear = () => {
    clearKeyMutation.mutate({ provider }, {
      onSuccess: () => {
        toast({ title: `${title} Key Cleared` });
      }
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gray-100 rounded-md">
            {icon}
          </div>
          <div>
            <CardTitle className="text-lg">{title}</CardTitle>
            <CardDescription>API key configuration</CardDescription>
          </div>
        </div>
        <Badge variant={configured ? "default" : "secondary"} className={configured ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
          {configured ? (
            <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Configured</span>
          ) : (
            <span className="flex items-center gap-1"><AlertCircle className="h-3 w-3" /> Missing</span>
          )}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 mt-2">
          <div className="flex-1 relative">
            <Key className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <Input 
              type="password" 
              placeholder={configured ? "••••••••••••••••" : "Enter API key..."}
              className="pl-9"
              value={keyValue}
              onChange={(e) => setKeyValue(e.target.value)}
            />
          </div>
          <Button 
            onClick={handleSave} 
            disabled={!keyValue || setKeyMutation.isPending}
          >
            {setKeyMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save
          </Button>
          {configured && (
            <Button variant="outline" onClick={handleClear} disabled={clearKeyMutation.isPending} className="text-red-600 hover:text-red-700">
              Clear
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}