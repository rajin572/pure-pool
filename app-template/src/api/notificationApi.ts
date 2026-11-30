import { baseApi } from "@/api/baseApi";
import { ENDPOINTS } from "@/api/endpoints";
import type { NotificationListResponse, NotificationQuery } from "@/api/types";

const GUEST_EMPTY: NotificationListResponse = { data: [], pagination: null, unreadCount: 0 };

export const notificationApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getNotifications: b.query<NotificationListResponse, NotificationQuery | void>({
      query: (arg) => {
        const { page = 1, limit = 15, filter = "all" } = arg ?? {};
        return { url: ENDPOINTS.notifications, params: { page, limit, filter } };
      },
      providesTags: ["Notification"],
      extraOptions: { requiresAuth: true, guestData: GUEST_EMPTY },
      // Infinite scroll: one cache entry per filter, pages are appended
      serializeQueryArgs: ({ endpointName, queryArgs }) => `${endpointName}-${queryArgs?.filter ?? "all"}`,
      merge: (cache, incoming, { arg }) => {
        if (!arg?.page || arg.page === 1) return incoming;
        cache.data.push(...incoming.data);
        cache.pagination = incoming.pagination;
        cache.unreadCount = incoming.unreadCount;
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.page !== previousArg?.page || currentArg?.filter !== previousArg?.filter,
    }),
    markNotificationRead: b.mutation<void, { id: string }>({
      query: ({ id }) => ({ url: ENDPOINTS.markNotificationRead(id), method: "PATCH" }),
      invalidatesTags: ["Notification"],
    }),
    markAllNotificationsRead: b.mutation<void, void>({
      query: () => ({ url: ENDPOINTS.markAllNotificationsRead, method: "PATCH" }),
      invalidatesTags: ["Notification"],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} = notificationApi;
