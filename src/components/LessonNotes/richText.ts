/** Helpers for the simple HTML that writing boxes store. */

const TAGS: Record<string, string> = {
  H1: "h3",
  H2: "h3",
  H3: "h3",
  H4: "h4",
  H5: "h4",
  H6: "h4",
  B: "strong",
  STRONG: "strong",
  I: "em",
  EM: "em",
  ...Object.fromEntries(
    ["P", "DIV", "BR", "U", "SUB", "SUP", "UL", "OL", "LI", "TABLE", "THEAD", "TBODY", "TR", "TH", "TD", "IMG", "A"].map(tag => [
      tag,
      tag.toLowerCase(),
    ]),
  ),
};

/** Dropped with everything inside them. Any other unknown tag only loses its wrapper. */
const DROPPED = ["SCRIPT", "STYLE", "TEMPLATE", "IFRAME", "OBJECT", "EMBED", "SVG", "MATH", "HEAD", "TITLE", "NOSCRIPT", "TEXTAREA", "SELECT"];

const SAFE_LINK = /^(https?:|mailto:)/i;
const SAFE_IMAGE = /^(https?:|blob:|data:image\/(png|jpe?g|gif|webp);)/i;

const copyAttributes = (from: Element, to: Element) => {
  if (to.tagName === "A") {
    to.setAttribute("href", from.getAttribute("href")?.trim() ?? "");
    to.setAttribute("target", "_blank");
    to.setAttribute("rel", "noopener noreferrer");
  }
  if (to.tagName === "IMG") {
    to.setAttribute("src", from.getAttribute("src")?.trim() ?? "");
    to.setAttribute("alt", from.getAttribute("alt") ?? "");
  }
  if (to.tagName === "TD" || to.tagName === "TH") {
    ["colspan", "rowspan"].forEach(name => {
      const value = from.getAttribute(name);
      if (value && /^\d{1,2}$/.test(value)) to.setAttribute(name, value);
    });
  }
};

const copyChildren = (from: Node, to: Element, page: Document) => {
  from.childNodes.forEach(node => {
    if (node.nodeType === Node.TEXT_NODE) {
      to.append(node.textContent ?? "");
      return;
    }
    if (!(node instanceof Element)) return;
    const tag = node.tagName.toUpperCase();
    const style = node.getAttribute("style") ?? "";
    // Word writes its bullets and numbers as text, marked with this style.
    if (DROPPED.includes(tag) || /mso-list:\s*ignore/i.test(style)) return;

    if (tag === "P" && /mso-list:/i.test(style)) {
      const marker = node.querySelector('[style*="gnore"]')?.textContent?.trim() ?? "";
      const listTag = /^(\d+|[a-z]{1,3})[.)]/i.test(marker) ? "OL" : "UL";
      const last = to.lastElementChild;
      const list = last?.tagName === listTag ? last : to.appendChild(page.createElement(listTag));
      copyChildren(node, list.appendChild(page.createElement("li")), page);
      return;
    }

    const isNormalWeight = /font-weight:\s*(normal|400)/i.test(style);
    const isBoldSpan = tag === "SPAN" && /font-weight:\s*(bold|[6-9]00)/i.test(style);
    const name = isBoldSpan ? "strong" : TAGS[tag];
    const isDeadLink = tag === "A" && !SAFE_LINK.test(node.getAttribute("href")?.trim() ?? "");
    // A box around other blocks adds nothing, and hides them from the spacing between blocks.
    const isWrapper = tag === "DIV" && !!node.querySelector("p, div, h1, h2, h3, h4, h5, h6, ul, ol, table");
    if (!name || isDeadLink || isWrapper || (name === "strong" && isNormalWeight)) {
      copyChildren(node, to, page);
      return;
    }
    if (tag === "IMG" && !SAFE_IMAGE.test(node.getAttribute("src")?.trim() ?? "")) return;

    const copy = to.appendChild(page.createElement(name));
    copyAttributes(node, copy);
    copyChildren(node, copy, page);
  });
};

/**
 * Keeps only the tags a note can hold, so text pasted from Word or saved by someone else can't run code or break the page.
 * Needs a browser: it returns nothing on the server.
 */
export const cleanHtml = (html: string): string => {
  if (typeof DOMParser === "undefined") return "";
  const page = document.implementation.createHTMLDocument("");
  copyChildren(new DOMParser().parseFromString(html, "text/html").body, page.body, page);
  return page.body.innerHTML;
};

const ENTITIES: Record<string, string> = { "&nbsp;": " ", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&amp;": "&" };

/** The words in the HTML, one line for each paragraph, list item or table row. */
export const plainLines = (html = ""): string[] =>
  html
    .replace(/<(br|\/p|\/div|\/li|\/h\d|\/tr)\b[^>]*>/gi, "\n")
    .replace(/<\/t[dh]>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&(nbsp|lt|gt|quot|#39|amp);/g, entity => ENTITIES[entity])
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean);

export const isBlankHtml = (html = "") => !/<img\b/i.test(html) && plainLines(html).length === 0;

export const linesToHtml = (lines: string[]) =>
  lines
    .flatMap(line => line.split("\n"))
    .map(line => `<p>${line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`)
    .join("");
