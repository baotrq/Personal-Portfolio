import { defineConfig, createServer, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";

// Where the site is served. Set SITE_URL once you have a domain (e.g. SITE_URL=https://bao.dev npm run build);
// it fills every absolute link that link previews need (og:url, og:image), here and in public/*/index.html.
const SITE = (process.env.SITE_URL ?? "https://baotrq.pages.dev").replace(/\/$/, "");
const BASE = "/";

/**
 * After the build:
 *  - writes dist/projects/<slug>/index.html for each case-study project (apps have their own site), as a
 *    copy of index.html with that project's title, description and preview image, so a shared link
 *    previews that project instead of the home page;
 *  - replaces __SITE__ with SITE_URL in every HTML file, the app sites included.
 */
function projectPages(): Plugin {
  return {
    name: "project-pages",
    apply: "build",
    async closeBundle() {
      const dist = path.resolve(__dirname, "dist");
      const html = fs.readFileSync(path.join(dist, "index.html"), "utf8");

      // Load projects.ts through Vite so import.meta.env.BASE_URL and the @/ alias resolve.
      const server = await createServer({ configFile: false, base: BASE, server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
      try {
        const { projects } = await server.ssrLoadModule("/src/data/projects.ts");
        for (const p of projects) {
          if (p.site) continue;
          const image = p.cover ? (p.cover.kind === "video" ? p.cover.poster : p.cover.src) : undefined;
          const title = `${p.title} — ${p.tagline}`;
          const desc = p.description;
          const page = withMeta(html, { title: `${p.title} — Bảo Trương`, ogTitle: title, desc, url: `${SITE}${BASE}projects/${p.slug}`, image: image && SITE + image });
          write(path.join(dist, "projects", p.slug, "index.html"), page);
        }
        write(path.join(dist, "projects", "index.html"), withMeta(html, {
          title: "All projects — Bảo Trương",
          ogTitle: "Every project — Bảo Trương",
          desc: "Hardware, apps and websites by Bảo Trương. Get Nhạc Nhẽo, Tu Bé and DeX Layouts.",
          url: `${SITE}${BASE}projects`,
        }));
      } finally {
        await server.close();
      }
      for (const file of htmlFiles(dist)) {
        const html = fs.readFileSync(file, "utf8");
        if (html.includes("__SITE__")) fs.writeFileSync(file, html.replaceAll("__SITE__", SITE));
      }
    },
  };
}

function htmlFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? htmlFiles(full) : e.name.endsWith(".html") ? [full] : [];
  });
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function withMeta(html: string, m: { title: string; ogTitle: string; desc: string; url: string; image?: string }) {
  let out = html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(m.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(m.desc)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(m.ogTitle)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(m.desc)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${esc(m.url)}`);
  if (m.image) out = out.replace(/(<meta property="og:image" content=")[^"]*/, `$1${esc(m.image)}`);
  return out;
}

function write(file: string, content: string) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

export default defineConfig({
  base: BASE,
  plugins: [react(), projectPages()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
