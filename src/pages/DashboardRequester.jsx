import React, { useContext, useEffect, useState } from "react";
import { AppContext, getStatusIndo, getRoleIndo } from "../context/AppContext";
import { motion } from "framer-motion";
import {
  FileText, Play, Clock, CheckCircle2,
  ArrowRight, ShieldAlert, PlusCircle,
  Database, Bug, Layout, KeyRound, HelpCircle,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight
} from "lucide-react";

export const getCategoryIndo = (category) => {
  const catMap = {
    "Data Request": "Permintaan Data",
    "Bug Report": "Laporan Bug",
    "Website Feature": "Fitur Website",
    "Consultation / Question": "Konsultasi / Pertanyaan",
    "Access / Infrastructure": "Akses / Infrastruktur",
    "Dev Task / Integration": "Tugas Dev / Integrasi"
  };
  return catMap[category] || category;
};

export default function DashboardRequester({ onViewTicket, onNewRequest, searchQuery = "", showAll = false }) {
  const { user, tickets } = useContext(AppContext);
  const [animateCounts, setAnimateCounts] = useState({ total: 0, progress: 0, waiting: 0, done: 0 });
  const prevTargetsRef = React.useRef({ total: -1, progress: -1, waiting: -1, done: -1 });

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Reset to first page when query or list filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, showAll]);

  // Check if current user is an assignee (developer or analyst)
  const isAssignee = user.role && user.role.includes("Assignee");

  // showAll=true (Beranda): semua tiket dari semua akun
  // showAll=false (Daftar Tiket): hanya tiket milik user sendiri
  const myTickets = tickets.filter(t => {
    if (!showAll) {
      const isMine = isAssignee ? t.assignee === user.id : t.requester === user.id;
      if (!isMine) return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        t.id.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Pagination calculations
  const totalItems = myTickets.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const activePage = Math.min(Math.max(currentPage, 1), totalPages);
  
  const startIndex = (activePage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const paginatedTickets = myTickets.slice(startIndex, endIndex);

  // Statistics calculation
  const totalReq = myTickets.length;
  const inProgressReq = myTickets.filter(t => t.status === "In Progress" || t.status === "In Review").length;
  const waitingReq = myTickets.filter(t => t.status === "Waiting for Info").length;
  const doneReq = myTickets.filter(t => t.status === "Done").length;

  // Label kontekstual berdasarkan mode
  const tableTitle = showAll
    ? "Semua Tiket Masuk"
    : isAssignee ? "Tiket yang Ditugaskan ke Saya" : "Permintaan Aktif Saya";

  useEffect(() => {
    // Hanya lakukan animasi jika nilai target riil berubah dibanding render sebelumnya
    const targetsChanged = 
      prevTargetsRef.current.total !== totalReq ||
      prevTargetsRef.current.progress !== inProgressReq ||
      prevTargetsRef.current.waiting !== waitingReq ||
      prevTargetsRef.current.done !== doneReq;

    if (!targetsChanged) return;

    prevTargetsRef.current = { total: totalReq, progress: inProgressReq, waiting: waitingReq, done: doneReq };

    // Jika semua nilai nol, langsung setel ke nol tanpa animasi
    if (totalReq === 0 && inProgressReq === 0 && waitingReq === 0 && doneReq === 0) {
      setAnimateCounts({ total: 0, progress: 0, waiting: 0, done: 0 });
      return;
    }

    // Animasi hitung naik yang dioptimalkan (durasi 400ms, 8 langkah)
    const duration = 400; // ms
    const steps = 8;
    const stepTime = duration / steps;
    let step = 0;

    const interval = setInterval(() => {
      step++;
      setAnimateCounts({
        total: Math.min(Math.round((totalReq / steps) * step), totalReq),
        progress: Math.min(Math.round((inProgressReq / steps) * step), inProgressReq),
        waiting: Math.min(Math.round((waitingReq / steps) * step), waitingReq),
        done: Math.min(Math.round((doneReq / steps) * step), doneReq),
      });

      if (step >= steps) {
        clearInterval(interval);
      }
    }, stepTime);

    return () => clearInterval(interval);
  }, [totalReq, inProgressReq, waitingReq, doneReq]);

  // Quick action options
  const quickActions = [
    {
      title: "Ajukan Permintaan Data",
      desc: "Ekspor data mentah, kueri SQL kustom, atau tabel database.",
      color: "var(--green-primary)",
      bgColor: "#E8F8F2",
      icon: Database,
      category: "Data Request"
    },
    {
      title: "Laporkan Bug",
      desc: "Laporkan error, masalah tampilan UI, atau halaman rusak pada situs web.",
      color: "#EF4444",
      bgColor: "#FEF2F2",
      icon: Bug,
      category: "Bug Report"
    },
    {
      title: "Ajukan Fitur Web",
      desc: "Minta fitur baru, perubahan halaman, atau integrasi desain.",
      color: "#3B82F6",
      bgColor: "#EFF6FF",
      icon: Layout,
      category: "Website Feature"
    }
  ];

  // Helper to format date
  const formatDate = (dateStr) => {
    if (!dateStr || dateStr === "Belum Ditentukan") return "Belum Ditentukan";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "Belum Ditentukan";
    return date.toLocaleDateString("id-ID", { month: "short", day: "numeric" });
  };

  // Helper for status badge
  const getStatusBadge = (status) => {
    let bg = "#F3F4F6";
    let color = "#374151";
    let pulseClass = "";

    switch(status) {
      case "Open":
        bg = "#E8F8F2";
        color = "#0d6e4f";
        break;
      case "In Review":
        bg = "#FFF7E0";
        color = "#92400e";
        break;
      case "In Progress":
        bg = "#E8F8F2";
        color = "var(--green-primary)";
        pulseClass = "pulse-green";
        break;
      case "Waiting for Info":
        bg = "#FEF3C7";
        color = "#92400e";
        pulseClass = "pulse-warning";
        break;
      case "Done":
        bg = "#F0FDF4";
        color = "#166534";
        break;
      case "Cancelled":
        bg = "#F9FAFB";
        color = "#6B7280";
        break;
    }

    return (
      <span style={{ 
        display: "inline-flex", 
        alignItems: "center", 
        gap: "6px",
        backgroundColor: bg, 
        color: color,
        padding: "4px 10px",
        borderRadius: "var(--radius-full)",
        fontSize: "12px",
        fontWeight: 600
      }}>
        <span className={pulseClass} style={{
          width: "6px",
          height: "6px",
          borderRadius: "50%",
          backgroundColor: status === "In Review" ? "#FFC232" : status === "Waiting for Info" ? "#F59E0B" : status === "Done" ? "#22c55e" : status === "Cancelled" ? "#D1D5DB" : "var(--green-primary)"
        }} />
        {getStatusIndo(status)}
      </span>
    );
  };

  // Helper for priority badge
  const getPriorityBadge = (priorityCode) => {
    let bg = "var(--bg-surface)";
    let color = "var(--text-muted)";
    let label = priorityCode;
    if (priorityCode === "PENDING") {
      label = "PENDING";
    }
    switch (priorityCode) {
      case "P1":
        bg = "#FEF2F2";
        color = "#EF4444";
        break;
      case "P2":
        bg = "#FFF7E0";
        color = "#D97706";
        break;
      case "P3":
        bg = "#E8F8F2";
        color = "#0d6e4f";
        break;
      case "P4":
        bg = "var(--bg-surface)";
        color = "var(--text-muted)";
        label = "P4";
        break;
    }
    return (
      <span style={{
        backgroundColor: bg,
        color: color,
        padding: "2px 6px",
        borderRadius: "var(--radius-sm)",
        fontFamily: "var(--font-mono)",
        fontSize: "11px",
        fontWeight: 600
      }}>
        {label}
      </span>
    );
  };

  const getCategoryIcon = (category) => {
    if (category.includes("Data")) return <Database size={14} />;
    if (category.includes("Bug")) return <Bug size={14} />;
    if (category.includes("Feature")) return <Layout size={14} />;
    if (category.includes("Consultation")) return <HelpCircle size={14} />;
    if (category.includes("Access")) return <KeyRound size={14} />;
    return <FileText size={14} />;
  };

  return (
    <div style={containerStyle}>

      {/* Stats Cards Row */}
      <div style={statsGridStyle}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} style={statCardStyle}>
          <div style={statCardHeader}>
            <span style={{ color: "var(--text-muted)", fontSize: "13px", fontWeight: 600 }}>Total Permintaan</span>
            <FileText size={20} color="var(--text-muted)" />
          </div>
          <div style={statValStyle}>{animateCounts.total}</div>
          <div style={{ ...statSubText, color: "var(--green-primary)" }}>Riwayat aktif</div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={statCardStyle}>
          <div style={statCardHeader}>
            <span style={{ color: "var(--text-muted)", fontSize: "13px", fontWeight: 600 }}>Sedang Diproses</span>
            <Play size={20} color="var(--green-primary)" />
          </div>
          <div style={{ ...statValStyle, color: "var(--green-primary)" }}>{animateCounts.progress}</div>
          <div style={statSubText}>Sedang dikerjakan</div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={statCardStyle}>
          <div style={statCardHeader}>
            <span style={{ color: "var(--text-muted)", fontSize: "13px", fontWeight: 600 }}>Menunggu Info</span>
            <Clock size={20} color="#F59E0B" />
          </div>
          <div style={{ ...statValStyle, color: "#D97706" }}>{animateCounts.waiting}</div>
          <div style={{ ...statSubText, color: "#D97706", fontWeight: 600 }}>Perlu tindakan 🕐</div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={statCardStyle}>
          <div style={statCardHeader}>
            <span style={{ color: "var(--text-muted)", fontSize: "13px", fontWeight: 600 }}>Tiket Selesai</span>
            <CheckCircle2 size={20} color="var(--green-primary)" />
          </div>
          <div style={statValStyle}>{animateCounts.done}</div>
          <div style={{ ...statSubText, color: "var(--green-primary)" }}>✓ Tiket diselesaikan</div>
        </motion.div>
      </div>

      {/* Quick Action Section — hanya tampil di Beranda */}
      <div style={{ marginTop: "32px", display: showAll ? "block" : "none" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "16px" }}>Pintasan Cepat</h2>
        <div style={actionsGridStyle}>
          {quickActions.map((action, idx) => {
            const IconComp = action.icon;
            return (
              <motion.div
                key={idx}
                onClick={() => onNewRequest(action.category)}
                whileHover={{ y: -3, boxShadow: "var(--shadow-2)" }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                style={{ ...actionCardStyle, borderTop: `4px solid ${action.color}` }}
              >
                <div style={{ ...actionIconWrapper, backgroundColor: action.bgColor }}>
                  <IconComp size={20} color={action.color} />
                </div>
                <div style={{ textAlign: "left" }}>
                  <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "4px" }}>{action.title}</h3>
                  <p style={{ color: "var(--text-muted)", fontSize: "13px", lineHeight: 1.4 }}>{action.desc}</p>
                </div>
                <ArrowRight size={16} color="var(--text-muted)" style={actionArrowStyle} />
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Recent Tickets Table Section */}
      <div style={{ marginTop: "36px", marginBottom: "40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <div>
            <h2 style={{ fontSize: "18px", fontWeight: 700 }}>{tableTitle}</h2>
            <span style={{ fontSize: "13px", color: "var(--text-muted)", fontWeight: 500 }}>
              Menampilkan {myTickets.length} tiket
            </span>
          </div>
          {!isAssignee && (
            <button onClick={() => onNewRequest()} style={ctaButtonStyle} className="btn-spring">
              <PlusCircle size={16} />
              <span>Ajukan Tiket</span>
            </button>
          )}
        </div>

        <div style={tableCardStyle}>
          {myTickets.length === 0 ? (
            <div style={emptyStateStyle}>
              <FileText size={48} color="var(--text-muted)" style={{ opacity: 0.4, marginBottom: "16px" }} />
              <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "6px" }}>
                {showAll ? "Belum ada tiket masuk" : isAssignee ? "Tidak ada tiket ditugaskan" : "Belum ada permintaan"}
              </h3>
              <p style={{ color: "var(--text-muted)", fontSize: "14px", maxWidth: "320px", margin: "0 auto 20px" }}>
                {showAll
                  ? "Belum ada tiket yang diajukan oleh siapapun di sistem ini."
                  : isAssignee
                    ? "Anda tidak memiliki tiket yang ditugaskan saat ini."
                    : "Anda belum mengajukan tiket apa pun. Buat tiket pertama Anda untuk memulai!"}
              </p>
              {!isAssignee && (
                <button
                  onClick={() => onNewRequest()}
                  style={ctaButtonStyle}
                  className="btn-spring"
                >
                  <PlusCircle size={16} />
                  <span>Ajukan Tiket Pertama</span>
                </button>
              )}
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={tableStyle}>
                <thead>
                  <tr style={tableHeaderRowStyle}>
                    <th style={{ ...thStyle, width: "100px" }}>ID</th>
                    <th style={{ ...thStyle, width: "160px" }}>Kategori</th>
                    <th style={thStyle}>Judul</th>
                    <th style={{ ...thStyle, width: "140px" }}>Status</th>
                    <th style={{ ...thStyle, width: "120px" }}>Pelaksana</th>
                    <th style={{ ...thStyle, width: "120px" }}>Tenggat Waktu</th>
                    <th style={{ ...thStyle, width: "100px", textAlign: "right" }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTickets.map((ticket, idx) => {
                    const isOverdue = ticket.deadline && ticket.deadline !== "Belum Ditentukan" && new Date(ticket.deadline) < new Date() && ticket.status !== "Done" && ticket.status !== "Cancelled";
                    
                    return (
                      <motion.tr
                        key={ticket.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.03 }}
                        onClick={() => onViewTicket(ticket.id)}
                        style={{
                          ...tableRowStyle,
                          backgroundColor: ticket.status === "Waiting for Info" ? "var(--yellow-light)" : isOverdue ? "#FEF2F2" : "transparent"
                        }}
                      >
                        <td style={tdStyle}>
                          <span className="mono" style={{ color: "var(--green-primary)", fontWeight: 700 }}>
                            #{ticket.id}
                          </span>
                        </td>
                        <td style={tdStyle}>
                          <span style={{ 
                            display: "inline-flex", 
                            alignItems: "center", 
                            gap: "6px",
                            fontSize: "12px", 
                            fontWeight: 600,
                            color: "var(--text-primary)"
                          }}>
                            {getCategoryIcon(ticket.category)}
                            {getCategoryIndo(ticket.category)}
                          </span>
                        </td>
                        <td style={{ ...tdStyle, fontWeight: 600 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            {getPriorityBadge(ticket.priorityCode)}
                            <span style={{ 
                                textOverflow: "ellipsis", 
                                overflow: "hidden", 
                                whiteSpace: "nowrap", 
                                maxWidth: "280px" 
                              }}>
                              {ticket.title}
                            </span>
                            {ticket.status === "Waiting for Info" && (
                              <span style={{ fontSize: "11px", backgroundColor: "#F59E0B", color: "white", padding: "1px 5px", borderRadius: "4px", fontWeight: 700 }}>
                                BUTUH RESPONS
                              </span>
                            )}
                            {isOverdue && (
                              <span style={{ fontSize: "11px", backgroundColor: "var(--error)", color: "white", padding: "1px 5px", borderRadius: "4px", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "2px" }} className="pulse-overdue">
                                <ShieldAlert size={10} /> TERLAMBAT
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={tdStyle}>{getStatusBadge(ticket.status)}</td>
                        <td style={tdStyle}>
                          {ticket.assignee ? (
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                              <div style={avatarStyle}>
                                {ticket.assignee.substring(0, 2).toUpperCase()}
                              </div>
                              <span style={{ fontSize: "13px", fontWeight: 500 }}>
                                {ticket.assignee.charAt(0).toUpperCase() + ticket.assignee.slice(1)}
                              </span>
                            </div>
                          ) : (
                            <span style={{ color: "var(--text-muted)", fontStyle: "italic", fontSize: "13px" }}>Belum Ditugaskan</span>
                          )}
                        </td>
                        <td style={{ ...tdStyle, color: isOverdue ? "var(--error)" : "var(--text-primary)", fontWeight: isOverdue ? 700 : 400 }}>
                          {formatDate(ticket.deadline)}
                        </td>
                        <td style={{ ...tdStyle, textAlign: "right" }}>
                          <button style={viewButtonStyle} className="btn-spring">
                            <span>Buka</span>
                            <ArrowRight size={14} />
                          </button>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
          {totalItems > 0 && (
            <div style={paginationRowStyle}>
              <div style={paginationInfoStyle}>
                Menampilkan <strong style={{ color: "var(--text-primary)" }}>{totalItems > 0 ? startIndex + 1 : 0}</strong> - <strong style={{ color: "var(--text-primary)" }}>{endIndex}</strong> dari <strong style={{ color: "var(--text-primary)" }}>{totalItems}</strong> tiket
              </div>
              
              <div style={paginationActionsWrapper}>
                <div style={paginationSelectWrapper}>
                  <span style={{ fontSize: "13px", color: "var(--text-muted)", marginRight: "8px" }}>Baris per Halaman:</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => {
                      setItemsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    style={paginationSelectStyle}
                  >
                    {[5, 10, 25, 50].map((size) => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                </div>
                
                <div style={paginationButtonsStyle}>
                  <button
                    onClick={() => setCurrentPage(1)}
                    disabled={activePage === 1}
                    style={{ ...paginationButtonStyle, opacity: activePage === 1 ? 0.4 : 1, cursor: activePage === 1 ? "not-allowed" : "pointer" }}
                    title="Halaman Pertama"
                  >
                    <ChevronsLeft size={16} />
                  </button>
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={activePage === 1}
                    style={{ ...paginationButtonStyle, opacity: activePage === 1 ? 0.4 : 1, cursor: activePage === 1 ? "not-allowed" : "pointer" }}
                    title="Halaman Sebelumnya"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  
                  <span style={paginationPageIndicatorStyle}>
                    Halaman <strong>{activePage}</strong> dari <strong>{totalPages}</strong>
                  </span>
                  
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={activePage === totalPages}
                    style={{ ...paginationButtonStyle, opacity: activePage === totalPages ? 0.4 : 1, cursor: activePage === totalPages ? "not-allowed" : "pointer" }}
                    title="Halaman Selanjutnya"
                  >
                    <ChevronRight size={16} />
                  </button>
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={activePage === totalPages}
                    style={{ ...paginationButtonStyle, opacity: activePage === totalPages ? 0.4 : 1, cursor: activePage === totalPages ? "not-allowed" : "pointer" }}
                    title="Halaman Terakhir"
                  >
                    <ChevronsRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Styling definitions
const containerStyle = {
  padding: "8px 0px"
};

const ctaButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  backgroundColor: "var(--yellow-accent)",
  color: "var(--text-primary)",
  border: "none",
  borderRadius: "var(--radius-md)",
  padding: "0 18px",
  height: "40px",
  fontWeight: 700,
  fontSize: "14px",
  cursor: "pointer",
  boxShadow: "var(--shadow-1)"
};

const statsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "16px"
};

const statCardStyle = {
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-lg)",
  padding: "20px",
  boxShadow: "var(--shadow-1)",
  border: "1px solid var(--border)",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  minHeight: "120px",
  textAlign: "left"
};

const statCardHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
};

const statValStyle = {
  fontSize: "32px",
  fontWeight: 700,
  marginTop: "8px",
  marginBottom: "4px",
  fontFamily: "var(--font-sans)",
  lineHeight: 1
};

const statSubText = {
  fontSize: "12px",
  color: "var(--text-muted)"
};

const actionsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "16px"
};

const actionCardStyle = {
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-lg)",
  padding: "20px",
  boxShadow: "var(--shadow-1)",
  border: "1px solid var(--border)",
  display: "flex",
  alignItems: "flex-start",
  gap: "16px",
  cursor: "pointer",
  position: "relative",
  overflow: "hidden"
};

const actionIconWrapper = {
  padding: "10px",
  borderRadius: "var(--radius-md)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0
};

const actionArrowStyle = {
  position: "absolute",
  right: "20px",
  top: "20px"
};

const tableCardStyle = {
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-lg)",
  border: "1px solid var(--border)",
  boxShadow: "var(--shadow-1)",
  overflow: "hidden"
};

const emptyStateStyle = {
  padding: "48px 24px",
  textAlign: "center"
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  textAlign: "left"
};

const tableHeaderRowStyle = {
  backgroundColor: "var(--bg-surface)"
};

const thStyle = {
  padding: "16px 20px",
  fontSize: "11px",
  fontWeight: 700,
  color: "var(--text-primary)",
  textTransform: "uppercase",
  letterSpacing: "1px",
  backgroundColor: "var(--bg-surface)",
  borderBottom: "2px solid var(--green-primary)"
};

const tableRowStyle = {
  borderBottom: "1px solid var(--border)",
  cursor: "pointer",
  transition: "background-color var(--transition-fast)"
};

const tdStyle = {
  padding: "14px 20px",
  fontSize: "14px",
  verticalAlign: "middle"
};

const avatarStyle = {
  width: "24px",
  height: "24px",
  borderRadius: "50%",
  backgroundColor: "var(--green-light)",
  color: "var(--green-primary)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "10px",
  fontWeight: 700
};

const viewButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  backgroundColor: "transparent",
  color: "var(--green-primary)",
  border: "none",
  borderRadius: "var(--radius-sm)",
  padding: "4px 8px",
  fontWeight: 600,
  fontSize: "13px",
  cursor: "pointer"
};

const paginationRowStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "16px 20px",
  backgroundColor: "var(--bg-surface)",
  borderTop: "1.5px solid var(--border)",
  flexWrap: "wrap",
  gap: "12px"
};

const paginationInfoStyle = {
  fontSize: "13px",
  color: "var(--text-muted)",
  fontWeight: 500
};

const paginationActionsWrapper = {
  display: "flex",
  alignItems: "center",
  gap: "24px",
  flexWrap: "wrap"
};

const paginationSelectWrapper = {
  display: "flex",
  alignItems: "center"
};

const paginationSelectStyle = {
  padding: "4px 8px",
  borderRadius: "var(--radius-sm)",
  border: "1px solid var(--border)",
  backgroundColor: "var(--bg-white)",
  color: "var(--text-primary)",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  outline: "none"
};

const paginationButtonsStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px"
};

const paginationButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: "30px",
  height: "30px",
  borderRadius: "var(--radius-sm)",
  border: "1px solid var(--border)",
  backgroundColor: "var(--bg-white)",
  color: "var(--text-muted)",
  cursor: "pointer",
  transition: "all 0.15s ease",
  outline: "none"
};

const paginationPageIndicatorStyle = {
  fontSize: "13px",
  color: "var(--text-muted)",
  margin: "0 4px",
  fontWeight: 500
};
