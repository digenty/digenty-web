"use client";

import { ChangeEvent, DragEvent, useState } from "react";
import { DownloadT, File as FileIcon } from "@digenty/icons";
import { X } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/Toast";
import { ACCEPTED_PROOF_TYPES, MAX_PROOF_FILES, UploadedProof, isImageProof, proofViewUrl, uploadPaymentProof } from "@/lib/payment-proof";

/**
 * Receipt picker for the parent portal: drop or browse, up to {MAX_PROOF_FILES} files, each uploaded as soon as it is chosen.
 * The parent only holds the list of uploaded files; the form that owns this decides when it is "ready" (`proofs.length > 0`).
 */
export const ProofUploader = ({
  proofs,
  onChange,
  disabled = false,
}: {
  proofs: UploadedProof[];
  onChange: (proofs: UploadedProof[]) => void;
  disabled?: boolean;
}) => {
  const [uploading, setUploading] = useState(0);
  const [dragging, setDragging] = useState(false);
  const remaining = MAX_PROOF_FILES - proofs.length;
  const canAdd = !disabled && remaining > 0;

  const addFiles = async (picked: File[]) => {
    if (picked.length === 0) return;
    if (picked.length > remaining) toast({ title: `You can attach up to ${MAX_PROOF_FILES} files`, type: "error" });

    const files = picked.slice(0, remaining);
    setUploading(files.length);
    const added: UploadedProof[] = [];
    for (const file of files) {
      try {
        added.push(await uploadPaymentProof(file));
      } catch (error) {
        toast({ title: "Upload failed", description: error instanceof Error ? error.message : undefined, type: "error" });
      } finally {
        setUploading(count => count - 1);
      }
    }
    if (added.length > 0) onChange([...proofs, ...added]);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    void addFiles(files);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (canAdd) void addFiles(Array.from(event.dataTransfer.files));
  };

  return (
    <div className="flex flex-col gap-3">
      {canAdd && (
        <label
          onDragOver={event => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex cursor-pointer items-center justify-center rounded-sm border border-dashed px-6 py-8 transition-colors ${
            dragging ? "border-border-informative bg-bg-input-soft" : "border-border-default"
          }`}
        >
          <input type="file" multiple accept={ACCEPTED_PROOF_TYPES} className="hidden" onChange={handleChange} />
          <div className="flex flex-col items-center gap-2 text-center">
            {uploading > 0 ? <Spinner className="size-6" /> : <DownloadT />}
            <div className="text-text-default text-sm font-medium">
              Drop your receipt here, or <span className="text-text-informative">click to browse</span>
            </div>
            <div className="text-text-muted text-xs">PDF, JPG or PNG. 5MB max each. Up to {MAX_PROOF_FILES} files.</div>
          </div>
        </label>
      )}

      {proofs.length > 0 && (
        <div className="flex flex-col gap-2">
          {proofs.map((proof, index) => (
            <div key={proof.url} className="border-border-default flex items-center gap-3 rounded-md border p-2">
              <div className="bg-bg-input-soft flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md">
                {isImageProof(proof.url) ? (
                  <Image src={proofViewUrl(proof.url)} alt={proof.name} width={40} height={40} unoptimized className="size-10 object-cover" />
                ) : (
                  <FileIcon fill="var(--color-icon-default-muted)" className="size-5" />
                )}
              </div>
              <span className="text-text-default min-w-0 flex-1 truncate text-sm font-medium">{proof.name}</span>
              <Button
                type="button"
                disabled={disabled}
                onClick={() => onChange(proofs.filter((_, i) => i !== index))}
                className="hover:bg-bg-state-ghost-hover text-text-muted size-8 rounded-md p-0!"
                aria-label={`Remove ${proof.name}`}
              >
                <X className="size-4" />
              </Button>
            </div>
          ))}
          {uploading > 0 && (
            <div className="text-text-muted flex items-center gap-2 text-xs">
              <Spinner className="size-3" /> Uploading {uploading} {uploading === 1 ? "file" : "files"}…
            </div>
          )}
        </div>
      )}
    </div>
  );
};
