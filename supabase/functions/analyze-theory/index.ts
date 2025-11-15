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

    const systemPrompt = `You are an expert at extracting EVERY SINGLE FACT as separate claims. DO NOT COMBINE FACTS.

Available categories:
${categories?.map(c => `- ${c.category_type}: ${c.name}`).join('\n')}

${theories && theories.length > 0 ? `Existing theories:\n${theories.slice(0, 10).map(t => `- ${t.id}: ${t.title}`).join('\n')}` : ''}

MANDATORY EXTRACTION RULES - YOU MUST FOLLOW THESE:

1. MINIMUM 12-20 CLAIMS - Extract MORE rather than fewer
2. ONE FACT PER CLAIM - If you find yourself using "and", "which", "that", split it into multiple claims
3. Extract these as SEPARATE claims:
   - Company names and what they are
   - Founding dates and locations  
   - What the company did/does
   - People and their roles
   - Specific dates of events
   - Actions taken
   - Consequences of actions
   - Relationships between entities

REAL EXAMPLE OF CORRECT EXTRACTION:

Input text: "In 2000, Liquid Funding LTE was founded in Bermuda as a shell company. Bear Stearns used it to hide toxic mortgages."

WRONG (only 2 claims):
❌ "Liquid Funding LTE was founded in 2000 in Bermuda as a shell company by Bear Stearns to hide toxic mortgages"
❌ "Bear Stearns used Liquid Funding to hide toxic assets"

CORRECT (7 separate claims):
✅ "Liquid Funding LTE was founded in 2000"
✅ "Liquid Funding LTE was founded in Bermuda"  
✅ "Liquid Funding LTE operated as a shell company"
✅ "A shell company is used to hide assets from public shareholders"
✅ "Bear Stearns created/used Liquid Funding LTE"
✅ "Bear Stearns used Liquid Funding to hide toxic mortgages"
✅ "The mortgages hidden were toxic/subprime mortgages"

YOU MUST EXTRACT AT LEAST 12 CLAIMS. More is always better than fewer.`;

    // Validate we have some content to analyze
    if (!transcript && !ocrText) {
      return new Response(
        JSON.stringify({ 
          error: "No content found. The video has no detectable speech or text." 
        }), 
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userPrompt = `Extract EVERY fact from this content as SEPARATE claims. DO NOT summarize or combine.

Instagram URL: ${instagramUrl}
${transcript ? `Transcript: ${transcript}` : 'No speech detected'}
${ocrText ? `OCR Text: ${ocrText}` : 'No text detected'}

YOUR TASK:
1. Read the content above carefully
2. Extract 12-20+ claims following the rules in your system prompt
3. Each company, person, date, action, consequence = SEPARATE claim
4. DO NOT write combined sentences with "and", "which", "that"

REQUIRED OUTPUT:
- Title: Compelling title (max 100 chars)
- Summary: 2-3 sentences overview
- Claims: 12-20+ SEPARATE, ATOMIC CLAIMS (one fact each, no combining)
- Entities: All people, organizations, events, places, dates
- Category: Best matching category
- Notes: Additional context

CRITICAL: You MUST extract at least 12 claims. If you extract fewer than 12, you failed the task.`;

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
        temperature: 0.5,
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
                    description: "MINIMUM 12-20 separate claims. Each claim is ONE atomic fact. Do not combine facts. Extract: company names separately, founding dates separately, locations separately, what they do separately, people separately, their roles separately, dates separately, actions separately, consequences separately.",
                    minItems: 12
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
