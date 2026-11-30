import { router } from "expo-router";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useUpdateProfileMutation } from "@/api/authApi";
import Button from "@/components/ui/Button";
import { FormImagePicker } from "@/components/ui/FormImagePicker";
import { FormSelect } from "@/components/ui/FormSelect";
import { FormTextInput } from "@/components/ui/FormTextInput";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage } from "@/lib/errors";
import { compressImage, toFormFile } from "@/lib/image";
import tw from "@/lib/tailwind";
import { errorMsg, successMsg } from "@/lib/toast";
import { rules } from "@/lib/validation";

interface ProfileForm {
  name: string;
  phone: string;
  gender: string;
  avatar: string; // local uri only when changed
}

export default function EditProfile() {
  const { user } = useAuth();
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();
  const { control, handleSubmit, reset } = useForm<ProfileForm>({
    defaultValues: { name: "", phone: "", gender: "", avatar: "" },
  });

  useEffect(() => {
    if (user) reset({ name: user.name ?? "", phone: user.phone ?? "", gender: String(user.gender ?? ""), avatar: user.avatar ?? "" });
  }, [user, reset]);

  const onSubmit = async (v: ProfileForm) => {
    try {
      const fd = new FormData();
      fd.append("name", v.name.trim());
      fd.append("phone", v.phone.trim());
      if (v.gender) fd.append("gender", v.gender);
      // only upload when the user picked a NEW local image (remote urls start with http)
      if (v.avatar && !v.avatar.startsWith("http")) fd.append("avatar", toFormFile(await compressImage(v.avatar), "avatar"));
      const res = await updateProfile(fd).unwrap();
      successMsg(res.message ?? "Profile updated");
      router.back();
    } catch (e) {
      errorMsg(getErrorMessage(e, "Could not update your profile"));
    }
  };

  return (
    <KeyboardAvoidingView style={tw`flex-1 bg-white`} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScreenHeader title="Personal information" />
      <ScrollView contentContainerStyle={tw`px-5 pt-6 pb-10 gap-y-4`} keyboardShouldPersistTaps="handled">
        <FormImagePicker control={control} name="avatar" shape="circle" />
        <FormTextInput control={control} name="name" label="Full name" icon="person-outline" rules={{ required: "Name is required" }} autoCapitalize="words" />
        <FormTextInput control={control} name="phone" label="Phone" icon="call-outline" rules={rules.phone} keyboardType="phone-pad" />
        <FormSelect
          control={control}
          name="gender"
          label="Gender"
          placeholder="Select gender"
          options={[
            { label: "Male", value: "male" },
            { label: "Female", value: "female" },
            { label: "Other", value: "other" },
          ]}
        />
        <View style={tw`mt-4`}>
          <Button text="Save changes" onPress={handleSubmit(onSubmit)} isLoading={isLoading} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
