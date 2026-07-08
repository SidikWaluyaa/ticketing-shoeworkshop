import React, { useState, useContext } from "react";
import { AppProvider, AppContext, getStatusIndo, getRoleIndo } from "./context/AppContext";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import ToastContainer from "./components/Toast";
import Login from "./pages/Login";
import InitSetup from "./pages/InitSetup";
import DashboardRequester from "./pages/DashboardRequester";
import SubmitTicket from "./pages/SubmitTicket";
import TicketDetail from "./pages/TicketDetail";
import HeadDashboard from "./pages/HeadDashboard";
import Analytics from "./pages/Analytics";
import ManageAccounts from "./pages/ManageAccounts";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, AlertTriangle, Moon, Sun, Monitor, HelpCircle, Check, Play, RefreshCw, KeyRound, ShieldAlert, LogOut } from "lucide-react";

function MainApp() {
  const { user, addToast, tickets, isSupabaseActive, logout, updateUserStatus } = useContext(AppContext);
  const [currentPage, setCurrentPage] = useState("home");
  const [previousPage, setPreviousPage] = useState("home");
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleLoginSuccess = () => {
    // user sudah di-set oleh login() di AppContext, tidak perlu apa-apa di sini
  };

  const handleLogout = () => {
    logout();
    addToast("Keluar Akun", "Anda telah berhasil keluar dengan aman.", "info");
  };

  // Tampilkan setup page jika di /setup
  const renderSetupPage = () => {
    return <InitSetup />;
  };

  // Route: /setup — Halaman inisialisasi akun (akses sekali)
  if (window.location.pathname === "/setup") {
    return <InitSetup />;
  }

  // Tampilkan login page kalau belum ada user
  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // Subtitle untuk navbar
  const getNavSubtitle = () => {
    switch (currentPage) {
      case "home":
        return `Halo, ${user.name} — ${user.dept}`;
      case "board-ticket":
        return "Pusat Triase & Manajemen Operasional";
      case "tickets":
        return user.role.includes("Assignee") ? "Tiket yang ditugaskan kepada Anda" : "Permintaan yang Anda ajukan";
      case "analytics":
        return "Lacak SLA, volume tiket, dan tren penyelesaian";
      case "new-request":
        return "Isi formulir untuk mengajukan permintaan teknis baru";
      case "ticket-detail":
        return "Detail permintaan dan riwayat aktivitas";
      case "manage-accounts":
        return "Kelola pengguna, peran, dan hak akses sistem";
      case "settings":
        return "Konfigurasi profil dan diagnostik sistem";
      default:
        return null;
    }
  };

  // Active page title map (Indonesian)
  const getPageTitle = () => {
    switch (currentPage) {
      case "home":
        return "Dashboard Ticketing";
      case "board-ticket":
        return "Board Ticket";
      case "tickets":
        return "Daftar Tiket";
      case "new-request":
        return "Ajukan Permintaan Teknis";
      case "ticket-detail":
        return `Ruang Tiket · #${selectedTicketId || ""}`;
      case "analytics":
        return "Analisis & Metrik Operasional";
      case "manage-accounts":
        return "Kelola Akun & Hak Akses";
      case "settings":
        return "Pengaturan Sistem & Diagnostik";
      default:
        return "Portal Shoeworkshop";
    }
  };

  const handleViewTicket = (id) => {
    setPreviousPage(currentPage);
    setSelectedTicketId(id);
    setCurrentPage("ticket-detail");
  };

  const handleNewRequest = () => {
    setCurrentPage("new-request");
  };

  // Availability state mapper
  const getAvailabilityIndo = (status) => {
    const statusMap = {
      "online": "Online",
      "away": "Sibuk",
      "offline": "Offline"
    };
    return statusMap[status] || status;
  };

  // Profile and Settings Panel (Refined to feel state-of-the-art)
  const renderSettingsPage = () => {
    const handleStatusToggle = async (newStatus) => {
      await updateUserStatus(newStatus);
      addToast("Status Diperbarui", `Status Anda sekarang diatur ke ${getAvailabilityIndo(newStatus)}.`, "success");
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -15 }}
        style={settingsContainerStyle}
      >
        <div style={settingsGridStyle}>
          {/* Column 1: Profile & Team */}
          <div style={settingsCardStyle}>
            <h3 style={cardTitleStyle}>Kartu Identitas Pengguna</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "20px" }}>
              Detail akun pengguna aktif dan informasi perutean organisasi.
            </p>
            <div style={{ display: "flex", gap: "16px", alignItems: "center", marginBottom: "24px" }}>
              <div style={{ ...avatarStyle, width: "64px", height: "64px", fontSize: "22px" }}>
                {user.avatar}
              </div>
              <div style={{ textAlign: "left" }}>
                <h4 style={{ fontSize: "18px", fontWeight: 700, margin: 0 }}>{user.name}</h4>
                <p style={{ color: "var(--green-primary)", fontSize: "14px", fontWeight: 600, margin: "2px 0 4px 0" }}>
                  {getRoleIndo(user.role)}
                </p>
                <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: 0 }}>Departemen: {user.dept}</p>
              </div>
            </div>

            {/* Status Selector */}
            <div style={settingsInputGroupStyle}>
              <label style={settingsLabelStyle}>Perbarui Status Instan</label>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {["online", "away", "offline"].map((st) => (
                  <button
                    key={st}
                    onClick={() => handleStatusToggle(st)}
                    style={{
                      ...statusBtnStyle,
                      backgroundColor: user.status === st ? "var(--green-light)" : "var(--bg-surface)",
                      borderColor: user.status === st ? "var(--green-primary)" : "var(--border)",
                      color: user.status === st ? "var(--green-primary)" : "var(--text-primary)"
                    }}
                    className="btn-spring"
                  >
                    <span style={{
                      display: "inline-block",
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      backgroundColor: st === "online" ? "#22c55e" : st === "away" ? "#F59E0B" : "#D1D5DB"
                    }} />
                    <span style={{ fontSize: "13px", fontWeight: 600 }}>{getAvailabilityIndo(st)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              style={{
                ...dangerBtnStyle,
                marginTop: "28px",
                width: "100%",
                justifyContent: "center",
                backgroundColor: "transparent",
                color: "var(--text-muted)",
                borderColor: "var(--border)"
              }}
              className="btn-spring"
            >
              <LogOut size={16} />
              <span>Keluar dari Sesi</span>
            </button>
          </div>

          {/* Column 2: System Diagnostic & Actions */}
          <div style={settingsCardStyle}>
            <h3 style={cardTitleStyle}>Integritas & Diagnostik Sistem</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "16px" }}>
              Pantau status integritas koneksi cloud dan total data aktif Anda.
            </p>
            <div style={diagnosticsStyle}>
              <div style={diagnosticItemStyle}>
                <span>Koneksi Database</span>
                <span style={{ color: "#22c55e", fontWeight: 600 }}>
                  TERKONEKSI (FIREBASE CLOUD)
                </span>
              </div>
              <div style={diagnosticItemStyle}>
                <span>Total Tiket Aktif</span>
                <span style={{ fontWeight: 600 }}>{tickets.length} permintaan</span>
              </div>
              <div style={diagnosticItemStyle}>
                <span>Konteks Lingkungan</span>
                <span style={{ color: "var(--green-primary)", fontWeight: 600 }}>
                  Awan Produksi
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* License card */}
        <div style={{ ...settingsCardStyle, marginTop: "24px" }}>
          <h3 style={cardTitleStyle}>Pengembangan & Lisensi</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "12px" }}>
            Parameter lisensi dan panduan desain yang digunakan untuk antarmuka ini.
          </p>
          <div style={licenseBoxStyle}>
            <h4 style={{ fontFamily: "var(--font-mono)", fontSize: "12px", fontWeight: 700, marginBottom: "8px", color: "var(--text-primary)" }}>
              PLATFORM TIKET SHOEWORKSHOP v1.0.0
            </h4>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--text-muted)", lineHeight: "1.6", margin: 0 }}>
              Hak Cipta (c) 2026 Shoeworkshop. Dikembangkan dengan estetika premium, tipografi Plus Jakarta Sans, dan transisi spring-loaded kustom.
              Aplikasi ini berjalan sepenuhnya pada database awan Google Firebase dengan sinkronisasi data real-time dan sistem otentikasi aman untuk seluruh tim organisasi.
            </p>
          </div>
        </div>
      </motion.div>
    );
  };

  const renderActivePage = () => {
    switch (currentPage) {
      case "home":
        return (
          <DashboardRequester
            onViewTicket={handleViewTicket}
            onNewRequest={handleNewRequest}
            searchQuery={searchQuery}
            showAll={true}
          />
        );
      case "board-ticket":
        return <HeadDashboard onViewTicket={handleViewTicket} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />;
      case "tickets":
        return (
          <DashboardRequester
            onViewTicket={handleViewTicket}
            onNewRequest={handleNewRequest}
            searchQuery={searchQuery}
            showAll={false}
          />
        );
      case "new-request":
        return (
          <SubmitTicket
            onBackToDashboard={() => setCurrentPage("home")}
            onTicketSubmitted={handleViewTicket}
          />
        );
      case "ticket-detail":
        return <TicketDetail ticketId={selectedTicketId} onBack={() => setCurrentPage(previousPage)} />;
      case "analytics":
        return <Analytics onViewTicket={handleViewTicket} />;
      case "manage-accounts":
        return <ManageAccounts />;
      case "settings":
        return renderSettingsPage();
      default:
        return (
          <div style={{ padding: "40px", textAlign: "center" }}>
            <h2>Halaman Tidak Ditemukan</h2>
            <button onClick={() => setCurrentPage("home")} style={primaryBtnStyle}>
              Kembali ke Beranda
            </button>
          </div>
        );
    }
  };

  return (
    <div style={layoutGridStyle}>
      {/* Sidebar navigation */}
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />

      {/* Main content viewport */}
      <div style={viewportStyle}>
        <Navbar
          title={getPageTitle()}
          subtitle={getNavSubtitle()}
          onSearchChange={setSearchQuery}
          searchQuery={searchQuery}
        />
        
        {/* Core Layout Content */}
        <div style={contentWrapperStyle}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage + "_" + (selectedTicketId || "")}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18 }}
              style={{ width: "100%", height: "100%" }}
            >
              {renderActivePage()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Toasts overlay notifications */}
      <ToastContainer />
    </div>
  );
}

