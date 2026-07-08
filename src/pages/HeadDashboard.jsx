import React, { useContext, useState } from "react";
import { AppContext, getStatusIndo, getRoleIndo } from "../context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, ShieldAlert, Award, FileText, CheckCircle2, 
  ArrowRight, Search, Calendar, ChevronDown, Check,
  AlertTriangle, Filter, MoreHorizontal, UserPlus, ClipboardList, X
} from "lucide-react";

export default function HeadDashboard({ onViewTicket, searchQuery = "", setSearchQuery }) {
  const {
    tickets, assignTicket, updateTicketStatus, profiles, addToast, updateTicketPriority, updateTicketDeadline
  } = useContext(AppContext);

  const [activeTab, setActiveTab] = useState("all");
  const [selectedCards, setSelectedCards] = useState([]);
  const [activeContextMenu, setActiveContextMenu] = useState(null);
  const [showAssignDropdown, setShowAssignDropdown] = useState(null);

  // Assignees = hanya Tim WebDev dan Tim Data
  const assignees = profiles.filter(p => p.role === "Assignee (WebDev)" || p.role === "Assignee (Data)");

  // Helper cari profile berdasarkan UUID
  const getProfile = (id) => profiles.find(p => p.id === id);

  const triageTicket = showAssignDropdown ? tickets.find(t => t.id === showAssignDropdown) : null;

  // Drag & Drop States
  const [draggingId, setDraggingId] = useState(null);

  // Helper to check if deadline is overdue
  const isTicketOverdue = (ticket) => {
    if (!ticket.deadline || ticket.deadline === "Belum Ditentukan") return false;
    const deadlineDate = new Date(ticket.deadline);
    if (isNaN(deadlineDate.getTime())) return false;
    return deadlineDate < new Date() && ticket.status !== "Done" && ticket.status !== "Cancelled";
  };

  // Filtered Tickets based on Tab & Search Query
  const filteredTickets = tickets.filter((t) => {
    const matchesTab = 
      activeTab === "all" || 
      (activeTab === "webdev" && t.subteam === "Tim WebDev") || 
      (activeTab === "data" && t.subteam === "Tim Data");

    const matchesSearch = 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const getWorkload = (uuid) =>
    tickets.filter(t => t.assignee === uuid && t.status !== "Done" && t.status !== "Cancelled").length;

  // Visual Category Mapper
  const getCategoryIndo = (cat) => {
    const catMap = {
      "Website Feature": "Fitur Website",
      "Bug Report": "Laporan Bug",
      "Dev Task / Integration": "Tugas Pengembang / Integrasi",
      "Data Request": "Permintaan Data",
      "Dashboard & Report": "Dasbor & Laporan",
      "Pipeline / ETL": "Saluran Data / ETL"
    };
    return catMap[cat] || cat;
  };

  // Helper for priority badge rendering
  const getPriorityBadge = (priorityCode) => {
    let bg = "var(--bg-surface)";
    let color = "var(--text-muted)";
    let label = "Belum Ditentukan";
    switch (priorityCode) {
      case "P1":
        bg = "#FEF2F2";
        color = "#EF4444";
        label = "P1";
        break;
      case "P2":
        bg = "#FFF7E0";
        color = "#D97706";
        label = "P2";
        break;
      case "P3":
        bg = "#E8F8F2";
        color = "#0d6e4f";
        label = "P3";
        break;
      case "P4":
        bg = "var(--bg-surface)";
        color = "var(--text-muted)";
        label = "P4";
        break;
      default:
        bg = "var(--bg-surface)";
        color = "var(--text-muted)";
        label = "Belum Ditentukan";
    }
    return (
      <span style={{
        backgroundColor: bg,
        color: color,
        padding: "2px 6px",
        borderRadius: "var(--radius-sm)",
        fontSize: "11px",
        fontWeight: 700,
        fontFamily: "var(--font-sans)"
      }}>
        {label}
      </span>
    );
  };

  // Status columns
  const columns = [
    { id: "Open", title: "Backlog / Terbuka" },
    { id: "In Review", title: "Dalam Tinjauan" },
    { id: "In Progress", title: "Sedang Dikerjakan" },
    { id: "Done", title: "Selesai" }
  ];

  // Drag & Drop Handlers
  const handleDragStart = (e, ticketId) => {
    setDraggingId(ticketId);
    e.dataTransfer.setData("text/plain", ticketId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    const ticketId = e.dataTransfer.getData("text/plain") || draggingId;
    if (ticketId) {
      updateTicketStatus(ticketId, targetStatus);
      setDraggingId(null);
    }
  };

  // Bulk Actions
  const toggleSelectCard = (ticketId) => {
    setSelectedCards(prev => 
      prev.includes(ticketId) ? prev.filter(id => id !== ticketId) : [...prev, ticketId]
    );
  };

  const handleBulkAssign = (assigneeUUID) => {
    selectedCards.forEach(id => assignTicket(id, assigneeUUID));
    const p = getProfile(assigneeUUID);
    addToast("Pembaruan Massal", `Berhasil menugaskan ${selectedCards.length} tiket kepada ${p?.name || ""}`, "success");
    setSelectedCards([]);
  };

  const handleBulkStatus = (status) => {
    selectedCards.forEach(id => {
      updateTicketStatus(id, status);
    });
    addToast("Pembaruan Massal", `Berhasil mengubah status ${selectedCards.length} tiket menjadi ${getStatusIndo(status)}`, "success");
    setSelectedCards([]);
  };

  const formatDate = (dateStr) => {
    if (!dateStr || dateStr === "Belum Ditentukan") return "Belum Ditentukan";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "Belum Ditentukan";
    return date.toLocaleDateString("id-ID", { month: "short", day: "numeric" });
  };

  return (
    <div style={containerStyle}>
      {/* Top Header Command Center */}
      <div style={headerStyle}>
        <div style={{ textAlign: "left" }}>
          <h1 style={{ fontWeight: 700, fontSize: "28px", display: "flex", alignItems: "center", gap: "10px" }}>
            Pusat Komando Triase <ClipboardList size={26} color="var(--green-primary)" />
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "14px", marginTop: "4px" }}>
            Tinjau antrean backlog, kelola beban kerja pengembang, dan pindahkan status tiket dengan seret-dan-lepas.
          </p>
        </div>

        {/* Global search */}
        <div style={searchWrapperStyle}>
          <Search size={16} color="var(--text-muted)" style={searchIconStyle} />
          <input
            type="text"
            placeholder="Cari tiket berdasarkan ID, judul, atau kategori..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={searchInputStyle}
          />
        </div>
      </div>

      {/* Tab Navigation & Metrics Summary */}
      <div style={controlsRowStyle}>
        <div style={tabsStyle}>
          <button 
            onClick={() => setActiveTab("all")} 
            style={{
              ...tabBtnStyle,
              backgroundColor: activeTab === "all" ? "var(--green-primary)" : "transparent",
              color: activeTab === "all" ? "white" : "var(--text-muted)",
              fontWeight: activeTab === "all" ? 700 : 500
            }}
          >
            Semua Sub-Tim
          </button>
          <button 
            onClick={() => setActiveTab("webdev")} 
            style={{
              ...tabBtnStyle,
              backgroundColor: activeTab === "webdev" ? "var(--green-primary)" : "transparent",
              color: activeTab === "webdev" ? "white" : "var(--text-muted)",
              fontWeight: activeTab === "webdev" ? 700 : 500
            }}
          >
            Tim WebDev
          </button>
          <button 
            onClick={() => setActiveTab("data")} 
            style={{
              ...tabBtnStyle,
              backgroundColor: activeTab === "data" ? "var(--green-primary)" : "transparent",
              color: activeTab === "data" ? "white" : "var(--text-muted)",
              fontWeight: activeTab === "data" ? 700 : 500
            }}
          >
            Tim Data
          </button>
        </div>

        {/* Metrics Row */}
        <div style={metricsRowStyle}>
          <span style={{ ...metricChipStyle, backgroundColor: "#FEF2F2", color: "#EF4444" }}>
            ● {tickets.filter(t => !t.assignee && t.status !== "Done" && t.status !== "Cancelled").length} Belum Ditugaskan
          </span>
          <span style={{ ...metricChipStyle, backgroundColor: "#FFF7E0", color: "#D97706" }}>
            ● {tickets.filter(t => isTicketOverdue(t)).length} Terlewat
          </span>
          <span style={{ ...metricChipStyle, backgroundColor: "var(--green-light)", color: "var(--green-primary)" }}>
            ● {tickets.filter(t => t.status === "In Progress").length} Aktif
          </span>
        </div>
      </div>

      {/* Bulk Action Panel Overlay (Triggers when checkboxed) */}
      {selectedCards.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} style={bulkPanelStyle}>
          <span style={{ fontWeight: 700, fontSize: "14px", color: "var(--green-dark)" }}>
            {selectedCards.length} tiket terpilih
          </span>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <div style={dropdownContainerStyle} className="bulk-dropdown-assign">
              <button style={bulkActionBtn}>Tugaskan ke...</button>
              <div style={dropdownListStyle} className="bulk-dropdown-menu">
                {assignees.map(p => (
                  <button key={p.id} onClick={() => handleBulkAssign(p.id)} style={dropdownItemBtn}>
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={dropdownContainerStyle} className="bulk-dropdown-status">
              <button style={bulkActionBtn}>Pindahkan ke...</button>
              <div style={dropdownListStyle} className="bulk-dropdown-menu">
                {["Open", "In Review", "In Progress", "Done"].map(st => (
                  <button key={st} onClick={() => handleBulkStatus(st)} style={dropdownItemBtn}>
                    {getStatusIndo(st)}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={() => setSelectedCards([])} style={{ ...bulkActionBtn, backgroundColor: "transparent", color: "var(--text-muted)" }}>
              Bersihkan
            </button>
          </div>
        </motion.div>
      )}

      {/* Main Grid: Workload (Left) & Kanban Board (Right) */}
      <div style={gridStyle}>
        
        {/* LEFT COLUMN: Team Workload indicators */}
        <div style={workloadPanelStyle}>
          <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            <Users size={16} color="var(--green-primary)" /> Beban Kerja Tim
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {assignees.length === 0 && (
              <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>Memuat data tim...</p>
            )}
            {assignees.map((p) => {
              const count = getWorkload(p.id);
              const isOverloaded = count >= 4;
              const fillPct = Math.min((count / 5) * 100, 100);
              return (
                <div key={p.id} style={workloadItemStyle}>
                  <div style={workloadHeaderStyle}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={avatarStyle}>
                        {(p.avatar || p.name?.substring(0, 2) || "??").toUpperCase()}
                      </div>
                      <div style={{ textAlign: "left" }}>
                        <span style={{ fontSize: "13.5px", fontWeight: 700 }}>{p.name}</span>
                        <span style={{ fontSize: "11px", color: "var(--text-muted)", display: "block" }}>
                          {p.role?.includes("WebDev") ? "Pengembang Web" : "Spesialis Data"}
                        </span>
                      </div>
                    </div>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: isOverloaded ? "var(--error)" : "var(--green-primary)" }}>
                      {count}/5 tiket {isOverloaded && "⚠️ PENUH"}
                    </span>
                  </div>
                  <div style={barBgStyle}>
                    <div style={{ ...barFillStyle, width: `${fillPct}%`, backgroundColor: isOverloaded ? "var(--error)" : fillPct > 60 ? "var(--warning)" : "var(--green-primary)" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Kanban board columns */}
        <div style={kanbanGridStyle}>
          {columns.map((col) => {
            // Get tickets for this column status
            const colTickets = filteredTickets.filter(t => t.status === col.id);

            return (
              <div 
                key={col.id} 
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col.id)}
                style={kanbanColStyle}
              >
                <div style={colHeaderStyle}>
                  <span style={{ fontWeight: 700, fontSize: "14px" }}>{col.title}</span>
                  <span style={colBadgeStyle}>{colTickets.length}</span>
                </div>

                <div style={colCardsWrapper}>
                  {colTickets.map((ticket) => {
                    const isOverdue = isTicketOverdue(ticket);
                    const isSelected = selectedCards.includes(ticket.id);

                    return (
                      <motion.div
                        key={ticket.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, ticket.id)}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.12 }}
                        style={{
                          ...ticketCardStyle,
                          borderLeft: `4px solid ${ticket.subteam === "Tim WebDev" ? "#3B82F6" : "var(--green-primary)"}`,
                          border: isSelected ? "1.5px solid var(--green-primary)" : "1px solid var(--border)",
                          backgroundColor: isTicketOverdue(ticket) ? "#FEF2F2" : ticket.status === "Waiting for Info" ? "var(--yellow-light)" : "var(--bg-white)"
                        }}
                      >
                        {/* Selector checkbox */}
                        <div style={cardHeaderStyle}>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelectCard(ticket.id)}
                              style={{ width: "14px", height: "14px", accentColor: "var(--green-primary)" }}
                            />
                            <span className="mono" style={{ color: "var(--green-primary)", fontWeight: 700, fontSize: "12px" }}>
                              #{ticket.id}
                            </span>
                          </div>

                          <div style={{ position: "relative" }}>
                            <button 
                              onClick={() => setShowAssignDropdown(ticket.id)}
                              style={{ backgroundColor: "transparent", border: "none", cursor: "pointer", color: "var(--text-muted)" }}
                            >
                              <MoreHorizontal size={14} />
                            </button>
                          </div>
                        </div>

                        {/* Title click directs to details page */}
                        <h4 
                          onClick={() => onViewTicket(ticket.id)}
                          style={cardTitleStyle}
                        >
                          {ticket.title}
                        </h4>

                        <div style={cardMetaStyle}>
                          <span style={cardTagStyle}>{getCategoryIndo(ticket.category)}</span>
                          {getPriorityBadge(ticket.priorityCode)}
                        </div>

                        {/* Footer card metrics */}
                        <div style={cardFooterStyle}>
                          <span style={{ 
                            fontSize: "11px", 
                            color: isOverdue ? "var(--error)" : "var(--text-muted)",
                            fontWeight: isOverdue ? 700 : 500,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "3px"
                          }}>
                            <Calendar size={10} />
                            {formatDate(ticket.deadline)}
                            {isOverdue && " ⚠️"}
                          </span>

                          {ticket.assignee ? (
                            <span style={{ fontSize: "11px", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "4px" }}>
                              <div style={smallAvatarStyle}>
                                {(getProfile(ticket.assignee)?.avatar || getProfile(ticket.assignee)?.name?.substring(0, 2) || "?").toUpperCase()}
                              </div>
                              {getProfile(ticket.assignee)?.name || "—"}
                            </span>
                          ) : (
                            <button 
                              onClick={() => setShowAssignDropdown(ticket.id)}
                              style={quickAssignBtnStyle}
                              className="btn-spring"
                            >
                              <UserPlus size={10} />
                              <span>Tugaskan</span>
                            </button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
        {/* Triage Modal Overlay */}
        <AnimatePresence>
          {triageTicket && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAssignDropdown(null)}
              style={modalBackdropStyle}
            >
              <motion.div
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                transition={{ type: "spring", damping: 25, stiffness: 350 }}
                onClick={(e) => e.stopPropagation()}
                style={modalContentStyle}
              >
                {/* Header */}
                <div style={modalHeaderStyle}>
                  <div style={{ textAlign: "left" }}>
                    <span className="mono" style={{ color: "var(--green-primary)", fontWeight: 800, fontSize: "11px", letterSpacing: "1px" }}>
                      TRIASE & ATUR TIKET
                    </span>
                    <h3 style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px", color: "var(--text-primary)", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap", maxWidth: "420px" }}>
                      #{triageTicket.id}: {triageTicket.title}
                    </h3>
                  </div>
                  <button 
                    onClick={() => setShowAssignDropdown(null)}
                    style={modalCloseBtnStyle}
                    className="btn-spring"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Body */}
                <div style={modalBodyStyle}>
                  
                  {/* 1. Assignee Selection */}
                  <div style={modalSectionStyle}>
                    <label style={modalLabelStyle}>
                      <Users size={14} color="var(--green-primary)" />
                      <span>Pelaksana (Assignee)</span>
                    </label>
                    <div style={assigneeGridStyle}>
                      {assignees.map(p => {
                        const isCurrent = triageTicket.assignee === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => assignTicket(triageTicket.id, p.id)}
                            style={{
                              ...assigneeBtnStyle,
                              backgroundColor: isCurrent ? "var(--green-light)" : "var(--bg-surface)",
                              color: isCurrent ? "var(--green-primary)" : "var(--text-primary)",
                              borderColor: isCurrent ? "var(--green-primary)" : "var(--border)",
                              fontWeight: isCurrent ? 700 : 500
                            }}
                            className="btn-spring"
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                              <div style={{
                                ...avatarStyle,
                                backgroundColor: isCurrent ? "var(--green-primary)" : "var(--border)",
                                color: isCurrent ? "var(--bg-white)" : "var(--text-muted)",
                                width: "22px", height: "22px", fontSize: "10px", flexShrink: 0
                              }}>
                                {(p.avatar || p.name?.substring(0, 2) || "?").toUpperCase()}
                              </div>
                              <div style={{ textAlign: "left" }}>
                                <div style={{ fontSize: "12px", fontWeight: 600 }}>{p.name}</div>
                                <div style={{ fontSize: "9px", color: "var(--text-muted)" }}>
                                  {p.role?.includes("Data") ? "Tim Data" : "Tim WebDev"} • {getWorkload(p.id)} aktif
                                </div>
                              </div>
                            </div>
                            {isCurrent && <Check size={14} color="var(--green-primary)" />}
                          </button>
                        );
                      })}
                    </div>
                    {triageTicket.assignee && (
                      <button
                        type="button"
                        onClick={() => assignTicket(triageTicket.id, null)}
                        style={modalDeassignBtnStyle}
                        className="btn-spring"
                      >
                        Batal Tugaskan Pelaksana
                      </button>
                    )}
                  </div>

                  {/* 2. Priority Selection */}
                  <div style={modalSectionStyle}>
                    <label style={modalLabelStyle}>
                      <ShieldAlert size={14} color="var(--green-primary)" />
                      <span>Skala Prioritas</span>
                    </label>
                    <div style={priorityGridStyle}>
                      {[
                        { code: "P1", text: "P1 · Kritis", color: "#EF4444", bg: "#FEF2F2", desc: "Kritis" },
                        { code: "P2", text: "P2 · Tinggi", color: "#D97706", bg: "#FFF7E0", desc: "Tinggi" },
                        { code: "P3", text: "P3 · Sedang", color: "#0d6e4f", bg: "#E8F8F2", desc: "Sedang" },
                        { code: "P4", text: "P4 · Rendah", color: "var(--text-muted)", bg: "var(--bg-surface)", desc: "Rendah" }
                      ].map(p => {
                        const isCurrent = triageTicket.priorityCode === p.code;
                        return (
                          <button
                            key={p.code}
                            type="button"
                            onClick={() => updateTicketPriority(triageTicket.id, p.text, p.code)}
                            style={{
                              ...priorityBtnStyle,
                              backgroundColor: isCurrent ? p.bg : "var(--bg-surface)",
                              color: isCurrent ? p.color : "var(--text-primary)",
                              borderColor: isCurrent ? p.color : "var(--border)",
                              fontWeight: isCurrent ? 700 : 500
                            }}
                            className="btn-spring"
                          >
                            <span style={{ fontSize: "14px", fontWeight: 800 }}>{p.code}</span>
                            <span style={{ fontSize: "9px", color: isCurrent ? p.color : "var(--text-muted)", fontWeight: 600 }}>{p.desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Target Deadline Selection */}
                  <div style={modalSectionStyle}>
                    <label style={modalLabelStyle}>
                      <Calendar size={14} color="var(--green-primary)" />
                      <span>Tenggat Waktu Target</span>
                    </label>
                    <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                      <input
                        type="date"
                        value={triageTicket.deadline || ""}
                        onChange={(e) => updateTicketDeadline(triageTicket.id, e.target.value)}
                        style={modalDateInputStyle}
                      />
                      {triageTicket.deadline && (
                        <button
                          type="button"
                          onClick={() => updateTicketDeadline(triageTicket.id, null)}
                          style={{
                            ...modalDeassignBtnStyle,
                            color: "var(--text-muted)",
                            border: "1px solid var(--border)",
                            padding: "6px 12px",
                            borderRadius: "var(--radius-sm)",
                            fontSize: "12px"
                          }}
                          className="btn-spring"
                        >
                          Hapus Tenggat
                        </button>
                      )}
                    </div>
                    <span className="caption" style={{ display: "block", marginTop: "4px", color: "var(--text-muted)" }}>
                      {triageTicket.deadline ? `Target pengerjaan tiket ini dijadwalkan selesai pada ${formatDate(triageTicket.deadline)}.` : "Belum ada tenggat waktu target yang ditentukan oleh Kepala Tim."}
                    </span>
                  </div>

                </div>

                {/* Footer */}
                <div style={modalFooterStyle}>
                  <button
                    type="button"
                    onClick={() => setShowAssignDropdown(null)}
                    style={modalCloseConfirmBtnStyle}
                    className="btn-spring"
                  >
                    Simpan & Selesai
                  </button>
                </div>

              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
  );
}

// Styling definitions
const containerStyle = {
  padding: "8px 0px"
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "24px",
  flexWrap: "wrap",
  gap: "16px"
};

const searchWrapperStyle = {
  position: "relative",
  display: "flex",
  alignItems: "center",
  width: "300px"
};

const searchIconStyle = {
  position: "absolute",
  left: "14px"
};

const searchInputStyle = {
  width: "100%",
  paddingLeft: "42px",
  height: "40px",
  borderRadius: "var(--radius-md)"
};

const controlsRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "28px"
};

const tabsStyle = {
  display: "flex",
  backgroundColor: "var(--bg-white)",
  border: "1px solid var(--border)",
  padding: "4px",
  borderRadius: "var(--radius-md)"
};

const tabBtnStyle = {
  border: "none",
  padding: "6px 14px",
  fontSize: "13px",
  borderRadius: "var(--radius-sm)",
  cursor: "pointer",
  transition: "all var(--transition-fast)"
};

const metricsRowStyle = {
  display: "flex",
  gap: "10px"
};

const metricChipStyle = {
  fontSize: "12px",
  fontWeight: 600,
  padding: "4px 10px",
  borderRadius: "var(--radius-full)"
};

const bulkPanelStyle = {
  backgroundColor: "var(--green-light)",
  border: "1px solid #BBF7D0",
  borderRadius: "var(--radius-md)",
  padding: "12px 20px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "20px"
};

const bulkActionBtn = {
  backgroundColor: "var(--bg-white)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-sm)",
  padding: "6px 12px",
  fontSize: "12px",
  fontWeight: 600,
  cursor: "pointer"
};

const dropdownContainerStyle = {
  position: "relative",
  display: "inline-block"
};

const dropdownListStyle = {
  display: "none",
  position: "absolute",
  top: "100%",
  left: 0,
  backgroundColor: "var(--bg-white)",
  minWidth: "140px",
  boxShadow: "var(--shadow-2)",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--border)",
  zIndex: 10,
  padding: "4px 0"
};

// CSS hover mechanism for simplified dropdown
const inCardDropdownStyle = {
  position: "absolute",
  top: "100%",
  right: 0,
  backgroundColor: "var(--bg-white)",
  width: "290px",
  boxShadow: "var(--shadow-2)",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--border)",
  zIndex: 10,
  padding: "8px 12px",
  textAlign: "left",
  display: "flex",
  flexDirection: "column",
  gap: "10px"
};

const dropdownItemBtn = {
  display: "block",
  width: "100%",
  border: "none",
  backgroundColor: "transparent",
  padding: "8px 12px",
  fontSize: "12.5px",
  textAlign: "left",
  cursor: "pointer"
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "1fr 3fr",
  gap: "20px"
};

const workloadPanelStyle = {
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-lg)",
  padding: "20px",
  border: "1px solid var(--border)",
  boxShadow: "var(--shadow-1)",
  height: "fit-content"
};

const workloadItemStyle = {
  borderBottom: "1px solid var(--border)",
  paddingBottom: "16px"
};

const workloadHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "10px"
};

const avatarStyle = {
  width: "30px",
  height: "30px",
  borderRadius: "50%",
  backgroundColor: "var(--green-light)",
  color: "var(--green-primary)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "12px",
  fontWeight: 700
};

const smallAvatarStyle = {
  width: "18px",
  height: "18px",
  borderRadius: "50%",
  backgroundColor: "var(--green-light)",
  color: "var(--green-primary)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "9px",
  fontWeight: 700
};

const barBgStyle = {
  width: "100%",
  height: "6px",
  backgroundColor: "var(--bg-surface)",
  borderRadius: "var(--radius-full)",
  overflow: "hidden"
};

const barFillStyle = {
  height: "100%",
  borderRadius: "var(--radius-full)",
  transition: "width 0.6s cubic-bezier(0.4, 0, 0.2, 1)"
};

const kanbanGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(4, 1fr)",
  gap: "14px"
};

const kanbanColStyle = {
  backgroundColor: "var(--bg-surface)",
  borderRadius: "var(--radius-lg)",
  padding: "14px",
  border: "1.5px solid var(--border)",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  minHeight: "520px"
};

const colHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  paddingBottom: "8px",
  borderBottom: "2px solid var(--border)"
};

const colBadgeStyle = {
  fontSize: "11px",
  fontWeight: 700,
  backgroundColor: "var(--border)",
  padding: "2px 8px",
  borderRadius: "var(--radius-full)"
};

const colCardsWrapper = {
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  flexGrow: 1,
  overflowY: "auto"
};

const ticketCardStyle = {
  borderRadius: "var(--radius-md)",
  padding: "12px 14px",
  boxShadow: "var(--shadow-1)",
  cursor: "grab",
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  transition: "all var(--transition-fast)"
};

const cardHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
};

const cardTitleStyle = {
  fontSize: "13px",
  fontWeight: 700,
  textAlign: "left",
  lineHeight: 1.4,
  cursor: "pointer",
  color: "var(--text-primary)"
};

const cardMetaStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
};

const cardTagStyle = {
  fontSize: "11px",
  fontWeight: 600,
  backgroundColor: "var(--bg-surface)",
  color: "var(--text-muted)",
  padding: "2px 6px",
  borderRadius: "4px"
};

const cardFooterStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  borderTop: "1px solid var(--border)",
  paddingTop: "8px"
};

const quickAssignBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "4px",
  backgroundColor: "var(--green-light)",
  color: "var(--green-primary)",
  border: "none",
  borderRadius: "4px",
  padding: "2px 6px",
  fontSize: "10px",
  fontWeight: 700,
  cursor: "pointer"
};

