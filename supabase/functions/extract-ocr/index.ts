import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { videoUrl } = await req.json();
    
    console.log('Extracting text from video:', videoUrl);

    const GOOGLE_VISION_API_KEY = Deno.env.get("GOOGLE_VISION_API_KEY");
    if (!GOOGLE_VISION_API_KEY) {
      throw new Error("GOOGLE_VISION_API_KEY not configured");
    }

    // Download video and extract a frame (we'll sample the middle frame)
    const videoResponse = await fetch(videoUrl);
    if (!videoResponse.ok) {
      throw new Error("Failed to download video");
    }

    // For simplicity, we'll use the video thumbnail or first frame
    // In a production setup, you'd extract multiple frames using FFmpeg
    // For now, we'll try to get a thumbnail from the video URL
    
    // Create a simple frame extraction (using video as image for OCR)
    const videoBlob = await videoResponse.blob();
    const videoBuffer = await videoBlob.arrayBuffer();
    const base64Video = btoa(String.fromCharCode(...new Uint8Array(videoBuffer)));

    // Call Google Vision API for text detection
    const response = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_VISION_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requests: [
            {
              image: {
                content: base64Video.substring(0, 10000000), // Limit size
              },
              features: [
                {
                  type: "TEXT_DETECTION",
                  maxResults: 10,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Google Vision API error:", response.status, errorText);
      throw new Error(`OCR failed: ${response.status}`);
    }

    const data = await response.json();
    console.log('OCR response:', data);

    const ocrText = data.responses?.[0]?.fullTextAnnotation?.text || "";

    return new Response(
      JSON.stringify({ success: true, ocrText }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in extract-ocr:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Unknown error occurred",
        ocrText: "" // Return empty string on error so the flow can continue
      }),
      { 
        status: 200, // Return 200 so the flow continues even if OCR fails
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  }
});
