import React, { useContext, useState } from "react";
import { AppContext, getStatusIndo, getRoleIndo } from "../context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Calendar, FileText, CheckCircle2, 
  MessageSquare, History, Lock, Send, AlertTriangle,
  User, Check, Star, Download, Trash, Clipboard, X
} from "lucide-react";

export default function TicketDetail({ ticketId, onBack }) {
  const {
    user, tickets, profiles, addComment, updateTicketStatus,
    addRating, assignTicket, deleteTicket
  } = useContext(AppContext);

  const getProfile = (id) => profiles.find(p => p.id === id);

  const [activeTab, setActiveTab] = useState("comments"); // comments or activity
  const [commentText, setCommentText] = useState("");
  const [isInternal, setIsInternal] = useState(false);

  // SLA Pause (Waiting for Info) Modal States
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [questionText, setQuestionText] = useState("");
  const [isSubmittingInfo, setIsSubmittingInfo] = useState(false);

  // Rating States
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingComment, setRatingComment] = useState("");

  // Find ticket
  const ticket = tickets.find(t => t.id === ticketId);

  if (!ticket) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h2 style={{ fontSize: "20px", fontWeight: 700 }}>Tiket Tidak Ditemukan</h2>
        <p style={{ color: "var(--text-muted)", marginTop: "8px" }}>ID tiket yang diminta tidak ditemukan.</p>
        <button onClick={onBack} style={{ ...backBtnStyle, marginTop: "16px" }} className="btn-spring">
          Kembali
        </button>
      </div>
    );
  }

  // Internal notes are locked to WebDev, Data, and Head roles
  const canSeeInternalNotes = user.role && (user.role.includes("Assignee") || user.role.includes("Head"));

  const isRequester = ticket.requester === user.id;
  const isAssignee = ticket.assignee === user.id;
  const isHead = user.role === "Head / Admin";

  // Check if ticket is overdue
  const isOverdue = ticket.deadline && ticket.deadline !== "Belum Ditentukan" && new Date(ticket.deadline) < new Date() && ticket.status !== "Done" && ticket.status !== "Cancelled";

  const handlePostComment = (e) => {
    e.preventDefault();
    if (commentText.trim() === "") return;
    
    addComment(ticketId, commentText, isInternal);
    setCommentText("");
    setIsInternal(false);
  };

  const handleStatusChange = (newStatus) => {
    updateTicketStatus(ticketId, newStatus);
  };

  const handleRequestInfoSubmit = async (e) => {
    e.preventDefault();
    if (questionText.trim() === "") return;

    setIsSubmittingInfo(true);
    try {
      await updateTicketStatus(ticketId, "Waiting for Info");
      await addComment(ticketId, questionText, false);
      setQuestionText("");
      setShowQuestionModal(false);
    } catch (err) {
      console.error("Gagal menjeda SLA tiket:", err);
    } finally {
      setIsSubmittingInfo(false);
    }
  };

  const handleRatingSubmit = (e) => {
    e.preventDefault();
    addRating(ticketId, ratingStars, ratingComment);
  };

  const getStepStatus = (stepName) => {
    const statuses = ["Open", "In Review", "In Progress", "Done"];
    const currentIdx = statuses.indexOf(ticket.status);
    const stepIdx = statuses.indexOf(stepName);

    if (ticket.status === "Cancelled") {
      return "cancelled";
    }

    if (stepIdx < currentIdx) return "completed";
    if (stepIdx === currentIdx) return "active";
    return "pending";
  };

  const formatDate = (dateStr) => {
    if (!dateStr || dateStr === "Belum Ditentukan") return "Belum Ditentukan";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "Belum Ditentukan";
    return date.toLocaleDateString("id-ID", { month: "short", day: "numeric", year: "numeric" });
  };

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

  // Visual Priority Mapper
  const getPriorityIndo = (pri) => {
    const priMap = {
      "P1 · Critical": "P1 · Kritis",
      "P2 · High": "P2 · Tinggi",
      "P3 · Medium": "P3 · Sedang",
      "P4 · Low": "P4 · Rendah",
      "P1 · Kritis": "P1 · Kritis",
      "P2 · Tinggi": "P2 · Tinggi",
      "P3 · Sedang": "P3 · Sedang",
      "P4 · Rendah": "P4 · Rendah"
    };
    return priMap[pri] || pri;
  };

  return (
    <div style={containerStyle}>
      {/* Breadcrumb Navigation */}
      <div style={breadcrumbStyle}>
        <button onClick={onBack} style={backBtnStyle} className="btn-spring">
          <ArrowLeft size={16} />
          <span>Kembali ke Portal</span>
        </button>
        <span style={{ color: "var(--text-muted)", fontSize: "14px" }}>
          / Tiket / <span className="mono" style={{ color: "var(--green-primary)", fontWeight: 700 }}>#{ticket.id}</span>
        </span>
      </div>

      {/* Hero Title & Status Indicators */}
      <div style={headerStyle}>
        <div style={{ textAlign: "left" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <span className="mono" style={{ color: "var(--text-muted)", fontSize: "14px" }}>#{ticket.id}</span>
            <span style={categoryChipStyle}>{getCategoryIndo(ticket.category)}</span>
            <span style={{
              backgroundColor: ticket.priorityCode === "P1" ? "#FEF2F2" : ticket.priorityCode === "P2" ? "#FFF7E0" : ticket.priorityCode === "P3" ? "#E8F8F2" : "var(--bg-surface)",
              color: ticket.priorityCode === "P1" ? "#EF4444" : ticket.priorityCode === "P2" ? "#D97706" : ticket.priorityCode === "P3" ? "#0d6e4f" : "var(--text-muted)",
              padding: "2px 8px",
              borderRadius: "4px",
              fontSize: "11px",
              fontWeight: 700,
              fontFamily: "var(--font-sans)"
            }}>
              {getPriorityIndo(ticket.priority)}
            </span>
          </div>
          <h1 style={{ fontWeight: 700, fontSize: "26px", marginTop: "8px", color: "var(--text-primary)" }}>
            {ticket.title}
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "13px", marginTop: "6px" }}>
            Diajukan oleh <strong>{getProfile(ticket.requester)?.name || "—"}</strong> &bull; {formatDate(ticket.created)}
          </p>
        </div>

        {/* Action Controls for Assignee / Admin */}
        <div style={quickActionsStyle}>
          {(isAssignee || isHead) && ticket.status !== "Done" && ticket.status !== "Cancelled" && (
            <div style={{ display: "flex", gap: "8px" }}>
              {ticket.status === "Open" && (
                <button onClick={() => handleStatusChange("In Review")} style={reviewBtnStyle} className="btn-spring">
                  Mulai Tinjauan
                </button>
              )}
              {ticket.status === "In Review" && (
                <button onClick={() => handleStatusChange("In Progress")} style={progressBtnStyle} className="btn-spring">
                  Mulai Pengerjaan
                </button>
              )}
              {ticket.status === "In Progress" && (
                <button onClick={() => setShowQuestionModal(true)} style={{ ...secondaryBtnStyle, color: "#D97706", borderColor: "#F59E0B" }} className="btn-spring">
                  Minta Informasi (Jeda SLA)
                </button>
              )}
              {ticket.status === "Waiting for Info" && (
                <button onClick={() => handleStatusChange("In Progress")} style={progressBtnStyle} className="btn-spring">
                  Lanjutkan Pengerjaan
                </button>
              )}
              {ticket.status !== "Done" && (
                <button onClick={() => handleStatusChange("Done")} style={doneBtnStyle} className="btn-spring">
                  Tandai Selesai ✓
                </button>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Progress Timeline Progress Tracker (PRD Section 5 - Screen 04) */}
      <div style={timelineCardStyle}>
        <div style={timelineWrapperStyle}>
          {["Open", "In Review", "In Progress", "Done"].map((step, idx) => {
            const stepStatus = getStepStatus(step);
            let circleColor = "var(--border)";
            let circleBg = "var(--bg-white)";
            let textColor = "var(--text-muted)";
            let isPulsing = false;

            if (stepStatus === "completed") {
              circleBg = "var(--green-light)";
              circleColor = "var(--green-primary)";
              textColor = "var(--text-primary)";
            } else if (stepStatus === "active") {
              circleBg = "var(--green-primary)";
              circleColor = "var(--green-primary)";
              textColor = "var(--green-dark)";
              isPulsing = step === "In Progress"; // Only pulse in Progress
            } else if (stepStatus === "cancelled") {
              circleBg = "#F3F4F6";
              circleColor = "#D1D5DB";
              textColor = "#9CA3AF";
            }

            return (
              <React.Fragment key={step}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative", zIndex: 2 }}>
                  <div 
                    className={isPulsing ? "pulse-green" : ""} 
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      backgroundColor: circleBg,
                      border: `2px solid ${circleColor}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: stepStatus === "active" ? "white" : circleColor,
                      fontWeight: 700,
                      fontSize: "12px",
                      transition: "all var(--transition-normal)"
                    }}
                  >
                    {stepStatus === "completed" ? <Check size={14} /> : idx + 1}
                  </div>
                  <span style={{ fontSize: "13px", fontWeight: 700, marginTop: "8px", color: textColor }}>
                    {getStatusIndo(step)}
                  </span>
                </div>
                {idx < 3 && (
                  <div 
                    style={{
                      flexGrow: 1,
                      height: "3px",
                      backgroundColor: stepStatus === "completed" ? "var(--green-primary)" : "var(--border)",
                      marginTop: "16px",
                      position: "relative",
                      zIndex: 1,
                      transition: "background-color var(--transition-normal)"
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Content & Meta Cards */}
      <div style={gridStyle}>
        
        {/* LEFT COLUMN: Content */}
        <div style={leftColStyle}>
          {/* Description Card */}
          <div style={contentBlockCard}>
            <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "12px", textAlign: "left" }}>Deskripsi</h3>
            <div style={descTextStyle}>{ticket.description}</div>
          </div>

          {/* Business Impact Card */}
          <div style={contentBlockCard}>
            <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "12px", textAlign: "left" }}>Dampak Bisnis</h3>
            <p style={{ fontSize: "14px", color: "var(--text-primary)", textAlign: "left", lineHeight: 1.5 }}>
              {ticket.businessImpact || "Tidak ada dampak bisnis spesifik yang didokumentasikan."}
            </p>
          </div>

          {/* Attachments (PRD Section 5 - Screen 04) */}
          {ticket.attachments && ticket.attachments.length > 0 && (
            <div style={contentBlockCard}>
              <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "12px", textAlign: "left" }}>Lampiran ({ticket.attachments.length})</h3>
              <div style={attachmentsGridStyle}>
                {ticket.attachments.map((file, idx) => (
                  <div key={idx} style={attachmentCardStyle}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <FileText size={18} color="var(--green-primary)" />
                      <div style={{ textAlign: "left" }}>
                        <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-primary)" }}>{file.name}</div>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{file.size}</div>
                      </div>
                    </div>
                    <button style={downloadBtnStyle}>
                      <Download size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dynamic Tabs: Comments vs Activity Log */}
          <div style={tabsWrapperStyle}>
            <button 
              onClick={() => setActiveTab("comments")} 
              style={{
                ...tabBtnStyle,
                color: activeTab === "comments" ? "var(--green-primary)" : "var(--text-muted)",
                borderBottom: activeTab === "comments" ? "3px solid var(--green-primary)" : "3px solid transparent",
                fontWeight: activeTab === "comments" ? 700 : 500
              }}
            >
              <MessageSquare size={16} />
              <span>Komentar ({ticket.comments.length})</span>
            </button>
            <button 
              onClick={() => setActiveTab("activity")} 
              style={{
                ...tabBtnStyle,
                color: activeTab === "activity" ? "var(--green-primary)" : "var(--text-muted)",
                borderBottom: activeTab === "activity" ? "3px solid var(--green-primary)" : "3px solid transparent",
                fontWeight: activeTab === "activity" ? 700 : 500
              }}
            >
              <History size={16} />
              <span>Log Aktivitas ({ticket.activities.length})</span>
            </button>
          </div>

          <div style={tabContentStyle}>
            {/* Tab: Comments List */}
            {activeTab === "comments" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                
                {ticket.comments.length === 0 ? (
                  <p style={{ color: "var(--text-muted)", fontSize: "14px", padding: "20px 0" }}>Belum ada komentar.</p>
                ) : (
                  ticket.comments
                    .filter(c => !c.isInternal || canSeeInternalNotes) // Filter out internal notes for Requesters
                    .map((comm) => {
                      const isOwn = comm.user === user.id;
                      const commUser = getProfile(comm.user);
                      
                      let cardBg = "var(--bg-surface)";
                      let cardBorder = "1px solid var(--border)";
                      
                      if (comm.isInternal) {
                        cardBg = "var(--yellow-light)";
                        cardBorder = "1.5px dashed var(--warning)";
                      } else if (comm.user === ticket.requester) {
                        cardBg = "var(--bg-white)";
                      } else {
                        cardBg = "var(--green-light)";
                        cardBorder = "1px solid #d1f0e4";
                      }

                      return (
                        <div key={comm.id} style={{ ...commentBlockStyle, backgroundColor: cardBg, border: cardBorder }}>
                          <div style={commentHeaderStyle}>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                              <div style={avatarStyle}>
                                {commUser?.name.substring(0, 2).toUpperCase() || "UN"}
                              </div>
                              <span style={{ fontSize: "13px", fontWeight: 700 }}>
                                {commUser?.name || comm.user} 
                                <span style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 500 }}>
                                  ({getRoleIndo(commUser?.role) || "pemohon"})
                                </span>
                              </span>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                              {comm.isInternal && (
                                <span style={{ 
                                  display: "inline-flex", 
                                  alignItems: "center", 
                                  gap: "3px", 
                                  backgroundColor: "var(--yellow-accent)", 
                                  color: "var(--text-primary)", 
                                  padding: "2px 6px", 
                                  borderRadius: "4px", 
                                  fontSize: "10px", 
                                  fontWeight: 700 
                                }}>
                                  <Lock size={10} /> CATATAN INTERNAL AMAN
                                </span>
                              )}
                              <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{comm.time}</span>
                            </div>
                          </div>
                          <p style={{ fontSize: "14.5px", color: "var(--text-primary)", textAlign: "left", lineHeight: 1.5, marginTop: "8px" }}>
                            {comm.text}
                          </p>
                        </div>
                      );
                    })
                )}

                {/* Comment Posting Input */}
                {ticket.status !== "Done" && ticket.status !== "Cancelled" && (
                  <form onSubmit={handlePostComment} style={commentFormStyle}>
                    <div style={{ position: "relative" }}>
                      <textarea
                        required
                        placeholder="Ketik komentar atau minta klarifikasi..."
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        style={commentInputStyle}
                      />
                    </div>
                    <div style={commentControlsStyle}>
                      {canSeeInternalNotes ? (
                        <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "13px", fontWeight: 600 }}>
                          <input
                            type="checkbox"
                            checked={isInternal}
                            onChange={(e) => setIsInternal(e.target.checked)}
                            style={{ accentColor: "var(--green-primary)" }}
                          />
                          <Lock size={12} color="var(--text-muted)" />
                          <span>Kirim sebagai Catatan Internal</span>
                        </label>
                      ) : <div />}
                      
                      <button type="submit" style={commentSubmitBtn} className="btn-spring">
                        <span>Kirim Komentar</span>
                        <Send size={14} />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Tab: Activity Log */}
            {activeTab === "activity" && (
              <div style={activityTimelineStyle}>
                {ticket.activities.map((act, i) => (
                  <div key={i} style={activityRowStyle}>
                    <div style={activityDotStyle} />
                    <div style={{ textAlign: "left" }}>
                      <p style={{ fontSize: "13.5px", color: "var(--text-primary)", fontWeight: 500 }}>
                        {act.text}
                      </p>
                      <span style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px", display: "block" }}>
                        {act.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Metadata details */}
        <div style={rightColStyle}>
          
          {/* Main Metadata Details Card */}
          <div style={metadataCardStyle}>
            <h3 style={{ fontSize: "15px", fontWeight: 700, paddingBottom: "12px", borderBottom: "1px solid var(--border)", textAlign: "left", marginBottom: "16px" }}>
              Informasi Tiket
            </h3>

            <div style={metaListStyle}>
              <div style={metaRowStyle}>
                <span style={metaLabelStyle}>Pelaksana</span>
                <span style={{ fontWeight: 600 }}>
                  {ticket.assignee ? (
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={avatarStyle}>
                        {(getProfile(ticket.assignee)?.avatar || getProfile(ticket.assignee)?.name?.substring(0, 2) || "?").toUpperCase()}
                      </div>
                      <span>{getProfile(ticket.assignee)?.name || "—"}</span>
                    </div>
                  ) : (
                    <span style={{ color: "var(--text-muted)", fontStyle: "italic" }}>Belum ditugaskan</span>
                  )}
                </span>
              </div>

              <div style={metaRowStyle}>
                <span style={metaLabelStyle}>Sub-tim</span>
                <span style={{ fontWeight: 600, color: "var(--green-dark)" }}>{ticket.subteam}</span>
              </div>

              <div style={metaRowStyle}>
                <span style={metaLabelStyle}>Dibuat</span>
                <span>{formatDate(ticket.created)}</span>
              </div>

              <div style={metaRowStyle}>
                <span style={metaLabelStyle}>Pembaruan Terakhir</span>
                <span style={{ color: "var(--text-muted)" }}>{ticket.updated ? "Baru saja" : formatDate(ticket.updated)}</span>
              </div>

              <div style={metaRowStyle}>
                <span style={metaLabelStyle}>Tenggat Waktu Target</span>
                <span style={{ 
                  color: isOverdue ? "var(--error)" : "var(--text-primary)", 
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px"
                }} className={isOverdue ? "pulse-overdue" : ""}>
                  <Calendar size={14} />
                  <span>{formatDate(ticket.deadline)}</span>
                  {isOverdue && <span style={{ fontSize: "10px", backgroundColor: "var(--error)", color: "white", padding: "1px 4px", borderRadius: "3px" }}>TERLEWAT</span>}
                </span>
              </div>

              {ticket.outputFormat && (
                <div style={metaRowStyle}>
                  <span style={metaLabelStyle}>Format</span>
                  <span style={{ fontWeight: 600 }}>{ticket.outputFormat}</span>
                </div>
              )}
            </div>

            {/* Requester Actions (Rating & Satisfaction survey if done) */}
            {ticket.status === "Done" && !ticket.rating && isRequester && (
              <div style={ratingFormContainer}>
                <h4 style={{ fontSize: "14px", fontWeight: 700, marginBottom: "8px", color: "var(--green-dark)" }}>
                  Nilai layanan kami!
                </h4>
                <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "12px" }}>
                  Silakan nilai kepuasan Anda terhadap penyelesaian permintaan ini.
                </p>
                <form onSubmit={handleRatingSubmit}>
                  <div style={{ display: "flex", gap: "8px", justifyContent: "center", marginBottom: "16px" }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRatingStars(star)}
                        style={{ backgroundColor: "transparent", border: "none", cursor: "pointer", padding: "4px" }}
                      >
                        <Star 
                          size={24} 
                          color={star <= ratingStars ? "var(--yellow-accent)" : "var(--border)"}
                          fill={star <= ratingStars ? "var(--yellow-accent)" : "transparent"} 
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    placeholder="Masukan atau catatan tambahan? (opsional)"
                    value={ratingComment}
                    onChange={(e) => setRatingComment(e.target.value)}
                    style={ratingInputStyle}
                  />
                  <button type="submit" style={ratingSubmitBtn} className="btn-spring">
                    Kirim Masukan
                  </button>
                </form>
              </div>
            )}

            {/* Display rating feedback if already provided */}
            {ticket.rating && (
              <div style={ratingDisplayCard}>
                <h4 style={{ fontSize: "13px", fontWeight: 700, color: "var(--green-dark)", marginBottom: "8px", display: "flex", alignItems: "center", gap: "4px" }}>
                  <Star size={14} fill="var(--yellow-accent)" color="var(--yellow-accent)" /> 
                  Masukan Diterima
                </h4>
                <div style={{ display: "flex", gap: "2px", marginBottom: "6px" }}>
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star key={s} size={14} fill={s <= ticket.rating ? "var(--yellow-accent)" : "transparent"} color="var(--yellow-accent)" />
                  ))}
                </div>
                {ticket.ratingComment && (
                  <p style={{ fontSize: "12.5px", color: "var(--text-primary)", fontStyle: "italic", textAlign: "left", marginTop: "4px" }}>
                    "{ticket.ratingComment}"
                  </p>
                )}
              </div>
            )}

            {/* Cancel / Delete actions */}
            {ticket.status !== "Done" && ticket.status !== "Cancelled" && (isRequester || isHead) && (
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: "16px", marginTop: "16px" }}>
                <button
                  onClick={() => handleStatusChange("Cancelled")}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    gap: "8px", width: "100%", height: "38px",
                    borderRadius: "var(--radius-md)", border: "1.5px solid var(--border)",
                    backgroundColor: "#FEF2F2", color: "#EF4444",
                    fontSize: "13px", fontWeight: 600, cursor: "pointer", marginBottom: "8px"
                  }}
                  className="btn-spring"
                >
                  <Trash size={14} />
                  <span>Batalkan Permintaan</span>
                </button>
              </div>
            )}

            {/* Hapus permanen — Head/Admin only */}
            {isHead && (
              <div style={{ borderTop: ticket.status !== "Done" && ticket.status !== "Cancelled" ? "none" : "1px solid var(--border)", paddingTop: ticket.status !== "Done" && ticket.status !== "Cancelled" ? "0" : "16px", marginTop: ticket.status !== "Done" && ticket.status !== "Cancelled" ? "0" : "16px" }}>
                <button
                  onClick={async () => {
                    if (!window.confirm(`Hapus tiket #${ticketId} secara permanen? Tindakan ini tidak dapat dibatalkan.`)) return;
                    await deleteTicket(ticketId);
                    onBack();
                  }}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    gap: "8px", width: "100%", height: "38px",
                    borderRadius: "var(--radius-md)", border: "1.5px solid #EF4444",
                    backgroundColor: "#EF4444", color: "#fff",
                    fontSize: "13px", fontWeight: 600, cursor: "pointer"
                  }}
                  className="btn-spring"
                >
                  <Trash size={14} />
                  <span>Hapus Tiket Permanen</span>
                </button>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* SLA Pause Modal Overlay */}
      <AnimatePresence>
        {showQuestionModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={modalOverlayStyle}
            onClick={() => {
              if (!isSubmittingInfo) setShowQuestionModal(false);
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
              style={modalContentStyle}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={modalHeaderStyle}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <AlertTriangle size={18} color="#D97706" />
                  <h3 style={{ fontSize: "16px", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>
                    Konfirmasi Jeda SLA
                  </h3>
                </div>
                <button 
                  type="button"
                  disabled={isSubmittingInfo}
                  onClick={() => setShowQuestionModal(false)}
                  style={modalCloseBtnStyle}
                  className="btn-spring"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleRequestInfoSubmit}>
                <div style={modalBodyStyle}>
                  <div style={alertBoxStyle}>
                    <p style={{ margin: 0, fontSize: "13px", lineHeight: "1.5" }}>
                      Status tiket akan diubah menjadi <strong>Menunggu Info (SLA Jeda)</strong>. 
                      Anda wajib memasukkan pertanyaan untuk pemohon. Pertanyaan ini akan terkirim sebagai komentar publik.
                    </p>
                  </div>

                  <div style={{ marginTop: "16px" }}>
                    <label style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-primary)", display: "block", marginBottom: "6px" }}>
                      Pertanyaan / Informasi yang Dibutuhkan <span style={{ color: "#EF4444" }}>*</span>
                    </label>
                    <textarea
                      required
                      disabled={isSubmittingInfo}
                      placeholder="Contoh: Tolong lampirkan screenshot log error di konsol browser saat mencoba memuat halaman tersebut..."
                      value={questionText}
                      onChange={(e) => setQuestionText(e.target.value)}
                      style={textareaStyle}
                    />
                  </div>
                </div>

                <div style={modalFooterStyle}>
                  <button
                    type="button"
                    disabled={isSubmittingInfo}
                    onClick={() => setShowQuestionModal(false)}
                    style={modalCancelBtnStyle}
                    className="btn-spring"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingInfo || questionText.trim() === ""}
                    style={{
                      ...modalSubmitBtnStyle,
                      opacity: questionText.trim() === "" || isSubmittingInfo ? 0.6 : 1,
                      cursor: questionText.trim() === "" || isSubmittingInfo ? "not-allowed" : "pointer"
                    }}
                    className="btn-spring"
                  >
                    {isSubmittingInfo ? "Memproses..." : "Kirim & Jeda SLA"}
                  </button>
                </div>
              </form>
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

const breadcrumbStyle = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  marginBottom: "24px"
};

const backBtnStyle = {
  display: "flex",
  alignItems: "center",
  gap: "6px",
  backgroundColor: "transparent",
  color: "var(--text-primary)",
  border: "1.5px solid var(--border)",
  padding: "0 12px",
  height: "32px",
  borderRadius: "var(--radius-sm)",
  fontWeight: 600,
  cursor: "pointer",
  fontSize: "12px"
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  marginBottom: "24px",
  flexWrap: "wrap",
  gap: "16px"
};

const categoryChipStyle = {
  display: "inline-flex",
  alignItems: "center",
  backgroundColor: "#EFF6FF",
  color: "#1D4ED8",
  padding: "2px 8px",
  borderRadius: "var(--radius-full)",
  fontSize: "11px",
  fontWeight: 600
};

const quickActionsStyle = {
  display: "flex",
  alignItems: "center"
};

const reviewBtnStyle = {
  backgroundColor: "var(--green-light)",
  color: "var(--green-primary)",
  border: "1.5px solid var(--green-primary)",
  padding: "0 16px",
  height: "38px",
  borderRadius: "var(--radius-md)",
  fontWeight: 700,
  fontSize: "13.5px",
  cursor: "pointer"
};

const progressBtnStyle = {
  backgroundColor: "var(--green-primary)",
  color: "white",
  border: "none",
  padding: "0 16px",
  height: "38px",
  borderRadius: "var(--radius-md)",
  fontWeight: 700,
  fontSize: "13.5px",
  cursor: "pointer"
};

const doneBtnStyle = {
  backgroundColor: "var(--yellow-accent)",
  color: "var(--text-primary)",
  border: "none",
  padding: "0 16px",
  height: "38px",
  borderRadius: "var(--radius-md)",
  fontWeight: 700,
  fontSize: "13.5px",
  cursor: "pointer"
};

const timelineCardStyle = {
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-lg)",
  padding: "20px 48px",
  border: "1px solid var(--border)",
  boxShadow: "var(--shadow-1)",
  marginBottom: "24px"
};

const timelineWrapperStyle = {
  display: "flex",
  alignItems: "center",
  width: "100%"
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "1.8fr 1fr",
  gap: "24px"
};

const leftColStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "24px"
};

const rightColStyle = {
  display: "flex",
  flexDirection: "column"
};

const contentBlockCard = {
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-lg)",
  padding: "24px",
  border: "1px solid var(--border)",
  boxShadow: "var(--shadow-1)"
};

const descTextStyle = {
  fontSize: "15px",
  color: "var(--text-primary)",
  textAlign: "left",
  lineHeight: 1.6,
  whiteSpace: "pre-line"
};

const attachmentsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: "12px",
  marginTop: "8px"
};

const attachmentCardStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "12px",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-md)",
  backgroundColor: "var(--bg-surface)"
};

const downloadBtnStyle = {
  backgroundColor: "transparent",
  border: "none",
  color: "var(--green-primary)",
  cursor: "pointer",
  padding: "4px"
};

const tabsWrapperStyle = {
  display: "flex",
  gap: "24px",
  borderBottom: "1.5px solid var(--border)",
  paddingBottom: "2px",
  marginTop: "12px"
};

const tabBtnStyle = {
  backgroundColor: "transparent",
  border: "none",
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "8px 0px 12px",
  fontSize: "14px",
  cursor: "pointer",
  transition: "all var(--transition-fast)"
};

const tabContentStyle = {
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-lg)",
  padding: "24px",
  border: "1px solid var(--border)",
  boxShadow: "var(--shadow-1)",
  minHeight: "150px"
};

const commentBlockStyle = {
  borderRadius: "var(--radius-lg)",
  padding: "16px 20px",
  transition: "all var(--transition-fast)"
};

const commentHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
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

const secondaryBtnStyle = {
  backgroundColor: "transparent",
  color: "var(--text-primary)",
  border: "1.5px solid var(--border)",
  height: "38px",
  padding: "0 16px",
  borderRadius: "var(--radius-md)",
  fontWeight: 600,
  cursor: "pointer",
  fontSize: "13px",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "all var(--transition-fast)"
};

const commentFormStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  marginTop: "16px",
  borderTop: "1.5px solid var(--border)",
  paddingTop: "20px"
};

const commentInputStyle = {
  width: "100%",
  minHeight: "80px",
  border: "1.5px solid var(--border)",
  borderRadius: "var(--radius-md)",
  padding: "12px 14px",
  outline: "none",
  transition: "border-color var(--transition-normal)",
  fontSize: "14px",
  resize: "vertical",
  backgroundColor: "var(--bg-white)",
  color: "var(--text-primary)"
};

const commentControlsStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "12px"
};

const commentSubmitBtn = {
  backgroundColor: "var(--green-primary)",
  color: "white",
  border: "none",
  height: "36px",
  padding: "0 16px",
  borderRadius: "var(--radius-md)",
  fontWeight: 700,
  fontSize: "13px",
  display: "flex",
  alignItems: "center",
  gap: "6px",
  cursor: "pointer",
  transition: "background-color var(--transition-fast)"
};

const activityTimelineStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "20px",
  padding: "10px 0"
};

const activityRowStyle = {
  display: "flex",
  gap: "16px",
  position: "relative",
  paddingLeft: "8px"
};

const activityDotStyle = {
  width: "10px",
  height: "10px",
  borderRadius: "50%",
  backgroundColor: "var(--green-primary)",
  marginTop: "5px",
  flexShrink: 0,
  position: "relative",
  zIndex: 2,
  boxShadow: "0 0 0 3px var(--green-light)"
};

