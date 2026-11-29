import { NavLink, Outlet } from "react-router-dom";
import Profile from "../components/UserProfile";

export default function AppLayout() {
  return (

      <main>
        <Outlet />
      </main>
  );
}
