export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    // Endpoint de datos reales de actividad geomagnética (NASA DONKI)
    if (url.pathname === "/api/resonancia") {
      try {
        const hoy = new Date();
        const hace30Dias = new Date(hoy.getTime() - 30 * 24 * 60 * 60 * 1000);
        const startDate = hace30Dias.toISOString().split("T")[0];
        const endDate = hoy.toISOString().split("T")[0];

        const nasaUrl = `https://nasa.gov{startDate}&endDate=${endDate}&api_key=DEMO_KEY`;
        const resp = await fetch(nasaUrl, {
          headers: { "User-Agent": "Observatorio-Resonancia-Planetaria/1.0" },
          cf: { cacheTtl: 3600, cacheEverything: true },
        });

        if (!resp.ok) {
          return Response.json(
            { estado: "sin_datos", mensaje: "La API abierta de NASA está ocupada. Intenta nuevamente en unos minutos.", eventos: [] },
            { status: 200 },
          );
        }

        const datos = await resp.json();
        return Response.json({
          estado: "ok",
          fuente: "NASA DONKI (Space Weather Database)",
          rango: `${startDate} a ${endDate}`,
          eventos: Array.isArray(datos) ? datos.slice(-6).reverse() : [],
        });
      } catch {
        return Response.json(
          { estado: "error", mensaje: "No se pudo conectar con la fuente oficial de datos.", eventos: [] },
          { status: 200 },
        );
      }
    }

    // Interfaz web accesible y sensorialmente amigable
    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Monitor de Resonancia y Clima Espacial | Datos Abiertos NASA</title>
  <style>
    :root {
      --bg: #12161f;
      --card: #1a202c;
      --border: #2d3748;
      --text: #e2e8f0;
      --muted: #a0aec0;
      --accent: #63b3ed;
      --safe: #68d391;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background-color: var(--bg);
      color: var(--text);
      line-height: 1.65;
      padding: 2rem 1rem;
    }
    main { max-width: 760px; margin: 0 auto; }
    header { margin-bottom: 2rem; border-bottom: 1px solid var(--border); padding-bottom: 1.25rem; }
    h1 { font-size: 1.65rem; font-weight: 600; color: #f7fafc; margin-bottom: 0.5rem; }
    p.sub { color: var(--muted); font-size: 0.98rem; }
    .badge {
      display: inline-block;
      margin-top: 0.75rem;
      padding: 0.25rem 0.65rem;
      font-size: 0.8rem;
      border-radius: 6px;
      background: #232b38;
      color: var(--safe);
      border: 1px solid var(--border);
    }
    .panel {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
    }
    .panel h2 { font-size: 1.15rem; margin-bottom: 0.75rem; color: var(--accent); }
    .evento {
      border-top: 1px solid var(--border);
      padding: 1rem 0;
    }
    .evento:first-child { border-top: none; padding-top: 0; }
    .kp { font-weight: 600; color: var(--safe); }
    footer { margin-top: 2rem; font-size: 0.85rem; color: var(--muted); text-align: center; }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <main>
    <header>
      <h1>Monitor Abierto de Actividad Geomagnética y Resonancia</h1>
      <p class="sub">Observación científica en tiempo real de tormentas geomagnéticas y variaciones del campo terrestre utilizando telemetría abierta oficial de la NASA.</p>
      <span class="badge">Arquitectura Edge • Cero Servidores • Diseño Sensorialmente Accesible</span>
    </header>

    <section class="panel" aria-live="polite">
      <h2>Registros Recientes (Últimos 30 días — NASA DONKI)</h2>
      <div id="contenido">Cargando telemetría oficial desde la red global...</div>
    </section>

    <section class="panel">
      <h2>Sobre esta Plataforma</h2>
      <p>Proyecto de código abierto diseñado bajo principios de bajo consumo energético, accesibilidad cognitiva y transparencia científica. Ejecutado íntegramente en el borde (Cloudflare Workers + TypeScript) sin rastreadores ni sobrecarga visual.</p>
    </section>

    <footer>
      Fuente de datos: <a href="https://nasa.gov" target="_blank" rel="noopener">NASA Open APIs (DONKI)</a> • Código abierto en <a href="https://github.com" target="_blank" rel="noopener">GitHub</a>
    </footer>
  </main>

  <script>
    async function cargarDatos() {
      const contenedor = document.getElementById("contenido");
      try {
        const res = await fetch("/api/resonancia");
        const data = await res.json();

        if (!data.eventos || data.eventos.length === 0) {
          contenedor.innerHTML = "<p>No se registran tormentas geomagnéticas mayores en los últimos 30 días (campo terrestre en estado estable) o la API pública está en pausa temporal.</p>";
          return;
        }

        contenedor.innerHTML = data.eventos.map(ev => {
          const kpMax = ev.allKpIndex && ev.allKpIndex.length
            ? Math.max(...ev.allKpIndex.map(k => k.kpIndex))
            : "N/D";
          return \`
            <div class="evento">
              <div><strong>ID Evento:</strong> \${ev.gstID || "Registro NASA"}</div>
              <div><strong>Inicio observado (UTC):</strong> \${ev.startTime || "No especificado"}</div>
              <div><strong>Índice Geomagnético Máximo (Kp):</strong> <span class="kp">\${kpMax}</span></div>
            </div>
          \`;
        }).join("");
      } catch {
        contenedor.innerHTML = "<p>Error al procesar los datos en el navegador.</p>";
      }
    }
    cargarDatos();
  </script>
</body>
</html>`;

    return new Response(html, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "x-content-type-options": "nosniff",
      },
    });
  },
};
