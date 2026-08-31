import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const navigation = [
    { label: "Dashboard", path: "/dashboard", icon: "⌂", section: "Overview" },
    { label: "All Expenses", path: "/expenses", icon: "▤", section: "Overview" },
    { label: "Analytics", path: "/analytics", icon: "◒", section: "Overview" },
    { label: "Insights", path: "/insights", icon: "✦", section: "Overview" },
    { label: "Add Expense", path: "/add-expense", icon: "+", section: "Manage" },
    { label: "Financial Planning", path: "/financial-planning", icon: "◫", section: "Manage" },
    { label: "Savings Goals", path: "/savings-goals", icon: "◎", section: "Manage" },
    { label: "Spending Streak", path: "/spending-streak", icon: "⚡", section: "Progress" },
    { label: "Achievements", path: "/achievements", icon: "★", section: "Progress" },
];

function AppShell({ children }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(() => localStorage.getItem("sidebarCollapsed") === "true");
    const [mobileOpen, setMobileOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(() => localStorage.getItem("theme") === "dark");

    useEffect(() => localStorage.setItem("sidebarCollapsed", String(collapsed)), [collapsed]);

    useEffect(() => {
        document.documentElement.dataset.theme = darkMode ? "dark" : "light";
        localStorage.setItem("theme", darkMode ? "dark" : "light");
    }, [darkMode]);

    useEffect(() => setMobileOpen(false), [location.pathname]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/");
    };

    const currentPage = navigation.find((item) => item.path === location.pathname)?.label || "FINTRACK";

    return (
        <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""} ${mobileOpen ? "mobile-nav-open" : ""}`}>
            <aside className="app-sidebar">
                <div className="sidebar-brand">
                    <button className="brand-mark" onClick={() => navigate("/dashboard")} aria-label="Go to dashboard">₹</button>
                    {!collapsed && <div className="brand-copy"><strong>FINTRACK</strong><span>Personal Expense Tracker</span></div>}
                    <button className="sidebar-collapse" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>{collapsed ? "»" : "«"}</button>
                </div>

                <nav className="sidebar-nav">
                    {["Overview", "Manage", "Progress"].map((section) => (
                        <div className="nav-section" key={section}>
                            {!collapsed && <span className="nav-section-label">{section}</span>}
                            {navigation.filter((item) => item.section === section).map((item) => (
                                <button key={item.path} className={`sidebar-link ${location.pathname === item.path ? "active" : ""}`} onClick={() => navigate(item.path)} title={collapsed ? item.label : undefined}>
                                    <span className="sidebar-icon">{item.icon}</span>{!collapsed && <span>{item.label}</span>}
                                </button>
                            ))}
                        </div>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    {!collapsed && <div className="sidebar-tip"><span>✦</span><div><strong>Make every rupee count</strong><small>Small insights. Better decisions.</small></div></div>}
                    <button className="sidebar-link" onClick={handleLogout} title={collapsed ? "Log out" : undefined}><span className="sidebar-icon">↪</span>{!collapsed && <span>Log out</span>}</button>
                </div>
            </aside>

            <div className="app-main">
                <header className="app-topbar">
                    <button className="mobile-menu-button" onClick={() => setMobileOpen((value) => !value)} aria-label="Open navigation">☰</button>
                    <div className="topbar-context"><span className="topbar-eyebrow">FINTRACK • PERSONAL FINANCE</span><strong>{currentPage}</strong></div>
                    <div className="topbar-actions">
                        <button className="quick-add-button" onClick={() => navigate("/add-expense")}>+ Add Expense</button>
                        <button className="icon-button theme-button" onClick={() => setDarkMode((value) => !value)} aria-label={darkMode ? "Switch to light theme" : "Switch to dark theme"} title={darkMode ? "Light theme" : "Dark theme"}>{darkMode ? "☀" : "☾"}</button>
                    </div>
                </header>
                <div className="app-page">{children}</div>
            </div>
        </div>
    );
}

export default AppShell;
