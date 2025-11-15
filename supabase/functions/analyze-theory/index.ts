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

    const systemPrompt = `You are an expert conspiracy theory analyst. Your PRIMARY job is to extract EVERY single claim, fact, and assertion from the content.

Available categories:
${categories?.map(c => `- ${c.category_type}: ${c.name}`).join('\n')}

${theories && theories.length > 0 ? `Existing theories:\n${theories.slice(0, 10).map(t => `- ${t.id}: ${t.title}`).join('\n')}` : ''}

CRITICAL CLAIM EXTRACTION RULES:
1. Extract 8-15 claims minimum - MORE is better than less
2. Break down complex statements into multiple separate claims
3. Each claim should be ONE specific assertion with concrete details
4. Include WHO did WHAT, WHEN it happened, and WHY it matters
5. Extract claims about: companies/organizations, key people, dates/timeline, actions taken, consequences, connections between entities
6. Don't summarize - extract the actual specific details mentioned
7. If a sentence contains multiple facts, split them into separate claims

EXAMPLE - Input: "In 2008, Bear Stearns collapsed, triggering the financial crisis, and its chairman Jeffrey Epstein was involved in creating toxic mortgages."
BAD (combined): "Bear Stearns collapsed in 2008 causing the financial crisis with Jeffrey Epstein involved in toxic mortgages"
GOOD (separated):
- "Bear Stearns collapsed in March 2008"
- "Bear Stearns was the first major institution to fall in the financial crisis"
- "Jeffrey Epstein was the chairman of Bear Stearns"
- "Epstein was in charge of creating collateralized mortgage obligations (CMOs)"
- "The CMOs created by Epstein were toxic/subprime mortgages"
- "These toxic mortgages triggered the 2008 financial crisis"`;

    // Validate we have some content to analyze
    if (!transcript && !ocrText) {
      return new Response(
        JSON.stringify({ 
          error: "No content found. The video has no detectable speech or text." 
        }), 
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userPrompt = `Analyze this conspiracy theory content and extract EVERY SINGLE claim with maximum detail:

Instagram URL: ${instagramUrl}
${transcript ? `Transcript: ${transcript}` : 'No speech detected'}
${ocrText ? `OCR Text: ${ocrText}` : 'No text detected'}

EXTRACT WITH EXTREME DETAIL:
1. Title: A compelling title (max 100 chars)
2. Summary: 2-3 sentences covering the entire theory
3. Claims: MINIMUM 8-15 SEPARATE, DETAILED CLAIMS
   - Break down every fact, date, person, organization, action, and consequence into separate claims
   - Extract specific details like company names, dates, who did what, financial details, consequences
   - DO NOT combine multiple facts into one claim
   - Each claim should be one complete sentence with specific details
4. Entities: All people, organizations, events, places, dates mentioned
5. Category: Best matching category
6. Notes: Additional context and details

REMEMBER: Extract MORE claims rather than fewer. Break things down into atomic, detailed facts.`;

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
        max_tokens: 3000,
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
                    description: "Array of 8-15+ detailed, specific claims. Each claim should be ONE specific fact or assertion. Break down complex statements into multiple separate claims. Include specific details like names, dates, companies, actions, and consequences."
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
                        }
                      },
                      required: ["name", "type"],
                      additionalProperties: false
                    }
                  },
                  category_id: { 
                    type: "string", 
                    enum: ["government_coverup", "aliens_ufos", "ancient_civilizations", "corporate_conspiracy", "health_medical", "historical_events", "secret_societies", "technology", "environmental", "financial", "other"]
                  },
                  user_notes: { type: "string" }
                },
                required: ["title", "summary", "claims", "category_id"]
              }
            }
          }
        ]
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("=== GROQ API ERROR ===");
      console.error("Status:", response.status);
      console.error("Full error response:", errorText);
      console.error("Transcript length:", transcript?.length || 0);
      console.error("System prompt length:", systemPrompt.length);
      console.error("User prompt length:", userPrompt.length);
      console.error("=====================");
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), 
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      if (response.status === 400) {
        // Parse the error if it's JSON
        let groqError = errorText;
        try {
          const parsed = JSON.parse(errorText);
          groqError = JSON.stringify(parsed, null, 2);
        } catch (e) {
          // Keep as text if not JSON
        }
        
        return new Response(
          JSON.stringify({ 
            error: "GROQ API returned 400 Bad Request",
            groqErrorDetails: groqError,
            requestInfo: {
              model: "llama-3.3-70b-versatile",
              transcriptLength: transcript?.length || 0,
              hasTranscript: !!transcript,
              hasOcrText: !!ocrText
            }
          }), 
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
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