const metadataCardStyle = {
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-lg)",
  padding: "24px",
  border: "1px solid var(--border)",
  boxShadow: "var(--shadow-1)",
  textAlign: "left"
};

const metaListStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "16px"
};

const metaRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  fontSize: "13.5px",
  borderBottom: "1px solid var(--bg-surface)",
  paddingBottom: "12px"
};

const metaLabelStyle = {
  color: "var(--text-muted)",
  fontWeight: 500
};

const ratingFormContainer = {
  marginTop: "20px",
  paddingTop: "20px",
  borderTop: "1.5px solid var(--border)",
  textAlign: "center"
};

const ratingInputStyle = {
  width: "100%",
  minHeight: "60px",
  border: "1.5px solid var(--border)",
  borderRadius: "var(--radius-md)",
  padding: "10px 12px",
  outline: "none",
  fontSize: "13px",
  marginBottom: "12px",
  resize: "none",
  backgroundColor: "var(--bg-white)",
  color: "var(--text-primary)"
};

const ratingSubmitBtn = {
  width: "100%",
  backgroundColor: "var(--green-primary)",
  color: "white",
  border: "none",
  height: "36px",
  borderRadius: "var(--radius-md)",
  fontWeight: 700,
  fontSize: "13px",
  cursor: "pointer",
  transition: "background-color var(--transition-fast)"
};

