"use client";

import { ReactNode } from "react";
import { Modal } from "@/components/Modal";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type ConfirmDeleteProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  title: string;
  actionLabel: string;
  isPending: boolean;
  onConfirm: () => void;
  children: ReactNode;
};

/** "Are you sure?" box for deleting one record. Shows on phones too. */
export const ConfirmDelete = ({ open, setOpen, title, actionLabel, isPending, onConfirm, children }: ConfirmDeleteProps) => (
  <Modal
    open={open}
    setOpen={setOpen}
    title={title}
    className="block"
    ActionButton={
      <Button
        onClick={onConfirm}
        disabled={isPending}
        className="bg-bg-state-destructive text-text-white-default hover:bg-bg-state-destructive-hover! h-7 rounded-md px-2 py-1 text-sm font-medium"
      >
        {isPending && <Spinner className="text-text-white-default" />}
        {actionLabel}
      </Button>
    }
  >
    <div className="text-text-subtle px-4 py-5 text-sm">{children}</div>
  </Modal>
);
