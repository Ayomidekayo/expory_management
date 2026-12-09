import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";
import { getHomePathForRole, getLoginPathForPath } from "../utils/auto-routes";


interface Props {
  roles: string[];
}

const RoleRoute = ({ roles }: Props) => {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to={getLoginPathForPath(location.pathname)}
        replace
        state={{ from: location }}
      />
    );
  }

  if (!roles.includes(user.role)) {
    return (
      <Navigate
        to={getHomePathForRole(user.role)}
        replace
        state={{ from: location, denied: true }}
      />
    );
  }

  return <Outlet />;
};

export default RoleRoute;
