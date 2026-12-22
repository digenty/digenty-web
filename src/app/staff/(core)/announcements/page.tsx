"use client";

import { Announcements } from "@/components/Announcements";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canViewAnnouncement } from "@/lib/permissions/announcement";

export default function AnnouncementsPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canViewAnnouncement}>
      <Announcements />
    </ModulePermissionsWrapper>
  );
}
