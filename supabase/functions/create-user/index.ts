/// <reference types="https://deno.land/x/supabase@1.7.4/types.d.ts" />

import { serve } from "https://deno.land/std@0.208.0/http/server.ts";

serve(async (req: Request) => {
  // --- 1) HANDLE CORS PRE-FLIGHT ---
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  try {
    const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const url = Deno.env.get("SUPABASE_URL");

    if (!secret || !url) {
      return new Response("Missing env vars", { status: 500 });
    }

    const { email, full_name, department, position, role } = await req.json();

    if (!email || !full_name) {
      return new Response("Missing fields", { status: 400 });
    }

    const password = "Admin@123";

    // --- 2) CREATE USER AUTH ---
    const res = await fetch(`${url}/auth/v1/admin/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: secret,
        Authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
      }),
    });

    const user = await res.json();

    if (!res.ok) {
      return new Response(JSON.stringify(user), {
        status: 400,
        headers: {
          "Access-Control-Allow-Origin": "*",
        },
      });
    }

    // --- 3) INSERT PROFILE ---
    await fetch(`${url}/rest/v1/profiles`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: secret,
        Authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify({
        id: user.id,
        email,
        full_name,
        department,
        position,
        role: role || "user",
      }),
    });

    // --- 4) SUCCESS RESPONSE + CORS ---
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json",
      },
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  }
});
