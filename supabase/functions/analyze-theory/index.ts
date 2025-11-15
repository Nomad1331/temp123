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

    const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY");
    if (!GROQ_API_KEY) {
      throw new Error("GROQ_API_KEY not configured");
    }

    // Get all existing theories and categories for context
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { data: categories } = await supabase.from("categories").select("id, name, description, category_type");
    const { data: theories } = await supabase.from("theories").select("id, title, summary");

    // Truncate transcript if too long (keep first 3000 chars to avoid token limits)
    const truncatedTranscript = transcript ? transcript.substring(0, 3000) : '';
    const truncatedOcrText = ocrText ? ocrText.substring(0, 1000) : '';
    
    const systemPrompt = `You are an expert conspiracy theory analyst. Analyze the provided content and extract structured information.

Available categories (use the category_type value for category_id):
${categories?.map(c => `- ${c.category_type}: ${c.name}`).join('\n')}

${theories && theories.length > 0 ? `Existing theories (sample for connections):\n${theories.slice(0, 10).map(t => `- ${t.id}: ${t.title}`).join('\n')}` : ''}

IMPORTANT: 
- Ensure ALL text fields are COMPLETE sentences, not truncated
- Use a valid category_type from the list above for category_id
- All claims must be complete, coherent sentences
- Summary must be 2-3 complete sentences
Extract and return ONLY the structured data in the exact format specified by the tool.`;

    // Validate we have some content to analyze
    if (!truncatedTranscript && !truncatedOcrText) {
      return new Response(
        JSON.stringify({ 
          error: "No content found. The video has no detectable speech or text." 
        }), 
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userPrompt = `Analyze this conspiracy theory content:

Instagram URL: ${instagramUrl}
${truncatedTranscript ? `Transcript: ${truncatedTranscript}` : 'No speech detected'}
${truncatedOcrText ? `OCR Text: ${truncatedOcrText}` : 'No text detected'}

Extract:
1. A compelling title (max 100 chars)
2. A concise summary (2-3 sentences)
3. Main claims (3-5 key claims)
4. Entities involved (people, organizations, events, places, dates)
5. Best matching category
6. Connections to existing theories if any match
7. User-friendly notes about the theory`;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.3,
        max_tokens: 2000,
        tools: [
          {
            type: "function",
            function: {
              name: "extract_theory_data",
              description: "Extract structured conspiracy theory data",
              parameters: {
                type: "object",
                properties: {
                  title: { type: "string", description: "Complete title" },
                  summary: { type: "string", description: "2-3 complete sentences" },
                  claims: {
                    type: "array",
                    items: { type: "string" },
                    description: "Array of 3-5 complete claim sentences"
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
      console.error("GROQ API error details:", {
        status: response.status,
        error: errorText,
        transcriptLength: truncatedTranscript.length,
        systemPromptLength: systemPrompt.length,
        userPromptLength: userPrompt.length
      });
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), 
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      if (response.status === 400) {
        console.error("Bad Request - possibly token limit or malformed request");
        return new Response(
          JSON.stringify({ 
            error: "Unable to analyze content. Please try a shorter video or check the content quality.",
            details: errorText 
          }), 
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      return new Response(
        JSON.stringify({ 
          error: `GROQ API error: ${response.status}`,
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
