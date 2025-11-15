import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Search, Grid, List as ListIcon, Plus, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheories, useSearchTheories, useCategories } from "@/hooks/useTheories";

const Archive = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { data: allTheories, isLoading } = useTheories();
  const { data: searchResults } = useSearchTheories(searchQuery);
  const { data: categories } = useCategories();

  const theories = searchQuery ? searchResults : allTheories;

  const getCategoryColor = (categoryId: string | null) => {
    if (!categoryId || !categories) return "#64748B";
    const category = categories.find((c) => c.id === categoryId);
    return category?.color || "#64748B";
  };

  const getCategoryName = (categoryId: string | null) => {
    if (!categoryId || !categories) return "Uncategorized";
    const category = categories.find((c) => c.id === categoryId);
    return category?.name || "Uncategorized";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/")}
            className="mb-2"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Network
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Theory Archive</h1>
              <p className="text-muted-foreground">Browse and search your knowledge base</p>
            </div>
            <Button
              onClick={() => navigate("/add")}
              className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-glow"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Theory
            </Button>
          </div>
        </div>
      </header>

      {/* Controls */}
      <div className="border-b border-border bg-card/30">
        <div className="container mx-auto px-6 py-4">
          <div className="flex gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search theories, people, organizations, events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-background border-border"
              />
            </div>
            <div className="flex gap-1 border border-border rounded-md p-1 bg-background">
              <Button
                variant={viewMode === "grid" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className="border-0"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="border-0"
              >
                <ListIcon className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-6 py-8">
        {isLoading ? (
          <div className="text-center py-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading theories...</p>
          </div>
        ) : !theories || theories.length === 0 ? (
          <div className="text-center py-20">
            <div className="mb-6 relative inline-block">
              <div className="absolute inset-0 bg-gradient-glow opacity-50 animate-pulse-glow" />
              <Search className="h-16 w-16 text-primary mx-auto relative" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-3">
              {searchQuery ? "No theories found" : "No Theories Yet"}
            </h2>
            <p className="text-muted-foreground mb-6">
              {searchQuery
                ? `No theories match "${searchQuery}"`
                : "Start building your conspiracy knowledge base by adding your first theory"}
            </p>
            {!searchQuery && (
              <Button
                onClick={() => navigate("/add")}
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-glow"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Theory
              </Button>
            )}
          </div>
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                : "space-y-4"
            }
          >
            {theories.map((theory) => (
              <Card
                key={theory.id}
                className="bg-gradient-card border-border shadow-card hover:shadow-glow transition-all duration-300 cursor-pointer group"
                onClick={() => navigate(`/theory/${theory.id}`)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg group-hover:text-primary transition-colors">
                      {theory.title}
                    </CardTitle>
                    <Badge
                      style={{ backgroundColor: getCategoryColor(theory.category_id) }}
                      className="text-xs whitespace-nowrap"
                    >
                      {getCategoryName(theory.category_id)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                    {theory.summary}
                  </p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{new Date(theory.created_at).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1">
                      <span className="inline-block w-2 h-2 rounded-full bg-primary" />
                      {theory.connection_count} connections
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Archive;
