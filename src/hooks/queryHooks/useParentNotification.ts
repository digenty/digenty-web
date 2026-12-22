import {
  getParentNotifications,
  GetParentNotificationsParams,
  markAllParentNotificationsRead,
  markParentNotificationRead,
  ParentNotificationApiError,
  ParentNotificationsResponse,
} from "@/api/parent-notification";
import { parentNotificationKeys } from "@/queries/parent-notification";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { nextNotificationPage } from "./useNotification";

export const useGetParentNotifications = (params?: GetParentNotificationsParams) => {
  return useQuery<ParentNotificationsResponse, ParentNotificationApiError>({
    queryKey: parentNotificationKeys.list(params),
    queryFn: () => getParentNotifications(params),
    retry: false,
  });
};

// Same paging as the staff panel: the next page after the one the server reported, until `total` is loaded.
export const useGetParentNotificationsInfinite = (params?: Omit<GetParentNotificationsParams, "page">) => {
  return useInfiniteQuery<
    ParentNotificationsResponse,
    ParentNotificationApiError,
    { pages: ParentNotificationsResponse[] },
    readonly unknown[],
    number | undefined
  >({
    queryKey: parentNotificationKeys.infinite(params),
    queryFn: ({ pageParam }) => getParentNotifications(pageParam === undefined ? params : { ...params, page: pageParam }),
    initialPageParam: undefined,
    getNextPageParam: nextNotificationPage,
    retry: false,
  });
};

export const useMarkParentNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation<void, ParentNotificationApiError, number>({
    mutationFn: markParentNotificationRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: parentNotificationKeys.all }),
  });
};

export const useMarkAllParentNotificationsRead = () => {
  const queryClient = useQueryClient();
  return useMutation<void, ParentNotificationApiError>({
    mutationFn: markAllParentNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: parentNotificationKeys.all }),
  });
};
