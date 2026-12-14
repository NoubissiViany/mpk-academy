export const productionAppUrl = "https://mpk-academy.vercel.app";

// Search metadata uses the public domain independently of service callbacks.
export function getCanonicalSiteUrl() {
  return process.env.NODE_ENV === "production"
    ? "https://www.mpkacademy.com"
    : getAppUrl();
}

export function getAppUrl() {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "");
  if (configured) return configured;
  return process.env.NODE_ENV === "production"
    ? productionAppUrl
    : "http://localhost:3000";
}
