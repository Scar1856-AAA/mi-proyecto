Deno.serve((_req) => {
  return new Response(
    "<h1>Proyecto activo en Deno Deploy</h1><p>Construido con Jujutsu + TypeScript en EndeavourOS.</p>",
    { headers: { "content-type": "text/html; charset=utf-8" } },
  );
});
