// /go/<app>/<platform>: count the download, then send the browser to the file.
// Counts go to the Workers Analytics Engine dataset bound as DOWNLOADS (see wrangler.toml);
// `npm run downloads` prints them. Without the binding it still redirects, it just doesn't count.
import { apps, fileUrl, latestTag } from "../../../shared/downloads";

interface Env {
  DOWNLOADS?: { writeDataPoint(p: { blobs?: string[]; doubles?: number[]; indexes?: string[] }): void };
}

export const onRequestGet = async ({ params, request, env }: { params: { app: string; platform: string }; request: Request; env: Env }) => {
  const app = apps[params.app];
  const file = app?.files[params.platform];
  if (!app || !file) return new Response("Unknown download", { status: 404 });

  let target: string;
  if ("url" in file) {
    target = file.url;
  } else {
    const tag = await latestTag(file.repo).catch(() => null);
    target = tag ? fileUrl(file, tag) : `https://github.com/${file.repo}/releases/latest`;
  }

  try {
    const ua = request.headers.get("User-Agent") ?? "";
    const cf = (request as Request & { cf?: { country?: string } }).cf;
    env.DOWNLOADS?.writeDataPoint({
      indexes: [params.app],
      // blob1 app · blob2 platform · blob3 country · blob4 where they came from · blob5 in-app browser
      blobs: [params.app, params.platform, cf?.country ?? "", referrerHost(request), inAppBrowser(ua)],
      doubles: [1],
    });
  } catch {
    /* counting never blocks a download */
  }

  return Response.redirect(target, 302);
};

function referrerHost(request: Request) {
  try {
    return new URL(request.headers.get("Referer") ?? "").host;
  } catch {
    return "";
  }
}

function inAppBrowser(ua: string) {
  if (/musical_ly|BytedanceWebview|TikTok|trill_/i.test(ua)) return "tiktok";
  if (/Instagram/i.test(ua)) return "instagram";
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return "facebook";
  if (/Zalo/i.test(ua)) return "zalo";
  return "";
}
