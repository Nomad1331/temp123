import { useState, useEffect, useMemo, useCallback } from "react";
import { ReactFlow, Background, Controls, MiniMap, Node, Edge, NodeTypes } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Button } from "@/components/ui/button";
import { Network, Plus, List, LogOut, User, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useTheories } from "@/hooks/useTheories";
import { supabase } from "@/integrations/supabase/client";
import TheoryNode, { TheoryNodeData } from "@/components/TheoryNode";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Define nodeTypes outside component to prevent recreation
const nodeTypes: NodeTypes = {
  theory: TheoryNode,
};

const NetworkMap = () => {
  const navigate = useNavigate();
  const { signOut, user } = useAuth();
  const { data: theories, isLoading } = useTheories();
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [theoryClaims, setTheoryClaims] = useState<Record<string, string[]>>({});

  // Fetch claims for a theory
  const fetchClaims = useCallback(async (theoryId: string) => {
    if (theoryClaims[theoryId]) return;
    
    const { data } = await supabase
      .from("theory_claims")
      .select("claim_text")
      .eq("theory_id", theoryId)
      .order("claim_order");
    
    if (data) {
      setTheoryClaims(prev => ({
        ...prev,
        [theoryId]: data.map(c => c.claim_text),
      }));
    }
  }, [theoryClaims]);

  // Toggle node expansion
  const toggleNode = useCallback(async (nodeId: string) => {
    setExpandedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
        fetchClaims(nodeId);
      }
      return newSet;
    });
  }, [fetchClaims]);

  // Generate nodes and edges from theories
  const { nodes, edges } = useMemo(() => {
    if (!theories || theories.length === 0) {
      return { nodes: [], edges: [] };
    }

    // Simple circular layout for now
    const radius = 300;
    const centerX = 400;
    const centerY = 300;

    const theoryNodes: Node[] = theories.map((theory, index) => {
      const angle = (index / theories.length) * 2 * Math.PI;
      const isExpanded = expandedNodes.has(theory.id);
      
      return {
        id: theory.id,
        data: {
          label: theory.title,
          connectionCount: theory.connection_count || 0,
          claims: theoryClaims[theory.id] || [],
          isExpanded,
          onToggle: () => toggleNode(theory.id),
        },
        position: {
          x: centerX + radius * Math.cos(angle),
          y: centerY + radius * Math.sin(angle),
        },
        type: "theory",
      };
    });

    // TODO: Generate edges from theory_connections table
    const theoryEdges: Edge[] = [];

    return { nodes: theoryNodes, edges: theoryEdges };
  }, [theories, expandedNodes, theoryClaims, toggleNode]);

  return (
    <div className="h-screen w-full bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
              <Network className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Conspiracy Network</h1>
              <p className="text-sm text-muted-foreground">Connect the dots</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/archive")}
              className="border-border hover:bg-secondary"
            >
              <List className="h-4 w-4 mr-2" />
              Archive
            </Button>
            <Button
              size="sm"
              onClick={() => navigate("/add")}
              className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-glow"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Theory
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="border-border">
                  <User className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-card border-border">
                <DropdownMenuItem disabled className="text-muted-foreground text-xs">
                  {user?.email}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/settings")}>
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={signOut}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Network Visualization */}
      <div className="flex-1 relative">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
              <p className="text-muted-foreground">Loading your network...</p>
            </div>
          </div>
        ) : nodes.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center max-w-md px-6">
              <div className="mb-6 relative">
                <div className="absolute inset-0 bg-gradient-glow opacity-50 animate-pulse-glow" />
                <Network className="h-24 w-24 text-primary mx-auto relative" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-3">
                Your Investigation Board Awaits
              </h2>
              <p className="text-muted-foreground mb-6">
                Start adding conspiracy theories to see the connections emerge. Each theory becomes a node in your personal knowledge network.
              </p>
              <Button
                onClick={() => navigate("/add")}
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-glow"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Theory
              </Button>
            </div>
          </div>
        ) : (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            fitView
            className="bg-background"
          >
            <Background color="hsl(var(--border))" gap={16} />
            <Controls className="bg-card border-border" />
            <MiniMap
              className="bg-card border border-border"
              nodeColor="hsl(var(--primary))"
            />
          </ReactFlow>
        )}
      </div>
    </div>
  );
};

export default NetworkMap;
