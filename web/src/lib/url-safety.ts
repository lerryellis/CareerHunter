import dns from 'node:dns/promises';

/**
 * Best-effort SSRF guard for server-side fetches of user-supplied URLs.
 * Blocks obvious private/loopback/link-local/metadata targets. Not a
 * complete defense (doesn't stop DNS-rebinding-after-the-fact redirects),
 * but stops the straightforward "fetch my cloud metadata endpoint" or
 * "fetch localhost:<internal-port>" attacks.
 */
export async function assertPublicHttpUrl(rawUrl: string): Promise<void> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Only http/https URLs are allowed');
  }

  const hostname = url.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname === '0.0.0.0' ||
    hostname === '[::1]' ||
    hostname === '::1'
  ) {
    throw new Error('URL host is not allowed');
  }

  // If the hostname is already a literal IP, check it directly. Otherwise
  // resolve it and check every address it maps to.
  const addresses = isLiteralIp(hostname)
    ? [hostname]
    : (await dns.lookup(hostname, { all: true }).catch(() => [])).map((a) => a.address);

  if (addresses.length === 0) {
    throw new Error('Could not resolve URL host');
  }

  for (const address of addresses) {
    if (isDisallowedIp(address)) {
      throw new Error('URL resolves to a disallowed network');
    }
  }
}

function isLiteralIp(host: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':');
}

function isDisallowedIp(ip: string): boolean {
  if (ip.includes(':')) {
    const lower = ip.toLowerCase();
    // ::1 loopback, fe80::/10 link-local, fc00::/7 unique-local, ::ffff:0:0/96 mapped-v4
    if (lower === '::1') return true;
    if (lower.startsWith('fe80:') || lower.startsWith('fc') || lower.startsWith('fd')) return true;
    if (lower.startsWith('::ffff:')) {
      const v4 = lower.split('::ffff:')[1];
      return v4 ? isDisallowedIp(v4) : false;
    }
    return false;
  }

  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p))) return true; // malformed -> block

  const [a, b] = parts;
  if (a === 127) return true; // loopback
  if (a === 10) return true; // private
  if (a === 172 && b >= 16 && b <= 31) return true; // private
  if (a === 192 && b === 168) return true; // private
  if (a === 169 && b === 254) return true; // link-local (incl. cloud metadata 169.254.169.254)
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a === 0) return true; // "this network"
  return false;
}
