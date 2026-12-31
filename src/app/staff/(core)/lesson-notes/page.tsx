"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { LessonNotesWeek } from "@/components/LessonNotes/Admin";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { Spinner } from "@/components/ui/spinner";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { canReviewLessonNotes, canViewLessonNotes } from "@/lib/permissions/lesson-notes";

// Reviewers land on the school-wide week; everyone else goes straight to their own notes.
const LessonNotesHome = () => {
  const router = useRouter();
  const { permissions } = useLoggedInUser();
  const isReviewer = canReviewLessonNotes(permissions);

  useEffect(() => {
    if (!isReviewer) router.replace("/staff/lesson-notes/my-notes");
  }, [isReviewer, router]);

  if (!isReviewer) {
    return (
      <div className="flex h-full items-center justify-center py-20">
        <Spinner className="size-10" />
      </div>
    );
  }

  return <LessonNotesWeek />;
};

export default function LessonNotesPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canViewLessonNotes}>
      <LessonNotesHome />
    </ModulePermissionsWrapper>
  );
}