// Responsive Centered Triage Modal Styles
const modalBackdropStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  backgroundColor: "rgba(15, 23, 42, 0.4)",
  backdropFilter: "blur(8px)",
  zIndex: 9999,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "16px",
  boxSizing: "border-box"
};

const modalContentStyle = {
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-lg)",
  boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
  width: "100%",
  maxWidth: "500px",
  display: "flex",
  flexDirection: "column",
  maxHeight: "90vh",
  border: "1px solid var(--border)",
  overflow: "hidden"
};

const modalHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "16px 20px",
  borderBottom: "1px solid var(--border)"
};

const modalCloseBtnStyle = {
  background: "transparent",
  border: "none",
  cursor: "pointer",
  color: "var(--text-muted)",
  padding: "6px",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "var(--bg-surface)",
  transition: "all var(--transition-fast)"
};

const modalBodyStyle = {
  padding: "20px",
  overflowY: "auto",
  display: "flex",
  flexDirection: "column",
  gap: "20px",
  textAlign: "left"
};

const modalSectionStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "8px"
};

const modalLabelStyle = {
  fontSize: "12.5px",
  fontWeight: 700,
  color: "var(--text-primary)",
  display: "flex",
  alignItems: "center",
  gap: "6px"
};

const assigneeGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
  gap: "8px"
};

const assigneeBtnStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "8px 12px",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--border)",
  cursor: "pointer",
  transition: "all var(--transition-fast)"
};

const modalDeassignBtnStyle = {
  alignSelf: "flex-start",
  backgroundColor: "transparent",
  border: "none",
  color: "var(--error)",
  fontSize: "11px",
  fontWeight: 600,
  cursor: "pointer",
  padding: "4px 0",
  marginTop: "2px"
};

const priorityGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(70px, 1fr))",
  gap: "8px"
};

const priorityBtnStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: "10px 6px",
  borderRadius: "var(--radius-md)",
  border: "2px solid var(--border)",
  cursor: "pointer",
  transition: "all var(--transition-fast)",
  textAlign: "center",
  gap: "2px"
};

const modalDateInputStyle = {
  padding: "8px 12px",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--border)",
  backgroundColor: "var(--bg-white)",
  color: "var(--text-primary)",
  fontSize: "13px",
  width: "200px"
};

const modalFooterStyle = {
  padding: "12px 20px",
  borderTop: "1px solid var(--border)",
  backgroundColor: "var(--bg-surface)",
  display: "flex",
  justifyContent: "flex-end"
};

const modalCloseConfirmBtnStyle = {
  backgroundColor: "var(--green-primary)",
  color: "var(--bg-white)",
  border: "none",
  borderRadius: "var(--radius-md)",
  padding: "8px 16px",
  fontSize: "13px",
  fontWeight: 700,
  cursor: "pointer",
  boxShadow: "var(--shadow-1)"
};
