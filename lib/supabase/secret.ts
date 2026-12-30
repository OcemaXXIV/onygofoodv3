import "server-only";

/** Clé secrète : serveur uniquement. */
export const secretKey = () =>
  (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY)?.trim();
