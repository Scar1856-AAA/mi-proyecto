export default {
  fetch(_request: Request): Response {
    return new Response(
      "<h1>Proyecto activo en Cloudflare Workers</h1><p>Construido con Jujutsu + TypeScript en EndeavourOS.</p>",
      { headers: { "content-type": "text/html; charset=utf-8" } },
    );
  },
};