const ratingDisplayCard = {
  marginTop: "20px",
  padding: "16px",
  backgroundColor: "var(--green-light)",
  borderRadius: "var(--radius-md)",
  border: "1px solid #ccefe3",
  textAlign: "left"
};

const modalOverlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(15, 23, 42, 0.4)",
  backdropFilter: "blur(6px)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 9999,
  padding: "20px"
};

const modalContentStyle = {
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-lg)",
  width: "100%",
  maxWidth: "500px",
  boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
  border: "1px solid var(--border)",
  overflow: "hidden"
};

const modalHeaderStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "16px 24px",
  borderBottom: "1px solid var(--border)"
};

const modalCloseBtnStyle = {
  backgroundColor: "transparent",
  border: "none",
  color: "var(--text-muted)",
  cursor: "pointer",
  padding: "4px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: "4px",
  transition: "all var(--transition-fast)"
};

const modalBodyStyle = {
  padding: "20px 24px",
  textAlign: "left"
};

const alertBoxStyle = {
  backgroundColor: "rgba(217, 119, 6, 0.08)",
  border: "1px solid rgba(217, 119, 6, 0.2)",
  borderRadius: "var(--radius-md)",
  padding: "12px 16px",
  color: "#D97706"
};

const textareaStyle = {
  width: "100%",
  minHeight: "120px",
  border: "1.5px solid var(--border)",
  borderRadius: "var(--radius-md)",
  padding: "12px 14px",
  outline: "none",
  fontSize: "14px",
  resize: "vertical",
  backgroundColor: "var(--bg-white)",
  color: "var(--text-primary)",
  transition: "border-color var(--transition-normal)",
  fontFamily: "var(--font-sans)"
};

const modalFooterStyle = {
  display: "flex",
  justifyContent: "flex-end",
  gap: "12px",
  padding: "14px 24px",
  backgroundColor: "var(--bg-surface)",
  borderTop: "1px solid var(--border)"
};

const modalCancelBtnStyle = {
  backgroundColor: "transparent",
  color: "var(--text-primary)",
  border: "1.5px solid var(--border)",
  height: "36px",
  padding: "0 16px",
  borderRadius: "var(--radius-md)",
  fontWeight: 600,
  cursor: "pointer",
  fontSize: "13px",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "all var(--transition-fast)"
};

const modalSubmitBtnStyle = {
  backgroundColor: "#D97706",
  color: "white",
  border: "none",
  height: "36px",
  padding: "0 16px",
  borderRadius: "var(--radius-md)",
  fontWeight: 700,
  fontSize: "13px",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  transition: "background-color var(--transition-fast)"
};
