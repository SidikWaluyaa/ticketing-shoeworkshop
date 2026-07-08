import React, { useContext, useState, useRef, useEffect } from "react";
import { AppContext, getRoleIndo } from "../context/AppContext";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Search, CircleDot, ShieldAlert, MessageSquare, ClipboardPlus, Sun, Moon } from "lucide-react";

export default function Navbar({ title, subtitle, onSearchChange, searchQuery }) {
  const { user, notifications, markAllNotifsRead, markNotifRead, theme, toggleTheme } = useContext(AppContext);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [notifTab, setNotifTab] = useState("all");

  const notifRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifPanel(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead && (n.user === user.id || user.role === "Head / Admin")).length;

  const filteredNotifs = notifications
    .filter((n) => {
      // Direct user notification or head role notifications
      const isForUser = n.user === user.id || user.role === "Head / Admin";
      if (!isForUser) return false;
      if (notifTab === "unread") return !n.isRead;
      return true;
    });

  const getNotifIcon = (type) => {
    switch (type) {
      case "assign":
        return <CircleDot size={16} color="var(--green-primary)" />;
      case "warning":
        return <ShieldAlert size={16} color="var(--warning)" />;
      case "comment":
        return <MessageSquare size={16} color="var(--info)" />;
      case "create":
        return <ClipboardPlus size={16} color="var(--green-primary)" />;
      default:
        return <CircleDot size={16} color="var(--green-primary)" />;
    }
  };

  const getNotifBg = (type) => {
    switch (type) {
      case "assign":
      case "create":
        return "var(--green-light)";
      case "warning":
        return "var(--yellow-light)";
      case "comment":
        return "#EFF6FF";
      default:
        return "var(--bg-surface)";
    }
  };

  return (
    <div style={navbarStyle}>
      {/* Title + subtitle (always two-line layout for consistent navbar height) */}
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: "2px", minHeight: "52px" }}>
        <h1 style={titleStyle}>{title}</h1>
        <p style={{ ...subtitleStyle, visibility: subtitle ? "visible" : "hidden" }}>
          {subtitle || "placeholder"}
        </p>
      </div>

      {/* Action Area */}
      <div style={actionsStyle}>
        {/* Search */}
        <div style={searchContainerStyle}>
          <Search size={16} color="var(--text-muted)" style={searchIconStyle} />
          <input
            type="text"
            placeholder="Cari tiket berdasarkan ID, judul..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            style={searchInputStyle}
          />
        </div>

        {/* Theme Switcher Toggle */}
        <button
          onClick={toggleTheme}
          style={themeToggleButtonStyle}
          className="btn-spring"
          title={theme === "light" ? "Ganti ke Mode Gelap" : "Ganti ke Mode Terang"}
        >
          {theme === "light" ? (
            <Moon size={18} color="var(--text-primary)" />
          ) : (
            <Sun size={18} color="var(--yellow-accent)" />
          )}
        </button>

        {/* Notification Bell */}
        <div ref={notifRef} style={dropdownContainerStyle}>
          <button
            onClick={() => setShowNotifPanel(!showNotifPanel)}
            style={bellButtonStyle}
            className="btn-spring"
          >
            <Bell size={20} color="var(--text-primary)" />
            {unreadCount > 0 && (
              <span style={unreadBadgeStyle}>
                {unreadCount}
              </span>
            )}
          </button>
          <AnimatePresence>
            {showNotifPanel && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                style={{ ...dropdownPanelStyle, width: "380px", right: 0 }}
              >
                <div style={notifHeaderStyle}>
                  <h3 style={{ fontSize: "15px", fontWeight: 600 }}>Notifikasi</h3>
                  <button onClick={markAllNotifsRead} style={markReadButtonStyle}>
                    Tandai semua dibaca
                  </button>
                </div>
                {/* Tabs */}
                <div style={notifTabsStyle}>
                  <button
                    onClick={() => setNotifTab("all")}
                    style={{
                      ...notifTabButtonStyle,
                      borderBottom: notifTab === "all" ? "2px solid var(--green-primary)" : "none",
                      color: notifTab === "all" ? "var(--green-primary)" : "var(--text-muted)"
                    }}
                  >
                    Semua
                  </button>
                  <button
                    onClick={() => setNotifTab("unread")}
                    style={{
                      ...notifTabButtonStyle,
                      borderBottom: notifTab === "unread" ? "2px solid var(--green-primary)" : "none",
                      color: notifTab === "unread" ? "var(--green-primary)" : "var(--text-muted)"
                    }}
                  >
                    Belum Dibaca ({unreadCount})
                  </button>
                </div>
                {/* List */}
                <div style={notifListStyle}>
                  {filteredNotifs.length === 0 ? (
                    <div style={emptyNotifStyle}>Tidak ada notifikasi baru.</div>
                  ) : (
                    filteredNotifs.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          markNotifRead(n.id);
                          setShowNotifPanel(false);
                        }}
                        style={{
                          ...notifItemStyle,
                          backgroundColor: !n.isRead ? "var(--green-light)" : "transparent"
                        }}
                      >
                        <div style={{ ...notifIconWrapperStyle, backgroundColor: getNotifBg(n.type) }}>
                          {getNotifIcon(n.type)}
                        </div>
                        <div style={notifContentStyle}>
                          <div style={notifTitleTextStyle}>{n.title}</div>
                          <div style={notifDescTextStyle}>{n.desc}</div>
                          <div style={notifTimeStyle}>{n.time}</div>
                        </div>
                        {!n.isRead && <div style={unreadIndicatorStyle} />}
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Info Avatar */}
        <div style={userInfoStyle}>
          <div style={avatarStyle}>
            {user.avatar}
            <span
              style={{
                ...avatarStatusDotStyle,
                backgroundColor: user.status === "online" ? "#22c55e" : user.status === "away" ? "#F59E0B" : "#D1D5DB"
              }}
            />
          </div>
          <div style={userNamesStyle}>
            <span style={userNameStyle}>{user.name}</span>
            <span style={userRoleStyle}>{getRoleIndo(user.role)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Styles
const themeToggleButtonStyle = {
  border: "1px solid var(--border)",
  background: "none",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "36px",
  height: "36px",
  borderRadius: "var(--radius-md)",
  transition: "all var(--transition-fast)"
};
const subtitleStyle = {
  fontSize: "12.5px",
  color: "var(--text-muted)",
  fontWeight: 500,
  margin: 0
};

const navbarStyle = {
  height: "91px",
  backgroundColor: "var(--bg-white)",
  borderBottom: "1.5px solid var(--border)",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "0 24px",
  position: "sticky",
  top: 0,
  zIndex: 90,
  flexShrink: 0
};

const titleStyle = {
  fontSize: "24px",
  fontWeight: 800,
  color: "var(--text-primary)",
  letterSpacing: "-0.5px"
};

const actionsStyle = {
  display: "flex",
  alignItems: "center",
  gap: "16px"
};

const searchContainerStyle = {
  position: "relative",
  width: "240px",
  display: "flex",
  alignItems: "center"
};

const searchIconStyle = {
  position: "absolute",
  left: "12px"
};

const searchInputStyle = {
  width: "100%",
  paddingLeft: "36px",
  height: "36px",
  fontSize: "13px",
  borderRadius: "var(--radius-md)"
};

const dropdownContainerStyle = {
  position: "relative"
};

const bellButtonStyle = {
  border: "1px solid var(--border)",
  background: "none",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "36px",
  height: "36px",
  borderRadius: "var(--radius-md)",
  position: "relative",
  transition: "all var(--transition-fast)"
};

const unreadBadgeStyle = {
  position: "absolute",
  top: "-3px",
  right: "-3px",
  backgroundColor: "var(--yellow-accent)",
  color: "var(--text-primary)",
  fontSize: "10px",
  fontWeight: 700,
  width: "16px",
  height: "16px",
  borderRadius: "var(--radius-full)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "0 0 0 2px var(--bg-white)"
};

const roleSelectorButtonStyle = {
  border: "1px dashed var(--green-primary)",
  background: "var(--green-light)",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "0 12px",
  height: "36px",
  borderRadius: "var(--radius-md)"
};

const roleSelectorLabelStyle = {
  fontSize: "12px",
  color: "var(--text-primary)"
};

const dropdownPanelStyle = {
  position: "absolute",
  top: "44px",
  right: 0,
  backgroundColor: "var(--bg-white)",
  border: "1.5px solid var(--border)",
  borderRadius: "var(--radius-xl)",
  boxShadow: "var(--shadow-3)",
  width: "220px",
  overflow: "hidden",
  zIndex: 1000
};

const dropdownTitleStyle = {
  fontSize: "11px",
  fontWeight: 600,
  color: "var(--text-muted)",
  textTransform: "uppercase",
  padding: "12px 16px 8px 16px",
  borderBottom: "1px solid var(--border)",
  letterSpacing: "0.5px"
};

const dropdownListStyle = {
  display: "flex",
  flexDirection: "column",
  maxHeight: "300px",
  overflowY: "auto",
  padding: "8px"
};

const dropdownItemStyle = {
  display: "flex",
  alignItems: "center",
  padding: "8px 12px",
  border: "none",
  background: "none",
  borderRadius: "var(--radius-md)",
  cursor: "pointer",
  transition: "all var(--transition-fast)",
  textAlign: "left"
};

const userInfoStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  borderLeft: "1px solid var(--border)",
  paddingLeft: "16px",
  height: "36px"
};

