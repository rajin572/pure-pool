import { useState } from "react";
import { FlatList, RefreshControl, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/api/notificationApi";
import type { NotificationQuery } from "@/api/types";
import NotificationCard from "@/components/notification/NotificationCard";
import { AppText } from "@/components/ui/AppText";
import EmptyState from "@/components/ui/EmptyState";
import SegmentedTabs from "@/components/ui/SegmentedTabs";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/hooks/useAuth";
import tw, { colors } from "@/lib/tailwind";

type Filter = NonNullable<NotificationQuery["filter"]>;

/** Notifications with All/Unread filter, infinite scroll, pull-to-refresh and mark-as-read. */
export default function Notifications() {
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, isError, refetch } = useGetNotificationsQuery({ page, filter });
  const [markRead] = useMarkNotificationReadMutation();
  const [markAll] = useMarkAllNotificationsReadMutation();

  const items = data?.data ?? [];
  const hasMore = !!data?.pagination && data.pagination.page < data.pagination.totalPages;

  const changeFilter = (f: Filter) => {
    setFilter(f);
    setPage(1);
  };

  return (
    <View style={[tw`flex-1 bg-white`, { paddingTop: insets.top + 16 }]}>
      <View style={tw`flex-row items-center justify-between px-5 mb-4`}>
        <AppText weight="bold" cls="text-xl">
          Notifications
        </AppText>
        {isAuthenticated && (data?.unreadCount ?? 0) > 0 ? (
          <TouchableOpacity onPress={() => markAll()}>
            <AppText weight="semibold" cls="text-sm text-primary">
              Mark all read
            </AppText>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={tw`px-5 mb-3`}>
        <SegmentedTabs
          active={filter}
          onChange={changeFilter}
          tabs={[
            { key: "all", label: "All" },
            { key: "unread", label: "Unread", count: data?.unreadCount },
          ]}
        />
      </View>

      {!isAuthenticated ? (
        <EmptyState icon="lock-closed-outline" title="Sign in to see notifications" />
      ) : isLoading ? (
        <ListSkeleton />
      ) : isError ? (
        <EmptyState icon="cloud-offline-outline" title="Couldn't load notifications" actionText="Retry" onAction={refetch} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(n) => n.id}
          contentContainerStyle={tw`px-5 pb-8 gap-y-3 flex-grow`}
          renderItem={({ item }) => <NotificationCard item={item} onPress={() => !item.isRead && markRead({ id: item.id })} />}
          ListEmptyComponent={<EmptyState icon="notifications-off-outline" title="You're all caught up" />}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && page === 1}
              onRefresh={() => (page === 1 ? refetch() : setPage(1))}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          onEndReachedThreshold={0.4}
          onEndReached={() => hasMore && !isFetching && setPage((p) => p + 1)}
        />
      )}
    </View>
  );
}
