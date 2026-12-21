import { useNavigate } from "react-router-dom";
import { registerUser } from "../services/api";
import UserContext from "../context/UserContext";
import { useContext, useState } from "react";
import ThemeToggle from "./ThemeToggle";

function Register() {
  const { setUser } = useContext(UserContext);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    try {
      const res = await registerUser({
        username: data.username,
        email: data.email,
        password: data.password,
      });
      if (res.status === 1) {
        localStorage.setItem("token", res.token);
        // also do this:
        setUser(res.user);
        navigate("/");
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          (error.request
            ? "Cannot reach the server. Please check your connection and try again."
            : "Unable to create your account. Please try again.")
      );
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="relative justify-center flex min-h-screen bg-gray-50 text-gray-900 dark:bg-slate-950 dark:text-slate-100">
      <ThemeToggle className="absolute right-6 top-6" />
      {/* Left Column: Form Container */}
      <div className="flex w-full flex-col justify-center px-6 py-12 md:w-1/2 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-md">
          {/* Logo / Heading */}
          <div className="mb-10 text-center md:text-left">
            <span className="text-2xl font-black tracking-tight text-blue-600">
              Btwits
            </span>
            <h2 className="mt-6 text-3xl font-extrabold tracking-tight">
              Welcome back
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Already Registered ?{" "}
              <span
                onClick={() => navigate("/login")}
                className="font-semibold text-blue-600 hover:text-blue-500 hover:underline"
              >
                Sign In
              </span>
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="username"
                className="block text-xs font-semibold uppercase tracking-wider text-gray-600"
              >
                User Name
              </label>
              <input
                id="username"
                type="text"
                name="username"
                required
                minLength={3}
                maxLength={20}
                autoComplete="username"
                placeholder="username123"
                className="mt-1.5 block w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-3 focus:ring-blue-500/10 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold uppercase tracking-wider text-gray-600"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                name="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="mt-1.5 block w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-3 focus:ring-blue-500/10 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold uppercase tracking-wider text-gray-600"
                >
                  Password
                </label>
              </div>
              <input
                id="password"
                type="password"
                name="password"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="••••••••"
                className="mt-1.5 block w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm shadow-sm transition-all focus:border-blue-500 focus:ring-3 focus:ring-blue-500/10 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            {/* Remember Me */}
            {/* <div className="flex items-center">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm font-medium text-gray-600 select-none">
                Remember me for 30 days
              </label>
            </div> */}

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-blue-700 active:scale-98 disabled:cursor-not-allowed disabled:bg-blue-300"
            >
              {submitting ? "Creating account..." : "Register"}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
export default Register;