const avatarStyle = {
  width: "32px",
  height: "32px",
  borderRadius: "var(--radius-full)",
  backgroundColor: "var(--green-light)",
  color: "var(--green-primary)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: 700,
  fontSize: "13px",
  position: "relative",
  flexShrink: 0
};

const avatarStatusDotStyle = {
  position: "absolute",
  bottom: "0px",
  right: "0px",
  width: "8px",
  height: "8px",
  borderRadius: "var(--radius-full)",
  border: "1.5px solid var(--bg-white)"
};

const userNamesStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  lineHeight: 1.2
};

const userNameStyle = {
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--text-primary)"
};

const userRoleStyle = {
  fontSize: "11px",
  color: "var(--text-muted)"
};

const notifHeaderStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "14px 16px",
  borderBottom: "1px solid var(--border)"
};

const markReadButtonStyle = {
  border: "none",
  background: "none",
  color: "var(--green-primary)",
  fontSize: "12px",
  fontWeight: 600,
  cursor: "pointer"
};

const notifTabsStyle = {
  display: "flex",
  borderBottom: "1px solid var(--border)"
};

const notifTabButtonStyle = {
  flexGrow: 1,
  padding: "10px 0",
  border: "none",
  background: "none",
  cursor: "pointer",
  fontSize: "12px",
  fontWeight: 600,
  textAlign: "center"
};

