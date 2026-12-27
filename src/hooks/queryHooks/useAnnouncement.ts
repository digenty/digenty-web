import { keepPreviousPage } from "@/lib/keepPreviousPage";
import {
  AnnouncementRequest,
  AnnouncementStatus,
  cancelAnnouncementSchedule,
  createAnnouncement,
  deleteAnnouncement,
  getAnnouncement,
  getAnnouncements,
  previewAnnouncementAudience,
  publishAnnouncement,
  scheduleAnnouncement,
  updateAnnouncement,
  withdrawAnnouncement,
} from "@/api/announcement";
import { announcementKeys } from "@/queries/announcement";
import { notificationKeys } from "@/queries/notification";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useGetAnnouncements = ({ status, page, pageSize = 20 }: { status?: AnnouncementStatus; page: number; pageSize?: number }) =>
  useQuery({
    queryKey: announcementKeys.list(status, page),
    queryFn: () => getAnnouncements({ status, page, pageSize }),
    placeholderData: keepPreviousPage(announcementKeys.list(status, page), [3]),
    retry: false,
    // Scheduled ones go out within about a minute of their time; pick that up without a manual refresh.
    refetchInterval: 60 * 1000,
  });

export const useGetAnnouncement = (id?: number) =>
  useQuery({ queryKey: announcementKeys.detail(id), queryFn: () => getAnnouncement(id!), enabled: !!id, retry: false });

export const usePreviewAnnouncementAudience = () =>
  useMutation({ mutationFn: (payload: AnnouncementRequest) => previewAnnouncementAudience(payload) });

// Every lifecycle change can alter the list, the detail and (for the sender) their own notification list.
const useInvalidate = () => {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: announcementKeys.all });
    queryClient.invalidateQueries({ queryKey: notificationKeys.all });
  };
};

export const useCreateAnnouncement = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: createAnnouncement, onSuccess: invalidate });
};

export const useUpdateAnnouncement = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: updateAnnouncement, onSuccess: invalidate });
};

export const usePublishAnnouncement = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: publishAnnouncement, onSuccess: invalidate });
};

export const useScheduleAnnouncement = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: scheduleAnnouncement, onSuccess: invalidate });
};

export const useCancelAnnouncementSchedule = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: cancelAnnouncementSchedule, onSuccess: invalidate });
};

export const useWithdrawAnnouncement = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: withdrawAnnouncement, onSuccess: invalidate });
};

export const useDeleteAnnouncement = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: deleteAnnouncement, onSuccess: invalidate });
};
