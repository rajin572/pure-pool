import { router } from "expo-router";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { View } from "react-native";
import { useUpdateProfileMutation } from "@/api/authApi";
import AuthShell from "@/components/ui/AuthShell";
import Button from "@/components/ui/Button";
import { FormImagePicker } from "@/components/ui/FormImagePicker";
import { FormTextInput } from "@/components/ui/FormTextInput";
import { getHomeRoute } from "@/config/roles";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage } from "@/lib/errors";
import { compressImage, toFormFile } from "@/lib/image";
import tw from "@/lib/tailwind";
import { errorMsg, successMsg } from "@/lib/toast";
import { rules } from "@/lib/validation";

interface SetupForm {
  name: string;
  phone: string;
  avatar: string;
}

/**
 * Shown once after login when isProfileComplete(user) is false (src/config/app.ts).
 * Extend the form with whatever your role needs (address, business name, vehicle, documents...).
 */
export default function ProfileSetup() {
  const { user, signOut } = useAuth();
  const { control, handleSubmit, reset } = useForm<SetupForm>({ defaultValues: { name: "", phone: "", avatar: "" } });
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();

  useEffect(() => {
    if (user) reset({ name: user.name ?? "", phone: user.phone ?? "", avatar: "" });
  }, [user, reset]);

  const onSubmit = async (values: SetupForm) => {
    try {
      const fd = new FormData();
      fd.append("name", values.name.trim());
      fd.append("phone", values.phone.trim());
      if (values.avatar) fd.append("avatar", toFormFile(await compressImage(values.avatar), "avatar"));
      await updateProfile(fd).unwrap();
      successMsg("Profile saved");
      router.replace(getHomeRoute(user?.role) ?? "/(tabs)");
    } catch (e) {
      errorMsg(getErrorMessage(e, "Could not save your profile"));
    }
  };

  return (
    <AuthShell title="Complete your profile" subtitle="A few details so we can set up your account." showBack={false}>
      <View style={tw`gap-y-4`}>
        <FormImagePicker control={control} name="avatar" shape="circle" label="Profile photo (optional)" />
        <FormTextInput control={control} name="name" label="Full name" icon="person-outline" rules={{ required: "Name is required" }} autoCapitalize="words" />
        <FormTextInput control={control} name="phone" label="Phone" icon="call-outline" rules={rules.phone} keyboardType="phone-pad" />
      </View>
      <Button text="Continue" onPress={handleSubmit(onSubmit)} isLoading={isLoading} cls="mt-8" />
      <Button text="Sign out" variant="ghost" onPress={signOut} />
    </AuthShell>
  );
}
