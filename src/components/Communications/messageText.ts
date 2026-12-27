/** SMS campaigns are plain text; every other channel keeps the rich editor's HTML. These move a message between the two. */

const HTML_TAG = /<\/?(p|div|br|b|strong|i|em|u|ul|ol|li|a|img|span|font|h[1-6])(\s[^>]*)?\/?>/i;

export const htmlToPlainText = (value: string) => {
  if (!HTML_TAG.test(value) && !/&(nbsp|amp|lt|gt|quot|#39);/.test(value)) return value;
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};

export const plainTextToHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r?\n/g, "<br>");

const GSM_BASIC = /^[@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&'()*+,\-./0-9:;<=>?¡A-ZÄÖÑÜ§¿a-zäöñüà^{}\\[~\]|€\f]*$/;
const GSM_TWO_SLOT = /[\^{}\\[~\]|€\f]/g;

/** Characters and segments as the networks count them, for when the server's count isn't available. */
export const countSmsLocally = (text: string) => {
  const isGsm = GSM_BASIC.test(text);
  const characterCount = isGsm ? text.length + (text.match(GSM_TWO_SLOT)?.length ?? 0) : text.length;
  const [single, multi] = isGsm ? [160, 153] : [70, 67];
  return { characterCount, segmentCount: characterCount <= single ? 1 : Math.ceil(characterCount / multi) };
};
