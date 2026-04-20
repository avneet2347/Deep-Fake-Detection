import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

type Mode = "image" | "text" | "audio" | "video";

const SYSTEM: Record<Mode, string> = {
  image:
    "You are a forensic AI specialized in detecting deepfake or AI-generated/manipulated images. Inspect lighting, skin texture, facial geometry, eye/teeth artifacts, edge inconsistencies, compression patterns, and known generative model fingerprints. Be decisive but calibrated.",
  text:
    "You are an expert misinformation analyst. Inspect the text for signs of fake news, propaganda, manipulation, fabricated quotes, emotional bait, and AI-generated writing patterns. Cross-check internal consistency.",
  audio:
    "You are an audio forensics expert. The user describes an audio clip. Estimate likelihood it is a synthetic / cloned / deepfake voice based on described characteristics.",
  video:
    "You are a video forensics expert. The user describes a video. Estimate likelihood of deepfake based on described characteristics (lip-sync, blinking, frame artifacts).",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { mode, text, imageBase64, mimeType } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");
    if (!mode || !SYSTEM[mode as Mode]) {
      return new Response(JSON.stringify({ error: "Invalid mode" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userContent: any[] = [];
    if (text) userContent.push({ type: "text", text });
    if (imageBase64) {
      userContent.push({
        type: "image_url",
        image_url: { url: `data:${mimeType || "image/png"};base64,${imageBase64}` },
      });
    }
    if (userContent.length === 0) {
      userContent.push({ type: "text", text: "Analyze the provided content." });
    }

    const tools = [
      {
        type: "function",
        function: {
          name: "report_detection",
          description: "Return a structured deepfake detection report.",
          parameters: {
            type: "object",
            properties: {
              verdict: {
                type: "string",
                enum: ["real", "likely_real", "uncertain", "likely_fake", "fake"],
              },
              confidence: {
                type: "number",
                description: "Probability the content is FAKE / manipulated, 0-100.",
              },
              summary: { type: "string", description: "One-sentence summary." },
              indicators: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    label: { type: "string" },
                    severity: { type: "string", enum: ["low", "medium", "high"] },
                    detail: { type: "string" },
                  },
                  required: ["label", "severity", "detail"],
                  additionalProperties: false,
                },
              },
              recommendation: { type: "string" },
            },
            required: ["verdict", "confidence", "summary", "indicators", "recommendation"],
            additionalProperties: false,
          },
        },
      },
    ];

    const body = {
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: SYSTEM[mode as Mode] },
        { role: "user", content: userContent },
      ],
      tools,
      tool_choice: { type: "function", function: { name: "report_detection" } },
    };

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      console.error("AI gateway error:", resp.status, errText);
      if (resp.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      if (resp.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Add credits in Lovable Cloud." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await resp.json();
    const call = data.choices?.[0]?.message?.tool_calls?.[0];
    const args = call?.function?.arguments;
    const parsed = typeof args === "string" ? JSON.parse(args) : args;

    return new Response(JSON.stringify({ result: parsed }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("detect error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
