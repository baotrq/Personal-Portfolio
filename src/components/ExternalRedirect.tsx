import { useLayoutEffect } from "react";

/** Leaves the React app for a static page (the app sites in public/<name>/). */
export default function ExternalRedirect({ to }: { to: string }) {
  useLayoutEffect(() => { window.location.replace(to); }, [to]);
  return null;
}
