"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import React, { useState } from "react";
import { ModulePermission } from "./ModulePermission";
import { ROLE_CARD, RoleFormShell } from "./RoleFormShell";

import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useFormik } from "formik";
import { roleSchema } from "@/schema/role";
import { cn } from "@/lib/utils";
import { useAddRole } from "@/hooks/queryHooks/useRole";
import { toast } from "@/components/Toast";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { getApiErrorReason } from "@/lib/apiError";

export const AddRoleSettings = () => {
  const router = useRouter();
  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "Permissions", url: "/staff/settings/permissions" },
    { label: "Roles & Permissions", url: "/staff/settings/permissions?tab=roles-and-permissions" },
    { label: "Add Role", url: "" },
  ]);

  const [permissionIds, setPermissionIds] = useState<number[]>([]);
  const { mutate, isPending } = useAddRole();

  const formik = useFormik({
    initialValues: {
      name: "",
      description: "",
    },
    validationSchema: roleSchema,
    onSubmit: async values => {
      await mutate(
        { ...values, permissionIds },
        {
          onSuccess: data => {
            toast({
              title: "Successfully created role",
              description: data.message,
              type: "success",
            });
            router.push("/staff/settings/permissions?tab=roles-and-permissions");
          },
          onError: error => {
            toast({
              title: "Could not create role",
              description: getApiErrorReason(error),
              type: "error",
            });
          },
        },
      );
    },
  });

  return (
    <RoleFormShell title="Add role" subtitle="Create a role and choose what everyone with it can do.">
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
          disabled={isPending}
          className="h-10 rounded-xl bg-[#FFB8E8]! px-4 text-sm font-medium text-[#1c1b29]! hover:bg-[#ffa6e2]!"
        >
          {isPending && <Spinner className="size-4" />} Add role
        </Button>
      </div>
    </RoleFormShell>
  );
};
