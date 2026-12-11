// /api/release/<app>: { version, files: { <platform>: { size, version, name } } } for the app sites.
import { apps, fileSize, fileUrl, latestTag, versionOf } from "../../../shared/downloads";

type Files = Record<string, { size: number; version: string; name: string }>;

export const onRequestGet = async ({ params }: { params: { app: string } }) => {
  const app = apps[params.app];
  if (!app) return json({ error: "Unknown app" }, 404);

  if (app.release.kind === "manifest") {
    const res = await fetch(app.release.url, { cf: { cacheTtl: 600 } } as RequestInit);
    if (!res.ok) return json({ error: "Unavailable" }, 502);
    const manifest: { files: Files } = await res.json();
    const versions = Object.values(manifest.files).map((f) => f.version).sort();
    return json({ version: versions.at(-1) ?? "", files: manifest.files });
  }

  const tag = await latestTag(app.release.repo);
  if (!tag) return json({ error: "Unavailable" }, 502);
  const version = versionOf(tag);
  const files: Files = {};
  await Promise.all(
    Object.entries(app.files).map(async ([platform, file]) => {
      if ("url" in file) return;
      const size = await fileSize(fileUrl(file, tag));
      if (size) files[platform] = { size, version, name: file.name(version) };
    })
  );
  return json({ version, files });
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=300" },
  });
