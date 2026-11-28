import { describe, expect, it } from "vitest";
import { buildCsp, securityHeaders } from "./securityHeaders";

describe("security headers", () => {
  const csp = buildCsp(false);

  it("only allows this site's scripts, and no eval in production", () => {
    expect(csp).toContain("script-src 'self' 'unsafe-inline'");
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).not.toMatch(/script-src[^;]*https?:/);
    expect(buildCsp(true)).toContain("'unsafe-eval'"); // the dev server needs it
  });

  it("blocks framing, plugins, base-tag and form hijacking", () => {
    for (const rule of ["frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "default-src 'self'"]) {
      expect(csp).toContain(rule);
    }
  });

  it("sends the full set of headers", () => {
    const keys = securityHeaders(false).map((h) => h.key);
    expect(keys).toEqual([
      "Content-Security-Policy",
      "X-Frame-Options",
      "X-Content-Type-Options",
      "Referrer-Policy",
      "Cross-Origin-Opener-Policy",
      "Permissions-Policy",
    ]);
  });
});
