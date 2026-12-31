// TypeScript uses the installed package for the npm: specifier handled by Deno at runtime.
declare module "npm:@supabase/supabase-js@2" {
  export { createClient } from "@supabase/supabase-js"
}
