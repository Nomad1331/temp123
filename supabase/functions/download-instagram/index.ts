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
    const { instagramUrl } = await req.json();
    
    console.log('Downloading Instagram video:', instagramUrl);

    const SCRAPECREATORS_API_KEY = Deno.env.get("SCRAPECREATORS_API_KEY");
    if (!SCRAPECREATORS_API_KEY) {
      throw new Error("SCRAPECREATORS_API_KEY not configured");
    }

    // Call Scrape Creators API to get video URL (using GET with query params)
    const apiUrl = new URL("https://api.scrapecreators.com/v1/instagram/post");
    apiUrl.searchParams.append("url", instagramUrl);
    
    const response = await fetch(apiUrl.toString(), {
      method: "GET",
      headers: {
        "x-api-key": SCRAPECREATORS_API_KEY,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Scrape Creators API error:", response.status, errorText);
      throw new Error(`Failed to download video: ${response.status}`);
    }

    const data = await response.json();
    console.log('Video download API call successful');

    // Extract video URL from the nested response structure
    const media = data?.data?.xdt_shortcode_media;
    
    if (!media) {
      console.error('No media data in response:', JSON.stringify(data, null, 2));
      throw new Error("No media data in response");
    }

    // Try to get video URL from various possible locations
    const videoUrl = 
      media.video_url || 
      media.video_versions?.[0]?.url ||
      media.video_dash_manifest ||
      (media.is_video && media.display_url);
    
    if (!videoUrl) {
      console.error('Media structure:', JSON.stringify(media, null, 2));
      throw new Error("No video URL found in media data");
    }

    console.log('Video URL extracted successfully');

    return new Response(
      JSON.stringify({ 
        success: true, 
        videoUrl, 
        audioUrl: media.audio_url || null 
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in download-instagram:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Unknown error occurred" 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  }
});
