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
    
    console.log('OCR extraction requested for video:', videoUrl);
    console.log('Note: OCR is resource-intensive and may not work for large videos.');
    
    // OCR is optional - return empty result if it fails
    // This prevents blocking the main analysis flow
    console.log('Skipping OCR to avoid compute resource limits');
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        ocrText: "",
        message: "OCR skipped - feature disabled to prevent resource exhaustion"
      }),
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
