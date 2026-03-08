import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface Workspace {
  id: string;
  name: string;
  slug: string;
  created_by: string;
}

interface WorkspaceContextType {
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  setCurrentWorkspace: (w: Workspace) => void;
  loading: boolean;
  createWorkspace: (name: string) => Promise<Workspace | null>;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setWorkspaces([]);
      setCurrentWorkspace(null);
      setLoading(false);
      return;
    }
    loadWorkspaces();
  }, [user]);

  async function loadWorkspaces() {
    const { data } = await supabase
      .from('workspaces')
      .select('*')
      .order('created_at', { ascending: true });
    
    const ws = (data ?? []) as Workspace[];
    setWorkspaces(ws);
    if (ws.length > 0 && !currentWorkspace) {
      setCurrentWorkspace(ws[0]);
    }
    setLoading(false);
  }

  async function createWorkspace(name: string): Promise<Workspace | null> {
    if (!user) return null;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    
    const { data: ws, error } = await supabase
      .from('workspaces')
      .insert({ name, slug, created_by: user.id })
      .select()
      .single();
    
    if (error || !ws) return null;

    // Add user as owner
    await supabase.from('workspace_members').insert({
      workspace_id: ws.id,
      user_id: user.id,
      role: 'owner',
    });

    const workspace = ws as Workspace;
    setWorkspaces(prev => [...prev, workspace]);
    setCurrentWorkspace(workspace);
    return workspace;
  }

  return (
    <WorkspaceContext.Provider value={{ workspaces, currentWorkspace, setCurrentWorkspace, loading, createWorkspace }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return context;
}
