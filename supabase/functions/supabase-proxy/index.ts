import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method === "GET") {
    try {
      const url = new URL(req.url);
      const callback = url.searchParams.get("callback") || "__dataCallback";

      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
      const supabase = createClient(supabaseUrl, supabaseKey);

      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        const js = `${callback}(null, ${JSON.stringify(error.message)});`;
        return new Response(js, {
          headers: { ...corsHeaders, "Content-Type": "application/javascript" },
        });
      }

      const js = `${callback}(${JSON.stringify(data)}, null);`;
      return new Response(js, {
        headers: { ...corsHeaders, "Content-Type": "application/javascript" },
      });
    } catch (error) {
      const js = `__dataCallback(null, ${JSON.stringify(error.message)});`;
      return new Response(js, {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/javascript" },
      });
    }
  }

  try {
      const request = await req.json();
      if (request?.method !== "SELECT" || request?.table !== "projects") {
        return new Response(JSON.stringify({ error: "Unsupported request" }), {
          status: 405,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        return new Response(JSON.stringify({ error: "Unable to load public projects" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
  } catch (error) {
    console.error("Public projects request failed");
    return new Response(JSON.stringify({ error: "Unable to process request" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
