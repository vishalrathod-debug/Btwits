import { useEffect, useState, useContext } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import UserContext from "../context/UserContext";
import SideBar from "../components/SideBar";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { getChatConversations, updatePresence } from "../services/api";

export default function MainLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user, setUser } = useContext(UserContext);
  const navigate = useNavigate();

  useEffect(() => {
    let isCurrent = true;

    const refreshNotifications = async () => {
      try {
        const data = await getChatConversations();
        if (isCurrent) setUnreadCount(data.unreadCount || 0);
      } catch {
        // The chat page shows a detailed error when it is opened.
      }
    };

    const heartbeat = async () => {
      try {
        await updatePresence();
      } catch {
        // Presence is best-effort and does not block the app.
      }
    };

    refreshNotifications();
    heartbeat();
    const interval = setInterval(() => {
      refreshNotifications();
      heartbeat();
    }, 30000);

    return () => {
      isCurrent = false;
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 dark:bg-slate-950 dark:text-slate-100">
      
      {/* Sidebar */}
      <SideBar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        user={user}
        handleLogout={handleLogout}
        unreadCount={unreadCount}
      />

      {/* Main Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        
        {/* Header */}
        <Header
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          user={user}
        />

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}