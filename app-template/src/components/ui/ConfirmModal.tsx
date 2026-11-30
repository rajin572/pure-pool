import { Ionicons } from "@expo/vector-icons";
import { Modal, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import tw, { colors } from "@/lib/tailwind";

interface ConfirmModalProps {
  visible: boolean;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
  /** red styling for delete / logout / irreversible actions */
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  visible,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  loading = false,
  destructive = true,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View style={tw`flex-1 bg-black/45 items-center justify-center px-6`}>
        <View style={tw`bg-white w-full rounded-3xl p-6`}>
          <View
            style={tw`self-center w-14 h-14 rounded-full items-center justify-center mb-4 ${
              destructive ? "bg-red-50" : "bg-primary-soft"
            }`}
          >
            <Ionicons
              name={destructive ? "trash-outline" : "help-circle-outline"}
              size={26}
              color={destructive ? colors.danger : colors.primary}
            />
          </View>
          <AppText weight="bold" cls="text-lg text-center mb-2">
            {title}
          </AppText>
          <AppText cls="text-sm text-muted text-center leading-5 mb-6">{message}</AppText>
          <View style={tw`flex-row gap-3`}>
            <View style={tw`flex-1`}>
              <Button text={cancelText} variant="outline" onPress={onCancel} disabled={loading} />
            </View>
            <View style={tw`flex-1`}>
              <Button
                text={confirmText}
                variant={destructive ? "danger" : "primary"}
                onPress={onConfirm}
                isLoading={loading}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