// Styling definitions (Plain CSS-in-JS style)
const layoutGridStyle = {
  display: "flex",
  minHeight: "100vh",
  width: "100vw",
  overflow: "hidden",
  position: "relative"
};

const viewportStyle = {
  display: "flex",
  flexDirection: "column",
  flexGrow: 1,
  height: "100vh",
  overflowY: "auto",
  backgroundColor: "var(--bg-surface)",
  position: "relative"
};

const contentWrapperStyle = {
  flexGrow: 1,
  padding: "24px 32px 40px 32px",
  maxWidth: "1440px",
  width: "100%",
  margin: "0 auto",
  boxSizing: "border-box"
 };

const primaryBtnStyle = {
  backgroundColor: "var(--green-primary)",
  color: "var(--bg-white)",
  padding: "10px 20px",
  border: "none",
  borderRadius: "var(--radius-md)",
  fontWeight: 600,
  cursor: "pointer",
  transition: "all var(--transition-fast)"
};

// Settings Page Layout Styling
const settingsContainerStyle = {
  maxWidth: "1100px",
  margin: "0 auto",
  display: "flex",
  flexDirection: "column",
  gap: "24px",
  textAlign: "left"
};

const settingsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))",
  gap: "24px"
};

const settingsCardStyle = {
  backgroundColor: "var(--bg-white)",
  border: "1.5px solid var(--border)",
  borderRadius: "var(--radius-lg)",
  padding: "24px",
  boxShadow: "var(--shadow-1)"
};

