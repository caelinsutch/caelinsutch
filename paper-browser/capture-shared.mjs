import ipaddr from "ipaddr.js";
export function publicURL(raw) {
  const url = new URL(raw);
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.port ||
    !url.hostname.includes(".") ||
    ipaddr.isValid(url.hostname) ||
    url.hostname.endsWith(".local")
  )
    throw Error("Enter a public website address.");
  return url;
}

export function allowsFrame(finalURL, response) {
  return (
    finalURL === response.url() &&
    !response.headers()["x-frame-options"] &&
    !(response.headers()["content-security-policy"] || "")
      .split(/[;,]/)
      .some(
        (directive) =>
          /^frame-ancestors\b/i.test(directive.trim()) &&
          !/^frame-ancestors\s+\*$/i.test(directive.trim()),
      )
  );
}
// This function runs inside both Playwright and Browser Run pages.
export function readLayout(height) {
  const links = [];
  for (const link of document.links) {
    if (!/^https?:/.test(link.protocol) || link.href.length > 2048) continue;
    for (const rect of link.getClientRects()) {
      const x = rect.x + scrollX,
        y = rect.y + scrollY;
      if (
        x >= 900 ||
        y >= height ||
        x + rect.width <= 0 ||
        y + rect.height <= 0 ||
        rect.width < 2 ||
        rect.height < 2
      )
        continue;
      links.push({
        href: link.href,
        x,
        y,
        w: rect.width,
        h: rect.height,
        label: (
          link.innerText ||
          link.getAttribute("aria-label") ||
          link.href
        ).slice(0, 160),
      });
      if (links.length >= 500) break;
    }
    if (links.length >= 500) break;
  }
  return { height, links };
}
