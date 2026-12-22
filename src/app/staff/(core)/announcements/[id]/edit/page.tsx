"use client";

import { AnnouncementForm } from "@/components/Announcements/AnnouncementForm";
import { ManageAccessGate } from "@/components/ModulePermissionsWrapper/ManageAccessGate";
import { canManageAnnouncement } from "@/lib/permissions/announcement";
import { useParams } from "next/navigation";

export default function EditAnnouncementPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <ManageAccessGate permissionUtility={canManageAnnouncement} redirectTo="/staff/announcements">
      <AnnouncementForm announcementId={Number(id)} />
    </ManageAccessGate>
  );
}
