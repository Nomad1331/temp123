import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Loader2, ExternalLink, FileText, Link as LinkIcon } from "lucide-react";
import { useTheory, useCategories } from "@/hooks/useTheories";

const TheoryDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: theory, isLoading } = useTheory(id!);
  const { data: categories } = useCategories();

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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!theory) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-3">Theory not found</h2>
          <Button onClick={() => navigate("/archive")} variant="outline">
            Return to Archive
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/archive")}
            className="mb-2"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Archive
          </Button>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-foreground">{theory.title}</h1>
                <Badge
                  style={{ backgroundColor: getCategoryColor(theory.category_id) }}
                  className="text-sm"
                >
                  {getCategoryName(theory.category_id)}
                </Badge>
              </div>
              <p className="text-muted-foreground">
                Added {new Date(theory.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto px-6 py-8 max-w-4xl">
        {/* Summary */}
        <Card className="mb-6 bg-gradient-card border-border shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground leading-relaxed">{theory.summary}</p>
          </CardContent>
        </Card>

        {/* Claims */}
        {theory.claims && theory.claims.length > 0 && (
          <Card className="mb-6 bg-gradient-card border-border shadow-card">
            <CardHeader>
              <CardTitle>Key Claims</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3">
                {theory.claims.map((claim, index) => (
                  <li key={claim.id} className="flex gap-3">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-semibold flex-shrink-0">
                      {index + 1}
                    </span>
                    <span className="text-foreground pt-0.5">{claim.claim_text}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        )}

        {/* Transcript */}
        {theory.transcript && (
          <Card className="mb-6 bg-gradient-card border-border shadow-card">
            <CardHeader>
              <CardTitle>Full Transcript</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                {theory.transcript}
              </p>
            </CardContent>
          </Card>
        )}

        {/* OCR Text */}
        {theory.ocr_text && (
          <Card className="mb-6 bg-gradient-card border-border shadow-card">
            <CardHeader>
              <CardTitle>Extracted Text</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                {theory.ocr_text}
              </p>
            </CardContent>
          </Card>
        )}

        {/* User Notes */}
        {theory.user_notes && (
          <Card className="mb-6 bg-gradient-card border-border shadow-card">
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                {theory.user_notes}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Links */}
        <Card className="mb-6 bg-gradient-card border-border shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LinkIcon className="h-5 w-5" />
              Sources
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <a
              href={theory.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-primary hover:underline"
            >
              <ExternalLink className="h-4 w-4" />
              Instagram Post
            </a>
            {theory.video_url && (
              <a
                href={theory.video_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-primary hover:underline"
              >
                <ExternalLink className="h-4 w-4" />
                Video Source
              </a>
            )}
          </CardContent>
        </Card>

        {/* Entities */}
        {theory.entities && theory.entities.length > 0 && (
          <Card className="mb-6 bg-gradient-card border-border shadow-card">
            <CardHeader>
              <CardTitle>Entities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {theory.entities.map((entity) => (
                  <Badge key={entity.id} variant="secondary">
                    {entity.name} ({entity.type})
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tags */}
        {theory.tags && theory.tags.length > 0 && (
          <Card className="bg-gradient-card border-border shadow-card">
            <CardHeader>
              <CardTitle>Tags</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {theory.tags.map((tag) => (
                  <Badge key={tag.id} variant="outline">
                    {tag.name}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default TheoryDetail;
