/**
 * Exports data to a CSV file and triggers a browser download.
 *
 * @param filename - The name of the file to be saved (e.g., "export.csv")
 * @param headers - An array of strings representing the CSV headers
 * @param rows - A 2D array of strings or numbers representing the CSV data rows
 */
export const exportToCSV = (filename: string, headers: string[], rows: (string | number)[][]) => {
  const escapeCSV = (field: string | number) => {
    const stringField = String(field);
    if (stringField.includes(",") || stringField.includes('"') || stringField.includes("\n")) {
      return `"${stringField.replace(/"/g, '""')}"`;
    }
    return stringField;
  };

  const csvContent = [headers.map(escapeCSV).join(","), ...rows.map(row => row.map(escapeCSV).join(","))].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * html2canvas options that make the capture render in light mode regardless of the user's OS theme.
 * Dark mode is driven by a `prefers-color-scheme: dark` media block, so we drop those rules from the
 * cloned document (the live page is untouched) and paint a white backdrop.
 */
const lightModeCaptureOptions = {
  backgroundColor: "#ffffff",
  onclone: (clonedDoc: Document) => {
    clonedDoc.documentElement.classList.remove("dark");
    Array.from(clonedDoc.styleSheets).forEach(sheet => {
      let rules: CSSRuleList;
      try {
        rules = sheet.cssRules;
      } catch {
        return;
      }
      for (let i = rules.length - 1; i >= 0; i--) {
        const rule = rules[i];
        if (rule instanceof CSSMediaRule && /prefers-color-scheme:\s*dark/.test(rule.conditionText || rule.media.mediaText)) {
          sheet.deleteRule(i);
        }
      }
    });
  },
};

const blobToDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

const fetchImageAsDataUrl = async (src: string): Promise<string | null> => {
  const attempts = [src];
  if (/^https:\/\/[^/]+\.digitaloceanspaces\.com\//i.test(src)) attempts.push(`/api/image-proxy?url=${encodeURIComponent(src)}`);
  for (const url of attempts) {
    try {
      const response = await fetch(url, { mode: "cors", cache: "no-store" });
      if (response.ok) return await blobToDataUrl(await response.blob());
    } catch {
      // try the next route
    }
  }
  console.warn("Could not inline image for export:", src);
  return null;
};

/**
 * html2canvas re-loads every image itself and silently drops any the browser will not let it read (no CORS headers,
 * a poisoned cache entry...). So we fetch each remote image first and hand it over as inline data, which cannot fail that way.
 */
const inlineImages = async (element: HTMLElement) => {
  const images = Array.from(element.querySelectorAll("img"));
  const dataUrls = await Promise.all(
    images.map(img => (/^https?:/i.test(img.currentSrc || img.src) ? fetchImageAsDataUrl(img.currentSrc || img.src) : null)),
  );
  return (clonedDoc: Document) => {
    const root = clonedDoc.getElementById(element.id);
    const cloned = root ? Array.from(root.querySelectorAll("img")) : [];
    cloned.forEach((img, i) => {
      const data = dataUrls[i];
      if (!data) return;
      img.removeAttribute("srcset");
      img.removeAttribute("crossorigin");
      img.src = data;
    });
  };
};

/**
 * Exports a DOM element to a PDF file.
 *
 * @param elementId - The ID of the DOM element to capture
 * @param filename - The name of the file to be saved (e.g., "report.pdf")
 */
export const exportToPDF = async (elementId: string, filename: string, ignoreClass = "pdf-ignore") => {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with id ${elementId} not found`);
    return;
  }

  const { default: html2canvas } = await import("html2canvas");
  const { jsPDF } = await import("jspdf");

  const inlineClone = await inlineImages(element);
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    ...lightModeCaptureOptions,
    onclone: (clonedDoc: Document) => {
      lightModeCaptureOptions.onclone(clonedDoc);
      inlineClone(clonedDoc);
    },
    ignoreElements: el => el.classList.contains(ignoreClass),
  });

  // JPEG instead of PNG: a rendered document canvas at scale 2 produces a multi-megabyte PNG
  // (some viewers, especially on mobile, fail to open a resulting PDF that large), while JPEG
  // at high quality is visually lossless for this content and a fraction of the size.
  const imgData = canvas.toDataURL("image/jpeg", 0.92);
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "px",
    format: [canvas.width / 2, canvas.height / 2],
    compress: true,
  });

  pdf.addImage(imgData, "JPEG", 0, 0, canvas.width / 2, canvas.height / 2);
  pdf.save(filename);
};

/**
 * Exports a DOM element to a PNG image and triggers a browser download.
 * The image is sized to the element's full content, so nothing gets cropped or paginated.
 *
 * @param elementId - The ID of the DOM element to capture
 * @param filename - The name of the file to be saved (e.g., "invoice.png")
 */
export const exportToImage = async (elementId: string, filename: string, ignoreClass = "pdf-ignore") => {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with id ${elementId} not found`);
    return;
  }

  const { default: html2canvas } = await import("html2canvas");

  const inlineClone = await inlineImages(element);
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    ...lightModeCaptureOptions,
    onclone: (clonedDoc: Document) => {
      lightModeCaptureOptions.onclone(clonedDoc);
      inlineClone(clonedDoc);
    },
    ignoreElements: el => el.classList.contains(ignoreClass),
  });

  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
