import { RefreshControl, ScrollView, useWindowDimensions, View } from "react-native";
import RenderHTML from "react-native-render-html";
import { AppText } from "@/components/ui/AppText";
import EmptyState from "@/components/ui/EmptyState";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import tw, { colors } from "@/lib/tailwind";

interface LegalPageProps {
  screenTitle: string;
  title?: string;
  html?: string;
  isLoading?: boolean;
  isFetching?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

const tagsStyles = {
  body: { color: "#727272", fontSize: 14, lineHeight: 22, fontFamily: "Manrope-Regular" },
  p: { marginBottom: 12 },
  h1: { color: colors.ink, fontSize: 20, fontFamily: "Manrope-Bold", marginBottom: 10 },
  h2: { color: colors.ink, fontSize: 18, fontFamily: "Manrope-Bold", marginBottom: 8 },
  h3: { color: colors.ink, fontSize: 16, fontFamily: "Manrope-SemiBold", marginBottom: 6 },
  strong: { color: colors.ink, fontFamily: "Manrope-Bold" },
  a: { color: colors.primary },
  li: { marginBottom: 6 },
};

/** Renders CMS HTML (About / Privacy / Terms) with loading, error + pull-to-refresh states. */
export default function LegalPage({ screenTitle, title, html, isLoading, isFetching, isError, onRetry }: LegalPageProps) {
  const { width } = useWindowDimensions();

  return (
    <View style={tw`flex-1 bg-white`}>
      <ScreenHeader title={screenTitle} />
      {isLoading ? (
        <View style={tw`px-5 pt-5 gap-y-3`}>
          <Skeleton width={180} height={20} />
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} width={i % 3 === 2 ? "70%" : "100%"} height={12} />
          ))}
        </View>
      ) : isError ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="Couldn't load this page"
          message="Check your connection and try again."
          actionText="Try again"
          onAction={onRetry}
        />
      ) : (
        <ScrollView
          contentContainerStyle={tw`px-5 pt-5 pb-10`}
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRetry ? (
              <RefreshControl refreshing={!!isFetching} onRefresh={onRetry} tintColor={colors.primary} colors={[colors.primary]} />
            ) : undefined
          }
        >
          {title ? (
            <AppText weight="bold" cls="text-lg mb-4">
              {title}
            </AppText>
          ) : null}
          {html ? (
            <RenderHTML contentWidth={width - 40} source={{ html }} tagsStyles={tagsStyles} />
          ) : (
            <AppText cls="text-sm text-muted">No content available.</AppText>
          )}
        </ScrollView>
      )}
    </View>
  );
}
