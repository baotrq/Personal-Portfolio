// Every downloadable file on the site, by app and platform. Read by the Cloudflare functions:
//   /go/<app>/<platform>   counts the click, then redirects to the file
//   /api/release/<app>     version and file sizes for the app sites
// Site pages link to /go/… only, so moving a file means editing this table, not the pages.
//
// GitHub files are found without GitHub's API: Cloudflare's shared IPs hit its unauthenticated rate limit
// almost at once. github.com/<repo>/releases/latest redirects to the newest tag, and each file's name is
// built from that version, so a new release needs no change here as long as the file names keep their pattern.

export interface GitHubFile {
  /** "owner/name" */
  repo: string;
  /** The asset's file name in a release, from its version ("1.2.0"). */
  name: (version: string) => string;
}

export interface App {
  /** Where version and sizes come from. */
  release: { kind: "github"; repo: string } | { kind: "manifest"; url: string };
  files: Record<string, GitHubFile | { url: string }>;
}

export const apps: Record<string, App> = {
  nhacnheo: {
    // Nhạc Nhẽo's own download site serves the files from R2; its /download/<platform> links always
    // point at the newest build, and the Android app checks it for updates, so it stays where it is.
    release: { kind: "manifest", url: "https://nhacnheo.pages.dev/latest.json" },
    files: {
      android: { url: "https://nhacnheo.pages.dev/download/android" },
      "android-universal": { url: "https://nhacnheo.pages.dev/download/android-universal" },
      "android-vivo": { url: "https://nhacnheo.pages.dev/download/android-vivo" },
      "windows-setup": { url: "https://nhacnheo.pages.dev/download/windows-setup" },
      windows: { url: "https://nhacnheo.pages.dev/download/windows" },
      "mac-arm": { url: "https://nhacnheo.pages.dev/download/mac-arm" },
      "mac-intel": { url: "https://nhacnheo.pages.dev/download/mac-intel" },
      ios: { url: "https://nhacnheo.pages.dev/download/ios" },
    },
  },
  tube: {
    release: { kind: "github", repo: "baotrq/TuBe" },
    files: {
      android: { repo: "baotrq/TuBe", name: () => "TuBe-android.apk" },
      windows: { repo: "baotrq/TuBe", name: (v) => `TuBe-${v}-setup.exe` },
      "windows-zip": { repo: "baotrq/TuBe", name: () => "TuBe-windows-x64.zip" },
    },
  },
  dex: {
    release: { kind: "github", repo: "baotrq/dex-layouts-releases" },
    files: {
      android: { repo: "baotrq/dex-layouts-releases", name: (v) => `DeX-Layouts-${v}.apk` },
    },
  },
};

const UA = { "User-Agent": "portfolio-downloads" };
const cache = () => (caches as unknown as { default: Cache }).default;

/** Cached at the edge for 10 minutes under a made-up key. */
async function cached<T>(key: string, load: () => Promise<T | null>): Promise<T | null> {
  const url = `https://cache.internal/${encodeURIComponent(key)}`;
  const hit = await cache().match(url);
  if (hit) return hit.json();
  const value = await load();
  if (value !== null) {
    await cache().put(url, new Response(JSON.stringify(value), { headers: { "Cache-Control": "max-age=600" } }));
  }
  return value;
}

/** The latest release's tag ("v1.2.0"), read from github.com's own redirect. */
export function latestTag(repo: string): Promise<string | null> {
  return cached(`tag:${repo}`, async () => {
    const res = await fetch(`https://github.com/${repo}/releases/latest`, { redirect: "manual", headers: UA });
    const tag = res.headers.get("Location")?.match(/\/releases\/tag\/([^/?#]+)$/)?.[1];
    return tag ? decodeURIComponent(tag) : null;
  });
}

export const versionOf = (tag: string) => tag.replace(/^v/i, "");

export const fileUrl = (file: GitHubFile, tag: string) =>
  `https://github.com/${file.repo}/releases/download/${encodeURIComponent(tag)}/${encodeURIComponent(file.name(versionOf(tag)))}`;

/** A release file's size in bytes, from a HEAD request; null if the file isn't there. */
export function fileSize(url: string): Promise<number | null> {
  return cached(`size:${url}`, async () => {
    const res = await fetch(url, { method: "HEAD", headers: UA });
    const length = Number(res.headers.get("Content-Length"));
    return res.ok && length > 0 ? length : null;
  });
}
