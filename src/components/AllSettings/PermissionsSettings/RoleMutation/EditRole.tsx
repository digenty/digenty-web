"use client";
import { useFormik } from "formik";
import { roleSchema } from "@/schema/role";
import { useGetRole, useUpdateRole } from "@/hooks/queryHooks/useRole";
import { toast } from "@/components/Toast";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ModulePermission } from "./ModulePermission";
import { ROLE_CARD, RoleFormShell } from "./RoleFormShell";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { getApiErrorReason } from "@/lib/apiError";

export const EditRoleSettings = () => {
  const router = useRouter();
  const params = useParams();
  const roleId = Number(params?.id);

  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "Permissions", url: "/staff/settings/permissions" },
    { label: "Roles & Permissions", url: "/staff/settings/permissions?tab=roles-and-permissions" },
    { label: "Edit Role", url: "" },
  ]);

  const [permissionIds, setPermissionIds] = useState<number[]>([]);
  const { data: roleData, isLoading: loadingRole } = useGetRole(roleId);
  const { mutate: updateRole, isPending: updatingRole } = useUpdateRole();

  const formik = useFormik({
    initialValues: {
      name: "",
      description: "",
    },
    validationSchema: roleSchema,
    enableReinitialize: true,
    onSubmit: async values => {
      await updateRole(
        { ...values, roleId, permissionIds },
        {
          onSuccess: data => {
            toast({
              title: "Successfully updated role",
              description: data.message,
              type: "success",
            });
            router.push("/staff/settings/permissions?tab=roles-and-permissions");
          },
          onError: error => {
            toast({
              title: "Could not update role",
              description: getApiErrorReason(error),
              type: "error",
            });
          },
        },
      );
    },
  });

  useEffect(() => {
    if (roleData?.data) {
      formik.setValues({
        name: roleData.data.roleName || "",
        description: roleData.data.description || "",
      });
      setPermissionIds(roleData.data.permissionIds || []);
    }
  }, [roleData]);

  if (loadingRole) {
    return (
      <div className="flex h-100 items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  }

  return (
    <RoleFormShell title="Edit role" subtitle="Change the name or what everyone with this role can do.">
      <section className={ROLE_CARD}>
        <div>
          <h2 className="text-lg font-semibold md:text-xl">Role details</h2>
          <p className="text-text-muted text-sm">Give the role a clear name so you know who it is for.</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="name" className="text-text-default text-sm font-medium">
            Role name<small className="text-text-destructive text-xs">*</small>
          </Label>
          <Input
            id="name"
            name="name"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.name}
            type="text"
            placeholder="Input Role Name"
            className={cn(
              "bg-bg-default! border-border-default text-text-default h-11 w-full rounded-xl border text-sm font-normal",
              formik.errors.name && formik.touched.name && "border-border-destructive",
            )}
          />
          {formik.touched.name && formik.errors.name && <p className="text-text-destructive text-xs">{formik.errors.name}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="description" className="text-text-default text-sm font-medium">
            Role description
          </Label>
          <Input
            id="description"
            name="description"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.description}
            type="text"
            placeholder="Input Role Description"
            className={cn(
              "bg-bg-default! border-border-default text-text-default h-11 w-full rounded-xl border text-sm font-normal",
              formik.errors.description && formik.touched.description && "border-border-destructive",
            )}
          />
          {formik.touched.description && formik.errors.description && <p className="text-text-destructive text-xs">{formik.errors.description}</p>}
        </div>
      </section>

      <ModulePermission permissionIds={permissionIds} setPermissionIds={setPermissionIds} />

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! h-10 rounded-xl border px-4 text-sm font-medium"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={() => formik.handleSubmit()}
          disabled={updatingRole}
          className="h-10 rounded-xl bg-[#FFB8E8]! px-4 text-sm font-medium text-[#1c1b29]! hover:bg-[#ffa6e2]!"
        >
          {updatingRole && <Spinner className="size-4" />} Update role
        </Button>
      </div>
    </RoleFormShell>
  );
};
