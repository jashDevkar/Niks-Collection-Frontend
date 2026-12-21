import { useState } from "react";
import { useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import { FcGoogle } from "react-icons/fc";

import { login } from "@/store/authSlice.js";
import { useLogin, useResendOtp } from "@/api/auth.js";
import { notify } from "@/lib/toast.js";
import Spinner from "@/components/common/Spinner.jsx";
import PasswordInput from "@/components/common/PasswordInput.jsx";

const isValidEmail = (email) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const loginMutation = useLogin();
  const resendOtp = useResendOtp();
  const loading = loginMutation.isPending || resendOtp.isPending;

  // Email not verified yet: send a fresh code and go to the code page.
  const sendToVerification = (userId) =>
    resendOtp.mutate(
      { userId },
      {
        onSuccess: () => {
          notify.info("Verify your email to continue. We've sent you a new code.");
          navigate(`/verify-user?userId=${userId}`);
        },
        onError: (error) => {
          notify.error(error);
          // The code email failed (502): still go to the code page, which has Resend.
          if (error.status === 502) navigate(`/verify-user?userId=${userId}`);
        },
      }
    );

  const handleLogin = (e) => {
    e.preventDefault();
    if (loading) return;
    if (!email.trim() || !password) return notify.error("Enter your email and password.");
    if (!isValidEmail(email.trim())) return notify.error("Enter a valid email address.");

    loginMutation.mutate(
      { email: email.trim(), password },
      {
        onSuccess: (data) => {
          dispatch(login({ user: data.user, token: data.token }));
          notify.success(`Welcome back, ${data.user.name}!`);
          navigate("/");
        },
        onError: (error) => {
          if (error.status === 300 && error.data.user?.id) return sendToVerification(error.data.user.id);
          notify.error(error);
        },
      }
    );
  };

  // Placeholder until Google sign-in is built.
  const handleGoogleLogin = () => notify.info("Google sign-in is coming soon. Use your email for now.");

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-8">


        <h1 className="text-2xl font-bold text-center text-gray-800 mb-2">
          Niks Collection
        </h1>
        <p className="text-sm text-gray-500 text-center mb-6">
          Welcome back! Please log in to continue.
        </p>


        <form onSubmit={handleLogin} noValidate className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email Address
            </label>
            <input
              autoComplete="email"
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="you@example.com"
              className="mt-1 w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-600 focus:border-pink-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <div className="mt-1">
              <PasswordInput
                autoComplete="current-password"
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-600 focus:border-pink-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-pink-600 hover:bg-pink-700 rounded-full text-white font-medium py-2 mt-2  shadow-sm transition items-center flex justify-center"
          >
            {
              loading ?
                <Spinner size="w-6 h-6" color="white" />

                :
                <p>Login</p>
            }
          </button>
        </form>




        <div className="flex items-center my-6">
          <div className="flex-grow h-px bg-gray-200"></div>
          <span className="px-3 text-sm text-gray-500">or</span>
          <div className="flex-grow h-px bg-gray-200"></div>
        </div>


        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center border border-gray-300 rounded-lg py-2 hover:bg-gray-50 transition"
        >
          <FcGoogle className="text-xl mr-2" />
          <span className="text-gray-700 font-medium">Continue with Google</span>
        </button>


        <p className="text-center text-sm text-gray-500 mt-6">
          Don't have an account?{" "}
          <a onClick={() => {
            navigate('/signup')
          }} className="font-medium text-brand hover:underline">
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
}
