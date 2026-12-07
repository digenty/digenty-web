"use client";

import { useState } from "react";
import { File as FileIcon } from "@digenty/icons";
import Image from "next/image";
import { Modal } from "@/components/Modal";
import { MobileDrawer } from "@/components/MobileDrawer";
import { useIsMobile } from "@/hooks/useIsMobile";
import { isImageProof, proofFileName, proofViewUrl } from "@/lib/payment-proof";

const Viewer = ({ url }: { url: string }) => {
  const src = proofViewUrl(url);
  return (
    <div className="flex flex-col gap-3 p-2">
      <div className="bg-bg-input-soft flex max-h-[65vh] min-h-60 items-center justify-center overflow-auto rounded-md">
        {isImageProof(url) ? (
          // eslint-disable-next-line @next/next/no-img-element -- the proxy link is dynamic and private; next/image can't optimise it
          <img src={src} alt="Proof of payment" className="max-h-[65vh] w-auto max-w-full object-contain" />
        ) : (
          <iframe src={src} title="Proof of payment" className="h-[60vh] w-full rounded-md" />
        )}
      </div>
      <a href={src} target="_blank" rel="noopener noreferrer" className="text-text-informative self-end text-sm font-medium underline">
        Open in a new tab
      </a>
    </div>
  );
};

/**
 * Thumbnails for the receipts on a payment. Clicking one opens it in a preview, so admins and parents don't leave the page.
 * `compact` renders a single "View receipt" link style for table rows.
 */
export const ProofGallery = ({ urls, compact = false }: { urls: string[]; compact?: boolean }) => {
  const isMobile = useIsMobile();
  const [openUrl, setOpenUrl] = useState<string | null>(null);

  if (urls.length === 0) return compact ? <span className="text-text-muted text-sm">—</span> : null;

  const close = (open: boolean) => {
    if (!open) setOpenUrl(null);
  };

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={event => {
            event.stopPropagation();
            setOpenUrl(urls[0]);
          }}
          className="text-text-informative text-sm font-medium underline"
        >
          {urls.length > 1 ? `View receipts (${urls.length})` : "View receipt"}
        </button>
      ) : (
        <div className="flex flex-wrap gap-2">
          {urls.map(url => (
            <button
              key={url}
              type="button"
              onClick={() => setOpenUrl(url)}
              className="border-border-default hover:border-border-informative bg-bg-input-soft flex size-16 items-center justify-center overflow-hidden rounded-md border transition-colors"
              aria-label={`View ${proofFileName(url)}`}
            >
              {isImageProof(url) ? (
                <Image src={proofViewUrl(url)} alt="" width={64} height={64} unoptimized className="size-16 object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-0.5">
                  <FileIcon fill="var(--color-icon-default-muted)" className="size-5" />
                  <span className="text-text-muted text-[10px] font-medium">PDF</span>
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {openUrl &&
        (isMobile ? (
          <MobileDrawer open setIsOpen={close} title="Proof of payment">
            <Viewer url={openUrl} />
            {urls.length > 1 && <Switcher urls={urls} current={openUrl} onSelect={setOpenUrl} />}
          </MobileDrawer>
        ) : (
          <Modal open setOpen={close} title="Proof of payment" showFooter={false} className="sm:max-w-2xl">
            <Viewer url={openUrl} />
            {urls.length > 1 && <Switcher urls={urls} current={openUrl} onSelect={setOpenUrl} />}
          </Modal>
        ))}
    </>
  );
};

const Switcher = ({ urls, current, onSelect }: { urls: string[]; current: string; onSelect: (url: string) => void }) => (
  <div className="flex items-center gap-2 px-2 pb-3">
    {urls.map((url, index) => (
      <button
        key={url}
        type="button"
        onClick={() => onSelect(url)}
        className={`rounded-md px-2 py-1 text-xs font-medium ${url === current ? "bg-bg-state-secondary text-text-default" : "text-text-muted"}`}
      >
        File {index + 1}
      </button>
    ))}
  </div>
);
