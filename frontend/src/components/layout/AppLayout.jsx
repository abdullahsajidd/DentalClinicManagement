import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import BrandLogo from "../ui/BrandLogo.jsx";
import Sidebar from "./Sidebar.jsx";

export default function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  const closeSidebar = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  return (
    <div className="app-shell">
      <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

      <div className="app-main">
        <header className="mobile-topbar">
          <button
            type="button"
            className="icon-button mobile-menu-button"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open navigation menu"
            aria-controls="clinic-sidebar"
            aria-expanded={isSidebarOpen}
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <span className="mobile-brand">
            <BrandLogo size={30} />
            BrightSmile
          </span>
        </header>

        <main className="app-content">
          <div className="page-view" key={location.pathname}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
