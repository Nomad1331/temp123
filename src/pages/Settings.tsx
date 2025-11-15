import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Key, Database, Palette, Download, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Settings = () => {
  const navigate = useNavigate();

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
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Configure your investigation tools</p>
        </div>
      </header>

      {/* Settings Content */}
      <div className="container mx-auto px-6 py-8 max-w-4xl">
        <div className="space-y-6">
          {/* API Keys Section */}
          <Card className="p-6 bg-gradient-card border-border shadow-card">
            <div className="flex items-center gap-3 mb-4">
              <Key className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">API Configuration</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Instagram Scraping API Key
                </label>
                <Input
                  type="password"
                  placeholder="Enter HikerAPI or Scrape Creators API key"
                  className="bg-background border-border"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Used to download Instagram reels
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Transcription API Key
                </label>
                <Input
                  type="password"
                  placeholder="Enter Whisper or Groq API key"
                  className="bg-background border-border"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Used for audio transcription
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  OCR API Key
                </label>
                <Input
                  type="password"
                  placeholder="Enter Google Vision or OCR.space API key"
                  className="bg-background border-border"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Used for extracting text from video frames
                </p>
              </div>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Save API Keys
              </Button>
            </div>
          </Card>

          {/* Database Section */}
          <Card className="p-6 bg-gradient-card border-border shadow-card">
            <div className="flex items-center gap-3 mb-4">
              <Database className="h-5 w-5 text-accent" />
              <h2 className="text-xl font-semibold text-foreground">Database</h2>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-background/50 rounded-md border border-border">
                <p className="text-sm text-muted-foreground">
                  Configure Lovable Cloud to store your theories and connections
                </p>
              </div>
              <Button variant="outline" className="border-border">
                Configure Cloud Storage
              </Button>
            </div>
          </Card>

          {/* Data Management */}
          <Card className="p-6 bg-gradient-card border-border shadow-card">
            <div className="flex items-center gap-3 mb-4">
              <Palette className="h-5 w-5 text-neon-green" />
              <h2 className="text-xl font-semibold text-foreground">Data Management</h2>
            </div>
            <div className="space-y-4">
              <div className="flex gap-4">
                <Button variant="outline" className="flex-1 border-border">
                  <Download className="h-4 w-4 mr-2" />
                  Export All Data
                </Button>
                <Button variant="outline" className="flex-1 border-border">
                  <Upload className="h-4 w-4 mr-2" />
                  Import Data
                </Button>
              </div>
              <div className="pt-4 border-t border-border">
                <Button variant="destructive" className="w-full">
                  Clear All Data
                </Button>
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  This action cannot be undone
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Settings;
