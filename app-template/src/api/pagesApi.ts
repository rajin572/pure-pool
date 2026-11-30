import { baseApi } from "@/api/baseApi";
import { ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse, PageContent } from "@/api/types";

/** CMS pages (HTML) managed from your admin panel. */
export const pagesApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getAboutUs: b.query<ApiResponse<PageContent>, void>({ query: () => ENDPOINTS.aboutUs }),
    getPrivacyPolicy: b.query<ApiResponse<PageContent>, void>({ query: () => ENDPOINTS.privacyPolicy }),
    getTerms: b.query<ApiResponse<PageContent>, void>({ query: () => ENDPOINTS.terms }),
  }),
});

export const { useGetAboutUsQuery, useGetPrivacyPolicyQuery, useGetTermsQuery } = pagesApi;
