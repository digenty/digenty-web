import { ClassLevel } from "@/api/types";
import { MobileDrawer } from "@/components/MobileDrawer";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { toast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useCreateClass } from "@/hooks/queryHooks/useClass";
import { useIsMobile } from "@/hooks/useIsMobile";
import { canManageSettings } from "@/lib/permissions/settings";
import { toTitleCase } from "@/lib/utils";
import { getApiErrorMessage } from "@/lib/apiError";

export const AddClassModal = ({
  open,
  setOpen,
  level,
  nextClassNumber,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  level: ClassLevel;
  nextClassNumber: number;
}) => {
  const isMobile = useIsMobile();
  const { mutate: createClass, isPending } = useCreateClass();

  const nextClassName = `${level.classNamePrefix} ${nextClassNumber}`;

  const handleCreate = () => {
    createClass(
      { levelId: level.id, name: nextClassName },
      {
        onSuccess: () => {
          toast({ title: "Class added", description: `"${nextClassName}" has been created successfully`, type: "success" });
          setOpen(false);
        },
        onError: error => {
          toast({
            title: "Failed to add class",
            description: getApiErrorMessage(error, `Could not create "${nextClassName}"`),
            type: "error",
          });
        },
      },
    );
  };

  const content = (
    <div className="flex flex-col gap-4 px-5 py-5">
      <p className="text-text-subtle text-sm">
        The next class <span className="text-text-default font-medium">{toTitleCase(nextClassName)}</span> will be added to the{" "}
        <span className="text-text-default font-medium">{toTitleCase(level.levelName)}</span> level.
      </p>
      <div className="flex items-center justify-between gap-2 pt-1">
        <Button
          variant="outline"
          onClick={() => setOpen(false)}
          className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! h-10 rounded-xl border px-4 text-sm font-medium"
        >
          Cancel
        </Button>
        <PermissionCheck permissionUtility={canManageSettings}>
          <Button
            onClick={handleCreate}
            disabled={isPending}
            className="h-10 rounded-xl border-none bg-[#FFB8E8]! px-4 text-sm font-medium text-[#1c1b29]! hover:bg-[#ffa6e2]! disabled:opacity-50"
          >
            {isPending && <Spinner className="size-3" />}
            Add class
          </Button>
        </PermissionCheck>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <MobileDrawer open={open} setIsOpen={setOpen} title="Add class" showCloseButton>
        {content}
      </MobileDrawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="bg-bg-default border-border-default max-w-sm overflow-hidden rounded-2xl p-0!">
        <DialogHeader className="border-border-default border-b px-5 py-4">
          <DialogTitle className="text-text-default text-lg font-semibold">Add class</DialogTitle>
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>
  );
};
