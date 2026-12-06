/* ============================================================================
   config.js — THE ONLY FILE YOU EDIT FOR KEYS
   ----------------------------------------------------------------------------
   Beginner rule: ONLY public (anon) keys go in frontend code.
   NEVER put secret keys (WhatsApp token, SMS secret, Supabase service_role)
   in this file or anywhere in the browser. Secrets live in server-side
   functions (Supabase Edge Functions) — Phase 5.
   ========================================================================== */
window.POS_CONFIG = {

  /* ---- App identity (EasyShop everywhere) ---- */
  APP_NAME: "EasyShop",
  APP_TAGLINE: "Billing for small shops",

  /* ---- Demo mode ---------------------------------------------------------
     DEMO_MODE = true  -> OTP is shown on screen (for testing Phase 1).
     Set to false when a real SMS/WhatsApp OTP provider is connected (Phase 5).
     Demo owner (created on first run): Phone 03001234567 , OTP 1234        */
  DEMO_MODE: true,
  DEMO_OTP: "1234",
  DEMO_OWNER_PHONE: "03001234567",

  /* ---- OTP provider (swappable) ------------------------------------------
     Change OTP_PROVIDER to "twilio", "whatsapp" or "supabase" in Phase 5.
     The actual API call happens SERVER-SIDE; the browser only asks your
     server function to send the OTP. Provider keys stay on the server.     */
  OTP_PROVIDER: "demo",          // "demo" | "twilio" | "whatsapp" | "supabase"
  OTP_LENGTH: 4,
  OTP_EXPIRY_MINUTES: 5,

  /* ---- Supabase (cloud sync — Phase 4) ------------------------------------
     Leave EMPTY for now: app works 100% offline in "Local Mode".
     In Phase 4 you will paste your free Supabase project's URL + ANON key
     here (anon key is public by design; Row Level Security protects data).
     Setup SQL is ready in: supabase/schema.sql                            */
  SUPABASE_URL: "",              // e.g. "https://abcd.supabase.co"
  SUPABASE_ANON_KEY: "",         // e.g. "eyJhbGciOi..."

  /* ---- WhatsApp (Phase 5 — server side only, DO NOT fill secrets here) -- */
  WHATSAPP_API_VERSION: "v21.0",
  WHATSAPP_OWNER_REPORT_TEMPLATE: "owner_daily_report_v1",

  /* ---- App defaults ------------------------------------------------------ */
  CURRENCY_SYMBOL: "Rs.",
  LOW_STOCK_DEFAULT: 5,
  SESSION_HOURS: 12,
};
