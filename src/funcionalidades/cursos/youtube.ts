export function urlVideoYoutube(valor: string): string | null {
  try {
    const url = new URL(valor.trim());
    if (url.protocol !== "https:" || url.port || url.username || url.password) return null;
    let id: string | null = null;
    if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname) && url.pathname === "/watch") {
      id = url.searchParams.get("v");
    } else if (url.hostname === "youtu.be") {
      id = url.pathname.slice(1);
    }
    if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
    const tiempo = url.searchParams.get("t") ?? url.searchParams.get("start");
    if (tiempo !== null && !/^\d+s?$/.test(tiempo)) return null;
    const inicio = tiempo ? `?start=${encodeURIComponent(tiempo.replace(/s$/, ""))}` : "";
    return `https://www.youtube-nocookie.com/embed/${id}${inicio}`;
  } catch {
    return null;
  }
}
