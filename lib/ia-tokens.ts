import { db } from "@/lib/db";

/**
 * Suma els tokens d'una crida a la IA a l'hora en curs (taula ia_tokens_hora),
 * per a l'informe d'activitat d'aulaia.cat. Només xifres. No llança mai ni fa
 * esperar; a la vista local no fa res.
 */
export function registrarTokens(model: string, entrada: number, sortida: number, domini: string | null = null): void {
  if (process.env.ELTAULELL_LOCAL_PREVIEW === "1" || !model || (!entrada && !sortida)) return;
  const prisma = db as unknown as { $executeRawUnsafe: (sql: string, ...p: unknown[]) => Promise<unknown> };
  const d = domini && /^[a-z0-9.-]+\.[a-z]{2,}$/.test(domini.toLowerCase()) ? domini.toLowerCase() : "altres";
  void prisma
    .$executeRawUnsafe(
      `INSERT INTO ia_tokens_hora (hora, domini, model, entrada, sortida) VALUES (date_trunc('hour', now()), $1, $2, $3, $4)
       ON CONFLICT (hora, domini, model) DO UPDATE SET entrada = ia_tokens_hora.entrada + EXCLUDED.entrada, sortida = ia_tokens_hora.sortida + EXCLUDED.sortida`,
      d, model.slice(0, 80), Math.max(0, Math.round(entrada)), Math.max(0, Math.round(sortida)),
    )
    .catch(() => undefined);
}
