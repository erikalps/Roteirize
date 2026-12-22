import { Outlet } from "react-router";
import "../pages/auth.css";

function AuthLayout() {
    return (
        <div className="auth-layout">
            <Outlet />
        </div>
    );
}

export default AuthLayout;