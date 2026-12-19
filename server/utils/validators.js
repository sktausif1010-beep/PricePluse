import dns from "node:dns/promises";

export const isValidEmail = (email) =>
  typeof email === "string" &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
  email.trim().length <= 254;

export const parseSafeHttpUrl = (value) => {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Invalid product URL");
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only HTTP(S) product URLs are supported");
  }
  if (url.username || url.password) {
    throw new Error("URLs containing credentials are not supported");
  }
  const hostname = url.hostname.toLowerCase();
  if (!["amazon.in", "flipkart.com", "www.amazon.in", "www.flipkart.com"].includes(hostname)) {
    throw new Error("Unsupported shopping website");
  }
  return url;
};

export const assertPublicHostname = async (hostname) => {
  const addresses = await dns.lookup(hostname, { all: true });
  const blocked = addresses.some(({ address }) => {
    const normalized = address.toLowerCase();
    return normalized === "127.0.0.1" ||
      normalized === "::1" ||
      normalized.startsWith("10.") ||
      normalized.startsWith("192.168.") ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(normalized) ||
      normalized.startsWith("169.254.");
  });
  if (blocked) throw new Error("URL resolves to a private network");
};