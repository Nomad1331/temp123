import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Loader2, Sparkles, Edit3 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCategories } from "@/hooks/useTheories";

interface ExtractedData {
  title: string;
  summary: string;
  claims: string[];
  entities: Array<{ name: string; type: string; description?: string }>;
  category_id: string | null;
  suggested_connections: Array<{ theory_id: string; reason: string; strength: number }>;
  user_notes: string;
  transcript: string;
  ocrText: string;
}

const AddTheory = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: categories } = useCategories();
  
  // Step 1: Instagram URL input
  const [instagramUrl, setInstagramUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Step 2: Review AI-extracted data
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [editedData, setEditedData] = useState<ExtractedData | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  // Manual mode
  const [mode, setMode] = useState<"auto" | "manual">("auto");

  const validateInstagramUrl = (url: string) => {
    const instagramRegex = /^https?:\/\/(www\.)?instagram\.com\/(p|reel|tv)\/[A-Za-z0-9_-]+/;
    return instagramRegex.test(url);
  };

  const handleAnalyze = async () => {
    if (!instagramUrl.trim()) {
      toast({
        title: "Missing URL",
        description: "Please enter an Instagram URL",
        variant: "destructive",
      });
      return;
    }

    if (!validateInstagramUrl(instagramUrl)) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid Instagram post, reel, or TV URL",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);

    try {
      // Step 1: Download the video
      toast({
        title: "Downloading video...",
        description: "Fetching content from Instagram",
      });
      const { data: downloadData, error: downloadError } = await supabase.functions.invoke("download-instagram", {
        body: { instagramUrl },
      });

      if (downloadError) throw downloadError;
      if (!downloadData?.videoUrl) throw new Error("Failed to get video URL");

      console.log("Video downloaded:", downloadData);

      // Step 2: Transcribe audio
      toast({
        title: "Transcribing audio...",
        description: "Converting speech to text",
      });
      const { data: transcriptData, error: transcriptError } = await supabase.functions.invoke("transcribe-audio", {
        body: { audioUrl: downloadData.audioUrl || downloadData.videoUrl },
      });

      if (transcriptError) {
        console.warn("Transcription failed:", transcriptError);
        toast({
          title: "Transcription Warning",
          description: "Could not transcribe audio, continuing without it",
          variant: "default",
        });
      }

      const transcript = transcriptData?.transcript || "";
      console.log("Transcription:", transcript);

      // Step 3: Extract OCR text
      toast({
        title: "Extracting text...",
        description: "Reading text from video frames",
      });
      const { data: ocrData, error: ocrError } = await supabase.functions.invoke("extract-ocr", {
        body: { videoUrl: downloadData.videoUrl },
      });

      if (ocrError) {
        console.warn("OCR failed:", ocrError);
        toast({
          title: "OCR Warning",
          description: "Could not extract text from video, continuing without it",
          variant: "default",
        });
      }

      const ocrText = ocrData?.ocrText || "";
      console.log("OCR text:", ocrText);

      // Step 4: Analyze theory with all extracted data
      toast({
        title: "Analyzing theory...",
        description: "AI is processing the content",
      });
      const { data, error } = await supabase.functions.invoke("analyze-theory", {
        body: {
          instagramUrl,
          transcript,
          ocrText,
        },
      });

      if (error) {
        console.error("Analysis error:", error);
        throw error;
      }

      if (data.error) {
        throw new Error(data.error);
      }

      if (!data.success || !data.data) {
        throw new Error("Failed to extract theory data");
      }

      // Store extracted data with transcript and OCR text
      // Map category_id to actual UUID if needed
      let categoryId = data.data.category_id;
      
      // Check if category_id is not a valid UUID (contains underscore or not in uuid format)
      if (categoryId && (categoryId.includes('_') || !categoryId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i))) {
        // Try to find matching category by name or category_type
        const matchingCategory = categories?.find(
          cat => cat.category_type === categoryId || 
                 cat.name.toLowerCase() === categoryId.toLowerCase().replace(/_/g, ' ')
        );
        categoryId = matchingCategory?.id || categories?.[0]?.id || null;
      }

      const extractedDataWithMeta = {
        ...data.data,
        category_id: categoryId,
        transcript,
        ocrText,
      };

      setExtractedData(extractedDataWithMeta);
      setEditedData(extractedDataWithMeta);
      
      toast({
        title: "Analysis Complete!",
        description: "Review the AI-extracted data below",
      });
    } catch (error: any) {
      console.error("Error analyzing theory:", error);
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to analyze the theory. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!editedData) return;

    setIsSaving(true);

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Create theory
      const { data: theory, error: theoryError } = await supabase
        .from("theories")
        .insert({
          title: editedData.title,
          summary: editedData.summary,
          instagram_url: instagramUrl,
          category_id: editedData.category_id,
          user_notes: editedData.user_notes,
          transcript: editedData.transcript,
          ocr_text: editedData.ocrText,
          user_id: user.id,
        })
        .select()
        .single();

      if (theoryError) throw theoryError;

      // Create claims (trim and skip empty)
      const cleanedClaims = editedData.claims.map((c) => c.trim()).filter((c) => c.length > 0);
      const claimsToInsert = cleanedClaims.map((claim, index) => ({
        theory_id: theory.id,
        claim_text: claim,
        claim_order: index + 1,
      }));

      const { error: claimsError } = await supabase
        .from("theory_claims")
        .insert(claimsToInsert);

      if (claimsError) throw claimsError;

      // Create entities
      for (const entity of editedData.entities) {
        // Check if entity exists
        const { data: existingEntity } = await supabase
          .from("entities")
          .select()
          .eq("name", entity.name)
          .single();

        let entityId = existingEntity?.id;

        // Create entity if doesn't exist
        if (!entityId) {
          const { data: newEntity, error: entityError } = await supabase
            .from("entities")
            .insert({
              name: entity.name,
              type: entity.type as any,
              description: entity.description,
            })
            .select()
            .single();

          if (entityError) throw entityError;
          entityId = newEntity.id;
        }

        // Link entity to theory
        await supabase
          .from("theory_entities")
          .insert({ theory_id: theory.id, entity_id: entityId });
      }

      toast({
        title: "Theory Saved!",
        description: "Your conspiracy theory has been added to the network",
      });

      navigate("/archive");
    } catch (error: any) {
      console.error("Error saving theory:", error);
      toast({
        title: "Save Failed",
        description: error.message || "Failed to save the theory. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (extractedData && editedData) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              onClick={() => {
                setExtractedData(null);
                setEditedData(null);
              }}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Review Theory</h1>
              <p className="text-muted-foreground">Edit the AI-generated data before saving</p>
            </div>
          </div>

          <Card className="p-6 bg-gradient-card border-border shadow-card mb-6">
            <div className="space-y-6">
              <div>
                <Label>Title</Label>
                <Input
                  value={editedData.title}
                  onChange={(e) => setEditedData({ ...editedData, title: e.target.value })}
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Summary</Label>
                <Textarea
                  value={editedData.summary}
                  onChange={(e) => setEditedData({ ...editedData, summary: e.target.value })}
                  className="mt-2 min-h-[100px]"
                />
              </div>

              <div>
                <Label>Category</Label>
                <Select
                  value={editedData.category_id ?? undefined}
                  onValueChange={(value) => setEditedData({ ...editedData, category_id: value })}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Main Claims ({editedData.claims.length})</Label>
                <div className="mt-2 space-y-2">
                  {editedData.claims.map((claim, idx) => (
                    <div key={idx} className="flex gap-2">
                      <Input
                        value={claim}
                        onChange={(e) => {
                          const newClaims = [...editedData.claims];
                          newClaims[idx] = e.target.value;
                          setEditedData({ ...editedData, claims: newClaims });
                        }}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          const newClaims = editedData.claims.filter((_, i) => i !== idx);
                          setEditedData({ ...editedData, claims: newClaims });
                        }}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    onClick={() => setEditedData({ ...editedData, claims: [...editedData.claims, ""] })}
                  >
                    Add Claim
                  </Button>
                </div>
              </div>

              <div>
                <Label>Entities ({editedData.entities.length})</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {editedData.entities.map((entity, idx) => (
                    <Badge key={idx} variant="secondary" className="gap-1">
                      {entity.name} ({entity.type})
                      <button
                        onClick={() => {
                          const newEntities = editedData.entities.filter((_, i) => i !== idx);
                          setEditedData({ ...editedData, entities: newEntities });
                        }}
                        className="ml-1 hover:text-destructive"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label>Notes</Label>
                <Textarea
                  value={editedData.user_notes}
                  onChange={(e) => setEditedData({ ...editedData, user_notes: e.target.value })}
                  className="mt-2 min-h-[80px]"
                />
              </div>
            </div>
          </Card>

          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={() => {
                setExtractedData(null);
                setEditedData(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-glow"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Theory"
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/archive")}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Add Theory</h1>
            <p className="text-muted-foreground">Add a new conspiracy theory to your network</p>
          </div>
        </div>

        <Card className="p-6 bg-gradient-card border-border shadow-card">
          <Tabs value={mode} onValueChange={(v) => setMode(v as any)} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="auto" className="gap-2">
                <Sparkles className="h-4 w-4" />
                AI Extract (Recommended)
              </TabsTrigger>
              <TabsTrigger value="manual" className="gap-2">
                <Edit3 className="h-4 w-4" />
                Manual Entry
              </TabsTrigger>
            </TabsList>

            <TabsContent value="auto" className="space-y-4">
              <div>
                <Label>Instagram URL *</Label>
                <Input
                  type="url"
                  placeholder="https://www.instagram.com/p/..."
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  className="mt-2"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Paste the Instagram post, reel, or TV URL. Everything else is automated!
                </p>
              </div>

              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <p className="text-sm font-medium text-foreground">✨ Fully Automated Process</p>
                <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                  <li>Download video from Instagram</li>
                  <li>Transcribe audio to text</li>
                  <li>Extract text from video frames (OCR)</li>
                  <li>Analyze content with AI</li>
                </ul>
              </div>

              <Button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-glow"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Analyzing with AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Analyze Theory
                  </>
                )}
              </Button>
            </TabsContent>

            <TabsContent value="manual" className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Manual entry coming soon. Use AI Extract for now - it's much faster!
              </p>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

export default AddTheory;
