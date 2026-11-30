-- Tokens d'IA gastats per hora, domini i model, per a l'informe d'activitat d'aulaia.cat.
-- Només xifres: cap text, cap persona.
CREATE TABLE "ia_tokens_hora" (
    "hora" TIMESTAMPTZ(3) NOT NULL,
    "domini" TEXT NOT NULL DEFAULT 'altres',
    "model" TEXT NOT NULL,
    "entrada" BIGINT NOT NULL DEFAULT 0,
    "sortida" BIGINT NOT NULL DEFAULT 0,

    CONSTRAINT "ia_tokens_hora_pkey" PRIMARY KEY ("hora","domini","model")
);
