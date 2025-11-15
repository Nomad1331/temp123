import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { instagramUrl, transcript, ocrText } = await req.json();
    
    console.log('Analyzing theory from Instagram:', instagramUrl);

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY not configured");
    }

    // Get all existing theories and categories for context
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { data: categories } = await supabase.from("categories").select("id, name, description, category_type");
    const { data: theories } = await supabase.from("theories").select("id, title, summary");

    const systemPrompt = `You are an expert conspiracy theory analyst. Analyze the provided content and extract ALL key claims and structured information.

Available categories:
${categories?.map(c => `- ${c.category_type}: ${c.name}`).join('\n')}

${theories && theories.length > 0 ? `Existing theories:\n${theories.slice(0, 10).map(t => `- ${t.id}: ${t.title}`).join('\n')}` : ''}

CRITICAL INSTRUCTIONS:
- Extract EVERY distinct claim mentioned in the content - don't skip any important details
- Each claim should be a complete, specific sentence capturing one key assertion
- Include claims about what happened, who was involved, when it happened, and the consequences
- Don't combine multiple claims into one - separate them out
- Aim for 5-10 comprehensive claims that capture the entire theory`;

    // Validate we have some content to analyze
    if (!transcript && !ocrText) {
      return new Response(
        JSON.stringify({ 
          error: "No content found. The video has no detectable speech or text." 
        }), 
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userPrompt = `Analyze this conspiracy theory content and extract ALL key claims:

Instagram URL: ${instagramUrl}
${transcript ? `Transcript: ${transcript}` : 'No speech detected'}
${ocrText ? `OCR Text: ${ocrText}` : 'No text detected'}

Extract:
1. A compelling title (max 100 chars)
2. A concise summary (2-3 sentences covering the entire theory)
3. ALL main claims (5-10 detailed claims - extract EVERY key assertion, don't skip important details)
4. All entities involved (people, organizations, events, places, dates)
5. Best matching category
6. Connections to existing theories if any match
7. Detailed notes about the theory`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-pro",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "extract_theory_data",
              description: "Extract structured conspiracy theory data",
              parameters: {
                type: "object",
                properties: {
                  title: { type: "string", description: "Complete, compelling title" },
                  summary: { type: "string", description: "2-3 complete sentences summarizing the entire theory" },
                  claims: {
                    type: "array",
                    items: { type: "string" },
                    description: "Array of 5-10 detailed, specific claims - extract EVERY key assertion from the content"
                  },
                  entities: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string" },
                        type: { 
                          type: "string", 
                          enum: ["person", "organization", "event", "place", "date"] 
                        },
                        description: { type: "string" }
                      },
                      required: ["name", "type"]
                    }
                  },
                  category_id: { 
                    type: "string", 
                    enum: ["government_coverup", "aliens_ufos", "ancient_civilizations", "corporate_conspiracy", "health_medical", "historical_events", "secret_societies", "technology", "environmental", "financial", "other"]
                  },
                  suggested_connections: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        theory_id: { type: "string" },
                        reason: { type: "string" },
                        strength: { type: "number", minimum: 1, maximum: 5 }
                      },
                      required: ["theory_id", "reason", "strength"]
                    }
                  },
                  user_notes: { type: "string" }
                },
                required: ["title", "summary", "claims", "category_id"]
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "extract_theory_data" } }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Lovable AI error details:", {
        status: response.status,
        error: errorText,
        transcriptLength: transcript?.length || 0,
        systemPromptLength: systemPrompt.length,
        userPromptLength: userPrompt.length
      });
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), 
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required. Please add credits to your Lovable workspace." }), 
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      if (response.status === 400) {
        console.error("Bad Request - possibly malformed request");
        return new Response(
          JSON.stringify({ 
            error: "Unable to analyze content. Please check the content quality.",
            details: errorText 
          }), 
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      return new Response(
        JSON.stringify({ 
          error: `AI Gateway error: ${response.status}`,
          details: errorText 
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    console.log('AI response:', JSON.stringify(data, null, 2));
    
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      throw new Error("No tool call in AI response");
    }

    const extractedData = JSON.parse(toolCall.function.arguments);
    console.log('Extracted theory data:', extractedData);

    return new Response(
      JSON.stringify({ success: true, data: extractedData }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in analyze-theory:", error);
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
