import { router } from "expo-router";
import { View } from "react-native";
import EmptyState from "@/components/ui/EmptyState";
import tw from "@/lib/tailwind";

export default function NotFound() {
  return (
    <View style={tw`flex-1 bg-white`}>
      <EmptyState
        icon="alert-circle-outline"
        title="Page not found"
        message="The page you are looking for doesn't exist or has moved."
        actionText="Go home"
        onAction={() => router.replace("/")}
      />
    </View>
  );
}
