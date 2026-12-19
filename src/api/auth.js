// Customer accounts: signup, login, email codes, session check.
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "./client.js";

const post = (path, body) => apiRequest(path, { method: "POST", body });

export const authApi = {
  // 200 { message, token, user }. A 300 error means the email isn't verified yet; error.data.user has the id.
  login: ({ email, password }) => post("/login", { email, password }),
  signup: ({ name, email, password }) => post("/signup", { name, email, password }),
  verifyOtp: ({ userId, otp }) => post("/verify-otp", { userId, otp }),
  resendOtp: ({ userId }) => post("/resend-otp", { userId }),
  getTokenAndUserData: ({ userId }) => post("/getTokenAndUserData", { userId }),
  verifySession: (token) => apiRequest("/verify-user", { headers: { token } }),
};

export const useLogin = () => useMutation({ mutationFn: authApi.login });
export const useSignup = () => useMutation({ mutationFn: authApi.signup });
export const useVerifyOtp = () => useMutation({ mutationFn: authApi.verifyOtp });
export const useResendOtp = () => useMutation({ mutationFn: authApi.resendOtp });
export const useTokenAndUserData = () => useMutation({ mutationFn: authApi.getTokenAndUserData });

// Checks a stored customer token once per page load.
export const useSessionCheck = (token) =>
  useQuery({
    queryKey: ["session", token],
    queryFn: () => authApi.verifySession(token),
    enabled: Boolean(token),
    retry: false,
    staleTime: Infinity,
  });
