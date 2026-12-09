import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuthStore } from "../store/auth.store";
import { hasPermission } from "../utils/permissions";
import { getHomePathForRole, getLoginPathForPath } from "../utils/auto-routes";


interface PermissionRouteProps {
  permission: string;
  children?: React.ReactNode;
}

const PermissionRoute = ({
  permission,
  children,
}: PermissionRouteProps) => {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const location = useLocation();

  if (!token) {
    return (
      <Navigate
        to={getLoginPathForPath(location.pathname)}
        replace
        state={{ from: location }}
      />
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600" />
          <p className="text-sm text-slate-500">Loading your permissions...</p>
        </div>
      </div>
    );
  }

  // Administrators have full access.
  if (user.role === "ADMIN") {
    return children ? <>{children}</> : <Outlet />;
  }

  const allowed = hasPermission(user, permission);

  if (!allowed) {
    return (
      <Navigate
        to={getHomePathForRole(user.role)}
        replace
        state={{ from: location.pathname, denied: true }}
      />
    );
  }

  return children ? <>{children}</> : <Outlet />;
};

export default PermissionRoute;
