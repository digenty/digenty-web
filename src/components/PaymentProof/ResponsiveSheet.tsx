"use client";

import { ReactNode } from "react";
import { Modal } from "@/components/Modal";
import { MobileDrawer } from "@/components/MobileDrawer";
import { Button } from "@/components/ui/button";
import { DrawerClose, DrawerFooter } from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/useIsMobile";

/** Modal on desktop, bottom drawer on mobile, with a single primary action. Same pattern the staff approve/reject modals use. */
export const ResponsiveSheet = ({
  open,
  setOpen,
  title,
  actionLabel,
  onAction,
  actionDisabled,
  children,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  title: string;
  actionLabel: string;
  onAction: () => void;
  actionDisabled?: boolean;
  children: ReactNode;
}) => {
  const isMobile = useIsMobile();
  const action = (
    <Button
      onClick={onAction}
      disabled={actionDisabled}
      className="text-text-white-default bg-bg-state-primary hover:bg-bg-state-primary/90! h-7! rounded-md px-2 py-1 text-sm disabled:opacity-50"
    >
      {actionLabel}
    </Button>
  );

  if (!isMobile) {
    return (
      <Modal open={open} setOpen={setOpen} title={title} ActionButton={action}>
        <div className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto p-4">{children}</div>
      </Modal>
    );
  }

  return (
    <MobileDrawer open={open} setIsOpen={setOpen} title={title}>
      <div className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto p-4">{children}</div>
      <DrawerFooter className="border-border-default border-t">
        <div className="flex justify-between">
          <DrawerClose asChild>
            <Button className="bg-bg-state-soft text-text-subtle h-7! rounded-md! px-2 py-1 text-sm font-medium">Cancel</Button>
          </DrawerClose>
          {action}
        </div>
      </DrawerFooter>
    </MobileDrawer>
  );
};
