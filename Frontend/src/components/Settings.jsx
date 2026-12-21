import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import UserContext from "../context/UserContext";
import { changePassword, deleteAccount } from "../services/api";

function Settings() {
  const navigate = useNavigate();
  const { setUser } = useContext(UserContext);
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setSubmitting(true);

    try {
      const result = await changePassword(passwords);
      setMessage(result.message);
      setPasswords({ currentPassword: "", newPassword: "" });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to change your password."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      !window.confirm(
        "Delete your account permanently? Your posts, comments, likes, and follows will be removed."
      )
    ) {
      return;
    }

    setDeleting(true);
    setError("");

    try {
      await deleteAccount(deletePassword);
      localStorage.removeItem("token");
      setUser(null);
      navigate("/login", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to delete your account."
      );
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4 sm:p-6 dark:text-slate-100">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Account settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Secure your account and manage permanent data.
        </p>
      </div>

      <form
        onSubmit={handlePasswordChange}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div>
          <h2 className="text-lg font-bold text-slate-900">Change password</h2>
          <p className="text-sm text-slate-500">
            Use at least 6 characters for your new password.
          </p>
        </div>

        <label className="block text-sm font-semibold text-slate-700">
          Current password
          <input
            type="password"
            value={passwords.currentPassword}
            onChange={(event) =>
              setPasswords((current) => ({
                ...current,
                currentPassword: event.target.value,
              }))
            }
            required
            autoComplete="current-password"
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </label>

        <label className="block text-sm font-semibold text-slate-700">
          New password
          <input
            type="password"
            value={passwords.newPassword}
            onChange={(event) =>
              setPasswords((current) => ({
                ...current,
                newPassword: event.target.value,
              }))
            }
            required
            minLength={6}
            autoComplete="new-password"
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </label>

        {message && (
          <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-blue-300"
        >
          {submitting ? "Changing..." : "Change password"}
        </button>
      </form>

      <section className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm dark:border-red-900 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-red-700">Delete account</h2>
        <p className="mt-1 text-sm text-slate-500">
          Permanently remove your account, posts, comments, likes, and follows.
        </p>
        <label className="mt-4 block text-sm font-semibold text-slate-700">
          Confirm with your password
          <input
            type="password"
            value={deletePassword}
            onChange={(event) => setDeletePassword(event.target.value)}
            required
            autoComplete="current-password"
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
          />
        </label>
        <button
          type="button"
          onClick={handleDeleteAccount}
          disabled={deleting || !deletePassword}
          className="mt-4 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:bg-red-300"
        >
          {deleting ? "Deleting..." : "Delete account"}
        </button>
      </section>
    </div>
  );
}

export default Settings;
