"use client";

import { AnnouncementForm } from "@/components/Announcements/AnnouncementForm";
import { ManageAccessGate } from "@/components/ModulePermissionsWrapper/ManageAccessGate";
import { canManageAnnouncement } from "@/lib/permissions/announcement";

export default function NewAnnouncementPage() {
  return (
    <ManageAccessGate permissionUtility={canManageAnnouncement} redirectTo="/staff/announcements">
      <AnnouncementForm />
    </ManageAccessGate>
  );
}
