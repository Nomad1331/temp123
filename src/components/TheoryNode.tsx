import { memo } from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { ChevronDown, ChevronUp } from "lucide-react";

export interface TheoryNodeData extends Record<string, unknown> {
  label: string;
  connectionCount: number;
  claims?: string[];
  isExpanded: boolean;
  onToggle: () => void;
}

const TheoryNode = memo(({ data }: NodeProps) => {
  const { label, connectionCount, claims = [], isExpanded, onToggle } = data as TheoryNodeData;

  return (
    <div
      className="bg-card border border-primary rounded-lg shadow-lg transition-all duration-300"
      style={{
        minWidth: isExpanded ? "300px" : "180px",
        maxWidth: isExpanded ? "400px" : "180px",
      }}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      
      <div className="p-3 cursor-pointer" onClick={(e) => { e.stopPropagation(); onToggle(); }}>
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-sm text-foreground line-clamp-2">
            {label}
          </h3>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-primary flex-shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          )}
        </div>
        
        <p className="text-xs text-muted-foreground">
          {connectionCount} connections
        </p>

        {isExpanded && claims.length > 0 && (
          <div className="mt-3 pt-3 border-t border-border space-y-2">
            <p className="text-xs font-medium text-primary">Claims:</p>
            <ul className="space-y-1.5">
              {claims.map((claim, index) => (
                <li key={index} className="text-xs text-muted-foreground flex gap-2">
                  <span className="text-primary flex-shrink-0">•</span>
                  <span className="line-clamp-3">{claim}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="opacity-0" />
    </div>
  );
});

TheoryNode.displayName = "TheoryNode";

export default TheoryNode;