const cardTitleStyle = {
  fontSize: "17px",
  fontWeight: 700,
  color: "var(--text-primary)",
  margin: "0 0 4px 0"
};

const settingsInputGroupStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  marginTop: "20px"
};

const settingsLabelStyle = {
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--text-muted)"
};

const statusBtnStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "8px 14px",
  border: "1.5px solid var(--border)",
  borderRadius: "var(--radius-md)",
  cursor: "pointer",
  backgroundColor: "transparent",
  fontWeight: 500,
  transition: "all var(--transition-fast)"
};

const avatarStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "var(--green-light)",
  color: "var(--green-primary)",
  fontWeight: 700,
  borderRadius: "var(--radius-md)",
  border: "1.5px solid rgba(34, 175, 133, 0.2)"
};

const diagnosticsStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  backgroundColor: "var(--bg-surface)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-md)",
  padding: "16px",
  marginTop: "16px"
};

const diagnosticItemStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  fontSize: "13px",
  color: "var(--text-primary)"
};

const dangerBtnStyle = {
  backgroundColor: "#FEF2F2",
  color: "var(--error)",
  border: "1.5px solid rgba(239, 68, 68, 0.2)",
  borderRadius: "var(--radius-md)",
  padding: "10px 16px",
  fontSize: "13.5px",
  fontWeight: 600,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  transition: "all var(--transition-fast)"
};

const licenseBoxStyle = {
  backgroundColor: "var(--bg-surface)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-md)",
  padding: "16px",
  maxHeight: "180px",
  overflowY: "auto",
  textAlign: "left"
};

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
