import { useState } from "react";
import { useNavigate } from "react-router";

import { useSignup } from "@/api/auth.js";
import { notify } from "@/lib/toast.js";
import Spinner from "@/components/common/Spinner.jsx";
import PasswordInput from "@/components/common/PasswordInput.jsx";
import PasswordChecklist, { RuleLine } from "@/components/auth/PasswordChecklist.jsx";
import { isStrongPassword } from "@/lib/passwordRules.js";

export default function SignupPage() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const signup = useSignup();
    const loading = signup.isPending;

    const passwordStrong = isStrongPassword(password);
    const passwordsMatch = confirmPassword !== "" && password === confirmPassword;





    function isValidEmail(email) {
        const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return regex.test(email);
    }



    const handleSignup = (e) => {
        e?.preventDefault();
        if (loading) return;
        // The button stays clickable so it can say exactly what's missing, one thing at a time.
        if (!name.trim()) return notify.error("Enter your full name.");
        if (!email.trim()) return notify.error("Enter your email address.");
        if (!isValidEmail(email.trim())) return notify.error("Check your email address, it doesn't look complete.");
        if (!passwordStrong) return notify.error("Your password doesn't meet all the requirements yet. Check the red items under it.");
        if (!confirmPassword) return notify.error("Type your password again in Confirm Password.");
        if (!passwordsMatch) return notify.error("The two passwords don't match.");
        if (!acceptedTerms) return notify.error("Tick the box to agree to the Terms & Privacy Policy.");

        signup.mutate(
            { name: name.trim(), email: email.trim(), password },
            {
                onSuccess: (data) => {
                    // The account is created even if the code email failed; the code page has Resend.
                    if (data.emailSent === false) notify.error(data.message);
                    else notify.success("We've sent a 6-digit code to your email.");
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
                        <div className="mt-1">
                            <PasswordInput
                                autoComplete="new-password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                aria-describedby="password-rules"
                                className={`w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 ${
                                    passwordStrong
                                        ? "border-emerald-600 focus:ring-emerald-600"
                                        : "focus:ring-pink-600 focus:border-pink-600"
                                }`}
                            />
                        </div>
                        <PasswordChecklist id="password-rules" password={password} />
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Confirm Password
                        </label>
                        <div className="mt-1">
                            <PasswordInput
                                autoComplete="new-password"
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                aria-describedby="confirm-status"
                                aria-invalid={confirmPassword ? !passwordsMatch : undefined}
                                className={`w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 ${
                                    !confirmPassword
                                        ? "focus:ring-pink-600 focus:border-pink-600"
                                        : passwordsMatch
                                          ? "border-emerald-600 focus:ring-emerald-600"
                                          : "border-red-500 focus:ring-red-500"
                                }`}
                            />
                        </div>
                        {confirmPassword && (
                            <ul id="confirm-status" className="mt-2" aria-live="polite">
                                <RuleLine state={passwordsMatch ? "met" : "unmet"}>
                                    {passwordsMatch ? "Passwords match" : "Passwords don't match"}
                                </RuleLine>
                            </ul>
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
                        disabled={loading}
                        className={`w-full rounded-full text-white font-medium py-2 mt-2 shadow-sm transition flex justify-center items-center 
                        ${loading ? "bg-pink-600 opacity-70" : "bg-pink-600 hover:bg-pink-700"}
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
                        className="font-medium text-brand hover:underline cursor-pointer"
                    >
                        Log in
                    </a>
                </p>
            </div>
        </div>
    );
}
