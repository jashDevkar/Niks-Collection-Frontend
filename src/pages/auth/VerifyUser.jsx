import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useDispatch } from "react-redux";
import OtpInput from "react-otp-input";

import { login } from "@/store/authSlice.js";
import { useResendOtp, useTokenAndUserData, useVerifyOtp } from "@/api/auth.js";
import { notify } from "@/lib/toast.js";
import Spinner from "@/components/common/Spinner.jsx";

export default function OtpVerificationPage() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [searchParams] = useSearchParams();
    const userId = searchParams.get("userId");

    const [otp, setOtp] = useState("");
    const [resendCooldown, setResendCooldown] = useState(0);
    const [resendDelay, setResendDelay] = useState(60);

    const verifyOtp = useVerifyOtp();
    const userData = useTokenAndUserData();
    const resendOtp = useResendOtp();
    const loading = verifyOtp.isPending || userData.isPending || resendOtp.isPending;

    useEffect(() => {
        let timer;
        if (resendCooldown > 0) {
            timer = setInterval(() => {
                setResendCooldown((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [resendCooldown]);

    const handleVerifyOtp = () => {
        if (loading) return;
        if (otp.length !== 6) return notify.error("Enter the 6-digit code from your email.");

        verifyOtp.mutate(
            { userId, otp },
            {
                // Verified: load the account and sign in.
                onSuccess: () =>
                    userData.mutate(
                        { userId },
                        {
                            onSuccess: (data) => {
                                dispatch(login({ user: data.user, token: data.token }));
                                notify.success("Email verified. Welcome to Niks Collection!");
                                navigate("/", { replace: true });
                            },
                            onError: notify.error,
                        }
                    ),
                onError: notify.error,
            }
        );
    };

    const handleResendOtp = () => {
        if (loading) return;
        resendOtp.mutate(
            { userId },
            {
                onSuccess: () => {
                    notify.success("We've sent you a new code.");
                    setResendCooldown(resendDelay); // start the countdown
                    setResendDelay((prev) => prev + 60); // wait longer each time
                },
                onError: notify.error,
            }
        );
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">

            <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-8 mt-20">
                <h1 className="text-center font-semibold text-2xl">OTP Verification</h1>
                <p className="text-sm text-gray-700 text-center mb-6">
                    Enter the 6-digit OTP sent to your email
                </p>

                {/* OTP Input */}
                <div className="flex justify-center mb-4">
                    <OtpInput
                        value={otp}
                        onChange={setOtp}
                        numInputs={6}
                        renderSeparator={<span className="w-3"></span>}
                        renderInput={(props) => (
                            <input
                                {...props}
                                className="!w-10 !h-12 md:!w-12 md:!h-14 text-center border-2 border-gray-300 focus:border-pink-600
                 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 
                 text-lg font-bold text-gray-800 shadow-sm"
                            />
                        )}
                    />
                </div>



                {/* Verify Button */}
                <button
                    onClick={handleVerifyOtp}
                    disabled={otp.length !== 6 || loading}
                    className={`w-full rounded-full text-white font-medium py-2 mt-2 shadow-sm transition flex justify-center items-center ${otp.length === 6 && !loading
                        ? "bg-pink-600 hover:bg-pink-700"
                        : "bg-gray-400 cursor-not-allowed"
                        }`}
                >
                    {loading ? <Spinner size="w-6 h-6" color="white" /> : "Verify OTP"}
                </button>

                {/* Resend OTP */}
                <p className="text-center text-sm text-gray-500 mt-6">
                    Didn’t receive the code?{" "}
                    {resendCooldown > 0 ? (
                        <span className="text-gray-400">
                            Resend in {resendCooldown}s
                        </span>
                    ) : (
                        <span
                            onClick={handleResendOtp}
                            className="font-medium text-brand hover:underline cursor-pointer"
                        >
                            Resend OTP
                        </span>
                    )}
                </p>
            </div>
        </div>
    );
}