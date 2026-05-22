import { useState } from "react";
import { useGetMemory, useDeleteMemory } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { Trash2, Database, Loader2, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { DropdownMenu, DropdownMenuContent, DropdownMenuCheckboxItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function Memory() {
  const { data: memoryState, isLoading, refetch } = useGetMemory();
  const deleteMutation = useDeleteMemory();
  const { toast } = useToast();
  
  const [filterType, setFilterType] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Memory item deleted" });
        refetch();
      },
      onError: () => {
        toast({ title: "Failed to delete item", variant: "destructive" });
      }
    });
  };

  const filteredItems = memoryState?.items.filter(item => filterType ? item.type === filterType : true) || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Ghost Memory</h1>
          <p className="text-gray-500 mt-2">Stored intelligence, preferences, and session data.</p>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2">
              <Filter className="h-4 w-4" />
              {filterType ? `Type: ${filterType}` : 'All Types'}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuCheckboxItem checked={filterType === null} onCheckedChange={() => setFilterType(null)}>
              All
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={filterType === 'patch'} onCheckedChange={() => setFilterType('patch')}>
              Patch
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={filterType === 'diff'} onCheckedChange={() => setFilterType('diff')}>
              Diff
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={filterType === 'lock'} onCheckedChange={() => setFilterType('lock')}>
              Lock
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={filterType === 'log'} onCheckedChange={() => setFilterType('log')}>
              Log
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {memoryState?.preferredDiffTone && (
        <Card className="bg-indigo-50/50 border-indigo-100">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-indigo-500" />
              <span className="font-medium text-indigo-900">Preferred Tone</span>
            </div>
            <Badge variant="outline" className="bg-white">{memoryState.preferredDiffTone}</Badge>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      ) : filteredItems.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500 flex flex-col items-center">
            <Database className="h-12 w-12 text-gray-300 mb-4" />
            <p>No memory items found.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => (
            <Card key={item.id} className="overflow-hidden hover:border-indigo-200 transition-colors">
              <div className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:items-start justify-between">
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="capitalize text-xs">
                      {item.type}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 line-clamp-2 sm:line-clamp-3 font-mono bg-gray-50 p-2 rounded border break-all">
                    {item.content}
                  </p>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-gray-400 hover:text-red-600 self-end sm:self-start flex-shrink-0"
                  onClick={() => handleDelete(item.id)}
                  disabled={deleteMutation.isPending && deleteMutation.variables?.id === item.id}
                >
                  {deleteMutation.isPending && deleteMutation.variables?.id === item.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}