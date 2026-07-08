import React, { useState, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Ticket, PlusCircle, BarChart3, ChevronLeft, ChevronRight, Settings, Users, Kanban } from "lucide-react";
import { AppContext } from "../context/AppContext";

export default function Sidebar({ currentPage, setCurrentPage }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { user } = useContext(AppContext);

  const menuItems = [
    { id: "home", label: "Beranda", icon: <Home size={18} /> }
  ];

  if (user && user.role === "Head / Admin") {
    menuItems.push({ id: "board-ticket", label: "Board Ticket", icon: <Kanban size={18} /> });
  }

  menuItems.push(
    { id: "tickets", label: "Daftar Tiket", icon: <Ticket size={18} /> },
    { id: "new-request", label: "Ajukan Tiket", icon: <PlusCircle size={18} /> },
    { id: "analytics", label: "Analisis & Metrik", icon: <BarChart3 size={18} /> }
  );

  if (user && user.role === "Head / Admin") {
    menuItems.push({ id: "manage-accounts", label: "Kelola Akun", icon: <Users size={18} /> });
  }


  return (
    <motion.div
      animate={{ width: isCollapsed ? 70 : 240 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      style={sidebarStyle}
    >
      {/* Logo Area */}
      <div style={logoAreaStyle}>
        <img
          src="/sw logo.png"
          alt="Logo"
          style={{
            ...logoStyle,
            width: isCollapsed ? "32px" : "40px",
            height: isCollapsed ? "32px" : "40px"
          }}
        />
        <AnimatePresence>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
              style={logoTextStyle}
            >
              <div style={logoMainTextStyle}>Portal</div>
              <div style={logoSubTextStyle}>WebDev & Data</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav Items */}
      <div style={navItemsContainerStyle}>
        {menuItems.map((item) => {
          const isActive = currentPage === item.id || 
            (item.id === "tickets" && currentPage === "ticket-detail") ||
            (item.id === "new-request" && currentPage === "submit-success");
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              style={{
                ...navItemStyle,
                backgroundColor: isActive ? "var(--green-light)" : "transparent",
                color: isActive ? "var(--green-primary)" : "var(--text-muted)",
                padding: isCollapsed ? "0" : "0 16px",
                justifyContent: isCollapsed ? "center" : "flex-start"
              }}
              className="btn-spring"
            >
              {/* Left Accent Bar */}
              {isActive && !isCollapsed && <div style={leftAccentStyle} />}
              
              <div style={{ 
                ...iconStyle, 
                color: isActive ? "var(--green-primary)" : "var(--text-muted)" 
              }}>
                {item.icon}
              </div>

              {!isCollapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{
                    fontSize: "14px",
                    fontWeight: isActive ? 600 : 500,
                    whiteSpace: "nowrap"
                  }}
                >
                  {item.label}
                </motion.span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer Area */}
      <div style={footerStyle}>
        <button
          onClick={() => setCurrentPage("settings")}
          style={{
            ...navItemStyle,
            backgroundColor: currentPage === "settings" ? "var(--green-light)" : "transparent",
            color: currentPage === "settings" ? "var(--green-primary)" : "var(--text-muted)",
            padding: isCollapsed ? "0" : "0 16px",
            justifyContent: isCollapsed ? "center" : "flex-start"
          }}
          className="btn-spring"
        >
          <div style={iconStyle}>
            <Settings size={18} />
          </div>
          {!isCollapsed && <span style={{ fontSize: "14px", fontWeight: 500 }}>Pengaturan</span>}
        </button>

        {/* Collapse Button */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)} 
          style={collapseToggleStyle}
          className="btn-spring"
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </motion.div>
  );
}

// Styling definitions (Plain CSS-in-JS style)
const sidebarStyle = {
  backgroundColor: "var(--bg-surface)",
  borderRight: "1.5px solid var(--border)",
  display: "flex",
  flexDirection: "column",
  height: "100vh",
  position: "sticky",
  top: 0,
  zIndex: 100,
  padding: "16px 12px",
  flexShrink: 0
};

const logoAreaStyle = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  height: "75px",
  padding: "8px 4px 8px 4px",
  borderBottom: "1.5px solid var(--border)",
  marginBottom: "16px"
};

const logoStyle = {
  objectFit: "contain",
  borderRadius: "var(--radius-md)",
  transition: "all var(--transition-normal)"
};

const logoTextStyle = {
  display: "flex",
  flexDirection: "column"
};

const logoMainTextStyle = {
  fontSize: "16px",
  fontWeight: 700,
  color: "var(--text-primary)",
  lineHeight: 1.2
};

const logoSubTextStyle = {
  fontSize: "11px",
  fontWeight: 600,
  color: "var(--green-primary)",
  textTransform: "uppercase",
  letterSpacing: "0.5px"
};

const navItemsContainerStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  flexGrow: 1
};

const navItemStyle = {
  display: "flex",
  alignItems: "center",
  height: "40px",
  borderRadius: "var(--radius-md)",
  border: "none",
  cursor: "pointer",
  position: "relative",
  gap: "12px",
  width: "100%",
  transition: "all var(--transition-fast)"
};

const leftAccentStyle = {
  position: "absolute",
  left: 0,
  top: "10%",
  bottom: "10%",
  width: "3px",
  backgroundColor: "var(--green-primary)",
  borderTopRightRadius: "3px",
  borderBottomRightRadius: "3px"
};

const iconStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "20px"
};

const footerStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  borderTop: "1px solid var(--border)",
  paddingTop: "16px"
};

const collapseToggleStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  height: "32px",
  width: "32px",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--border)",
  backgroundColor: "var(--bg-white)",
  color: "var(--text-muted)",
  cursor: "pointer",
  alignSelf: "center",
  boxShadow: "var(--shadow-1)",
  marginTop: "4px"
};
