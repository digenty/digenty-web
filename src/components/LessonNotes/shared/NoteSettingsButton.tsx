"use client";

import { Settings2 } from "lucide-react";
import { useRouter } from "next/navigation";

import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canSetUpLessonNotes } from "@/lib/permissions/lesson-notes";

import { LessonButton } from "./LessonButton";

/** The way to the note format and rules, for the people who may change them. */
export const NoteSettingsButton = () => {
  const router = useRouter();
  return (
    <PermissionCheck permissionUtility={canSetUpLessonNotes}>
      <LessonButton onClick={() => router.push("/staff/settings/lesson-notes")}>
        <Settings2 />
        Note settings
      </LessonButton>
    </PermissionCheck>
  );
};
