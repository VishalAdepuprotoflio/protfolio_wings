// True on local development; false on published/production hosts.
export function isPreviewHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return h === "localhost" || h === "127.0.0.1";
}
