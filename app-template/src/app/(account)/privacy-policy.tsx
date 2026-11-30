import { useGetPrivacyPolicyQuery } from "@/api/pagesApi";
import LegalPage from "@/components/ui/LegalPage";

export default function PrivacyPolicy() {
  const { data, isLoading, isFetching, isError, refetch } = useGetPrivacyPolicyQuery();
  return (
    <LegalPage
      screenTitle="Privacy policy"
      title={data?.data?.title}
      html={data?.data?.content}
      isLoading={isLoading}
      isFetching={isFetching}
      isError={isError}
      onRetry={refetch}
    />
  );
}
