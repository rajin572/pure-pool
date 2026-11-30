import { baseApi } from "@/api/baseApi";
import { ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse, AuthUser } from "@/api/types";

/**
 * Auth + profile endpoints. Request field names (camelCase) are defined here -
 * rename them to match your Node.js validators / DTOs.
 * login/verify responses are read through parseSession() in src/api/session.ts.
 */
export const authApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    login: b.mutation<ApiResponse<unknown>, { email: string; password: string }>({
      query: (body) => ({ url: ENDPOINTS.login, method: "POST", body }),
      extraOptions: { public: true },
    }),
    /** No confirm-password is sent; the app validates the match client-side. */
    register: b.mutation<ApiResponse<unknown>, { name: string; email: string; phone?: string; password: string }>({
      query: (body) => ({ url: ENDPOINTS.register, method: "POST", body }),
      extraOptions: { public: true },
    }),
    verifyEmailOtp: b.mutation<ApiResponse<unknown>, { email: string; otp: string }>({
      query: (body) => ({ url: ENDPOINTS.verifyEmail, method: "POST", body }),
      extraOptions: { public: true },
    }),
    resendEmailOtp: b.mutation<ApiResponse<unknown>, { email: string }>({
      query: (body) => ({ url: ENDPOINTS.resendEmailOtp, method: "POST", body }),
      extraOptions: { public: true },
    }),

    // --- forgot password: request code -> verify code (returns reset token) -> set new password
    forgotPassword: b.mutation<ApiResponse<unknown>, { email: string }>({
      query: (body) => ({ url: ENDPOINTS.forgotPassword, method: "POST", body }),
      extraOptions: { public: true },
    }),
    verifyResetOtp: b.mutation<ApiResponse<{ resetToken: string }>, { email: string; otp: string }>({
      query: (body) => ({ url: ENDPOINTS.verifyResetOtp, method: "POST", body }),
      extraOptions: { public: true },
    }),
    resetPassword: b.mutation<ApiResponse<unknown>, { email: string; password: string; resetToken: string }>({
      query: ({ resetToken, ...rest }) => ({
        url: ENDPOINTS.resetPassword,
        method: "POST",
        // reset token is sent in the body AND as Bearer (see baseApi) - keep whichever your backend reads
        body: { ...rest, resetToken },
      }),
      extraOptions: { public: true },
    }),

    logout: b.mutation<ApiResponse<unknown>, { refreshToken?: string } | void>({
      query: (body) => ({ url: ENDPOINTS.logout, method: "POST", body: body ?? undefined }),
      extraOptions: { public: true },
    }),

    // --- current user (needs a token; returns {data:null} for guests without hitting the network)
    getProfile: b.query<ApiResponse<AuthUser | null>, void>({
      query: () => ENDPOINTS.profile,
      providesTags: ["Auth"],
      extraOptions: { requiresAuth: true },
    }),
    /** Send FormData when uploading an avatar (multipart), a plain object otherwise. */
    updateProfile: b.mutation<ApiResponse<AuthUser>, FormData | Record<string, unknown>>({
      query: (body) => ({ url: ENDPOINTS.profile, method: "PATCH", body }),
      invalidatesTags: ["Auth"],
    }),
    changePassword: b.mutation<
      ApiResponse<unknown>,
      { currentPassword: string; newPassword: string }
    >({
      query: (body) => ({ url: ENDPOINTS.changePassword, method: "PATCH", body }),
    }),
    deleteAccount: b.mutation<ApiResponse<unknown>, void>({
      query: () => ({ url: ENDPOINTS.profile, method: "DELETE" }),
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useVerifyEmailOtpMutation,
  useResendEmailOtpMutation,
  useForgotPasswordMutation,
  useVerifyResetOtpMutation,
  useResetPasswordMutation,
  useLogoutMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,
  useDeleteAccountMutation,
} = authApi;
