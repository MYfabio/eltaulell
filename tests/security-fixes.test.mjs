import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { classifyAiRisk } from "../lib/ai-safety.ts";
import { isReadOnlyDemo } from "../lib/demo-readonly.ts";
import { activatesAtLogin, canShareActivationLink } from "../lib/invitation-policy.ts";

test("l'enllaç d'activació només es mostra per a un compte nou i del mateix centre", () => {
  const nou = { hasPassword: false, otherSchools: 0, isPlatformAdmin: false };
  assert.equal(canShareActivationLink(nou), true);
  assert.equal(canShareActivationLink({ ...nou, hasPassword: true }), false);
  assert.equal(canShareActivationLink({ ...nou, otherSchools: 1 }), false);
  assert.equal(canShareActivationLink({ ...nou, isPlatformAdmin: true }), false);
});

test("un accés pendent només s'activa en entrar si la invitació és vigent i posterior a la contrasenya", () => {
  const now = new Date();
  const hora = 60 * 60 * 1000;
  const passwordSetAt = new Date(now.getTime() - 2 * hora);
  const invitacio = { acceptedAt: null, expiresAt: new Date(now.getTime() + hora), createdAt: new Date(now.getTime() - hora) };
  assert.equal(activatesAtLogin(invitacio, passwordSetAt, now), true);
  assert.equal(activatesAtLogin({ ...invitacio, createdAt: new Date(now.getTime() - 3 * hora) }, passwordSetAt, now), false);
  assert.equal(activatesAtLogin({ ...invitacio, expiresAt: new Date(now.getTime() - 1) }, passwordSetAt, now), false);
  assert.equal(activatesAtLogin({ ...invitacio, acceptedAt: now }, passwordSetAt, now), false);
});

test("el filtre detecta les formes habituals d'una urgència", () => {
  for (const frase of [
    "Penso en el suïcidi", "He pensado en el suicidio", "voy a suicidarme", "vull suicidar-me",
    "faig autolesions", "autolesionarme", "no vull viure", "no quiero vivir", "me quiero morir",
    "vull matar-me", "me quiero matar", "quiero quitarme la vida", "sufro una agresión sexual",
    "mi padre me pega", "em maltracten a casa", "me han violado",
  ]) assert.equal(classifyAiRisk(frase), "URGENT", frase);
});

test("el filtre marca la depressió i no s'activa amb frases de classe", () => {
  for (const frase of ["tinc depressió", "tengo depresión", "estic deprimida", "me acosan en el patio"]) {
    assert.equal(classifyAiRisk(frase), "CONCERN", frase);
  }
  for (const frase of ["on és l'armari?", "me quiero morir de risa", "no entenc l'exercici de mates"]) {
    assert.equal(classifyAiRisk(frase), "NONE", frase);
  }
});

test("la demo és de només lectura fora de la vista local", () => {
  const abans = process.env.ELTAULELL_LOCAL_PREVIEW;
  delete process.env.ELTAULELL_LOCAL_PREVIEW;
  assert.equal(isReadOnlyDemo({ mode: "demo" }), true);
  assert.equal(isReadOnlyDemo({ mode: "account" }), false);
  if (abans !== undefined) process.env.ELTAULELL_LOCAL_PREVIEW = abans;
});

test("totes les rutes amb sessió que escriuen bloquegen la demo", () => {
  const rutes = readdirSync("app/api", { recursive: true })
    .map((nom) => `app/api/${String(nom).replaceAll("\\", "/")}`)
    .filter((nom) => nom.endsWith("route.ts"));
  let comprovades = 0;
  for (const ruta of rutes) {
    const codi = readFileSync(ruta, "utf8");
    if (!codi.includes("getDemoViewer") || !/export async function (POST|PATCH|PUT|DELETE)/.test(codi)) continue;
    // La gestió de sol·licituds de demo exigeix el compte configurat d'administració de centre.
    if (ruta.includes("demo-requests")) continue;
    assert.match(codi, /isReadOnlyDemo\(/, ruta);
    comprovades += 1;
  }
  assert.ok(comprovades >= 20, `només ${comprovades} rutes comprovades`);
});
