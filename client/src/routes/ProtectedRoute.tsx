import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useCurrentUser } from "../hooks/useCurrentUser";
import { useAuthStore } from "../store/auth.store";
import { getLoginPathForPath, getLoginPathForRole } from "../utils/auto-routes";

const ProtectedRoute = () => {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const logout = useAuthStore((state) => state.logout);
  const location = useLocation();

  const { data, isLoading, isError, error } = useCurrentUser();

  const status = (
    error as { response?: { status?: number } } | null | undefined
  )?.response?.status;
  const isUnauthorized = isError && status === 401;

  // Restore the signed-in user after refreshing the browser.
  useEffect(() => {
    if (data?.data && !isUnauthorized) {
      setUser(data.data);
    }
  }, [data, isUnauthorized, setUser]);

  // Clear the session only when the API explicitly rejects the token.
  useEffect(() => {
    if (isUnauthorized) {
      logout();
    }
  }, [isUnauthorized, logout]);

  // Resolve this before the store is cleared, or use the URL as a fallback.
  const loginPath = user
    ? getLoginPathForRole(user.role)
    : getLoginPathForPath(location.pathname);

  if (!token) {
    return (
      <Navigate
        to={getLoginPathForPath(location.pathname)}
        replace
        state={{ from: location }}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600" />
          <p className="text-sm text-slate-500">Loading your account...</p>
        </div>
      </div>
    );
  }

  if (isUnauthorized) {
    return (
      <Navigate
        to={loginPath}
        replace
        state={{ from: location }}
      />
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-slate-900">
            Unable to verify your session
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            We could not verify your account. Please check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!data?.data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-slate-600">
          The server did not return your account information. Please refresh the page.
        </p>
      </div>
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