const notifListStyle = {
  display: "flex",
  flexDirection: "column",
  maxHeight: "360px",
  overflowY: "auto"
};

const emptyNotifStyle = {
  padding: "24px",
  textAlign: "center",
  color: "var(--text-muted)",
  fontSize: "13px"
};

const notifItemStyle = {
  display: "flex",
  gap: "12px",
  padding: "12px 16px",
  borderBottom: "1px solid var(--border)",
  cursor: "pointer",
  transition: "background-color var(--transition-fast)",
  position: "relative",
  alignItems: "flex-start"
};

const notifIconWrapperStyle = {
  width: "32px",
  height: "32px",
  borderRadius: "var(--radius-md)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0
};

const notifContentStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "2px",
  flexGrow: 1,
  textAlign: "left"
};

const notifTitleTextStyle = {
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--text-primary)"
};

const notifDescTextStyle = {
  fontSize: "12px",
  color: "var(--text-muted)",
  lineHeight: 1.3
};

const notifTimeStyle = {
  fontSize: "10px",
  color: "var(--text-muted)",
  marginTop: "4px"
};

const unreadIndicatorStyle = {
  width: "6px",
  height: "6px",
  borderRadius: "var(--radius-full)",
  backgroundColor: "var(--green-primary)",
  position: "absolute",
  right: "16px",
  top: "16px"
};
