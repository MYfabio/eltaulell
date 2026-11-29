/**
 * La demostració pública comparteix base de dades amb els centres: només es pot
 * mirar. La vista local (dades temporals en memòria) continua permetent escriure.
 */
export const DEMO_READ_ONLY_MESSAGE = "La demostració és només de lectura: aquí no s'hi desa res.";

export function isReadOnlyDemo(viewer: { mode: "demo" | "account" }) {
  return viewer.mode === "demo" && process.env.ELTAULELL_LOCAL_PREVIEW !== "1";
}

export function demoReadOnlyResponse() {
  return Response.json({ error: DEMO_READ_ONLY_MESSAGE }, { status: 403 });
}
