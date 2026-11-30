import { useGetTermsQuery } from "@/api/pagesApi";
import LegalPage from "@/components/ui/LegalPage";

export default function Terms() {
  const { data, isLoading, isFetching, isError, refetch } = useGetTermsQuery();
  return (
    <LegalPage
      screenTitle="Terms of service"
      title={data?.data?.title}
      html={data?.data?.content}
      isLoading={isLoading}
      isFetching={isFetching}
      isError={isError}
      onRetry={refetch}
    />
  );
}
