import { useGetAboutUsQuery } from "@/api/pagesApi";
import LegalPage from "@/components/ui/LegalPage";

export default function About() {
  const { data, isLoading, isFetching, isError, refetch } = useGetAboutUsQuery();
  return (
    <LegalPage
      screenTitle="About us"
      title={data?.data?.title}
      html={data?.data?.content}
      isLoading={isLoading}
      isFetching={isFetching}
      isError={isError}
      onRetry={refetch}
    />
  );
}
