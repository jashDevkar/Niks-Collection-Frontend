import { useState } from "react";
import { useNavigate } from "react-router";

import { useSignup } from "@/api/auth.js";
import { notify } from "@/lib/toast.js";
import Spinner from "@/components/common/Spinner.jsx";

export default function SignupPage() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const signup = useSignup();
    const loading = signup.isPending;

    // Inside component
    const isFormValid =
        name &&
        isValidEmail(email) &&
        isStrongPassword(password) &&
        password === confirmPassword &&
        acceptedTerms;





    function isValidEmail(email) {
        const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return regex.test(email);
    }

    function isStrongPassword(password) {
        // Minimum 8 chars, 1 uppercase, 1 number, 1 special char
        const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        return regex.test(password);
    }

    const handleSignup = (e) => {
        e?.preventDefault();
        if (loading) return;
        if (!name || !email || !password || !confirmPassword) {
            notify.error("All fields are required");
            return;
        }

        if (!isValidEmail(email)) {
            notify.error("Invalid email address");
            return;
        }

        if (!isStrongPassword(password)) {
            notify.error(
                "Password must be at least 8 chars long, include 1 uppercase, 1 number & 1 special character");
            return;
        }

        if (password !== confirmPassword) {
            notify.error("Passwords do not match");
            return;
        }

        if (!acceptedTerms) {
            notify.error("You must accept the Terms & Privacy Policy");
            return;
        }

        signup.mutate(
            { name: name.trim(), email: email.trim(), password },
            {
                onSuccess: (data) => {
                    notify.success("We've sent a 6-digit code to your email.");
                    navigate(`/verify-user?userId=${data.userId}`);
                },
                onError: notify.error,
            }
        );
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">

            <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-8 mt-20">
                {/* Brand */}
                <h1 className="text-center font-semibold text-2xl">Signup</h1>
                <p className="text-sm text-gray-700 text-center mb-6">
                    Welcome to niks family 🎉
                </p>

                {/* Signup Form */}
                <form onSubmit={handleSignup} noValidate className="space-y-4">
                    {/* Full Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Full Name
                        </label>
                        <input
                            type="text"
                            placeholder="John Doe"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1 w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-600 focus:border-pink-600"
                        />
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Email Address
                        </label>
                        <input
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1 w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-600 focus:border-pink-600"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Password
                        </label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="mt-1 w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-600 focus:border-pink-600"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Min 8 chars, 1 uppercase, 1 number, 1 special character
                        </p>
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Confirm Password
                        </label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className={`mt-1 w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 ${confirmPassword && password !== confirmPassword
                                ? "border-red-500 focus:ring-red-500"
                                : "focus:ring-pink-600 focus:border-pink-600"
                                }`}
                        />
                        {confirmPassword && password !== confirmPassword && (
                            <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                        )}
                    </div>

                    {/* Terms */}
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            checked={acceptedTerms}
                            onChange={(e) => setAcceptedTerms(e.target.checked)}
                            className="h-4 w-4 text-pink-600 border-gray-300 rounded"
                        />
                        <label className="ml-2 text-sm text-gray-600">
                            I agree to the{" "}
                            <a href="/terms" className="text-pink-600 hover:underline">
                                Terms of Service
                            </a>{" "}
                            &{" "}
                            <a href="/privacy" className="text-pink-600 hover:underline">
                                Privacy Policy
                            </a>
                        </label>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={!isFormValid || loading}
                        className={`w-full rounded-full text-white font-medium py-2 mt-2 shadow-sm transition flex justify-center items-center 
                        ${isFormValid && !loading ? "bg-pink-600 hover:bg-pink-700" : "bg-gray-400 cursor-not-allowed"}
                        `}
                    >
                        {loading ? <Spinner size="w-6 h-6" color="white" /> : "Sign Up"}
                    </button>

                </form>

                {/* Login Link */}
                <p className="text-center text-sm text-gray-500 mt-6">
                    Already have an account?{" "}
                    <a
                        onClick={() => {
                            navigate(-1);
                        }}
                        className="text-blue-600 hover:underline cursor-pointer"
                    >
                        Log in
                    </a>
                </p>
            </div>
        </div>
    );
}
