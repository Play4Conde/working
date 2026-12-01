const VALID_USER = "310500";
const VALID_PASS = "Tula98#kP2mX7";
const M3U_SOURCE_URL = "https://raw.githubusercontent.com/Play4Conde/Tula-IPTV.m3u/refs/heads/main/Tula-IPTV.m3u";

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const username = url.searchParams.get("username") || "";
    const password = url.searchParams.get("password") || "";
    const isValid = username === VALID_USER && password === VALID_PASS;

    if (url.pathname.endsWith("/player_api.php")) {
      const payload = isValid
        ? {
            user_info: {
              username,
              password,
              auth: 1,
              status: "Active",
              exp_date: null,
              is_trial: "0",
              active_cons: "0",
              created_at: "1700000000",
              max_connections: "1",
              allowed_output_formats: ["m3u8", "ts"]
            },
            server_info: {
              url: url.hostname,
              port: "443",
              https_port: "443",
              server_protocol: "https",
              rtmp_port: "8880",
              timezone: "America/Mexico_City",
              timestamp_now: Math.floor(Date.now() / 1000)
            }
          }
        : {
            user_info: { auth: 0, status: "Invalid" }
          };

      return new Response(JSON.stringify(payload), {
        status: isValid ? 200 : 401,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    if (!isValid) {
      return new Response("Acceso denegado: usuario o contraseña incorrectos.", {
        status: 401
      });
    }

    const upstream = await fetch(M3U_SOURCE_URL, {
      headers: { "User-Agent": "Mozilla/5.0" }
    });

    if (!upstream.ok) {
      return new Response("Error al obtener la lista de origen.", {
        status: 502
      });
    }

    const m3uText = await upstream.text();
    return new Response(m3uText, {
      status: 200,
      headers: {
        "Content-Type": "audio/x-mpegurl; charset=utf-8",
        "Content-Disposition": 'inline; filename="playlist.m3u"'
      }
    });
  }
};
