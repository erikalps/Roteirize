import { Link, Outlet } from "react-router";
import { useAuth } from "../features/auth/AuthContext";
import "./AppLayout.css";

function AppLayout() {
    const { logout } = useAuth();

    return (
        <>
            <header className="app-header">
                <Link to="/dashboard" className="app-brand">roteirize</Link>

                <nav className="app-nav">
                    <Link to="/dashboard">Minhas viagens</Link>
                    <Link to="/perfil">Perfil</Link>
                </nav>

                <button className="logout-button" onClick={logout}>Sair</button>
            </header>

            <main className="app-content">
                <Outlet />
            </main>
        </>
    );
}

export default AppLayout;