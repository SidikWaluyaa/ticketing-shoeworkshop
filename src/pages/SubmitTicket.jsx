import React, { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { 
  ArrowLeft, ArrowRight, Check, Sparkles, Upload, 
  HelpCircle, Database, Bug, Layout, Play, Clock, 
  KeyRound, FileText, Send, X, Plus, Users
} from "lucide-react";

const getCategoryIndo = (category) => {
  const catMap = {
    "Website Feature": "Fitur Website",
    "Bug Report": "Laporan Bug",
    "Dev Task / Integration": "Tugas Dev / Integrasi",
    "Data Request": "Permintaan Data",
    "Dashboard & Report": "Dasbor & Laporan",
    "Pipeline / ETL": "ETL / Pipeline Data",
    "Consultation": "Konsultasi & Saran",
    "Access & Permission": "Akses & Izin"
  };
  return catMap[category] || category;
};

export default function SubmitTicket({ onBackToDashboard, onTicketSubmitted, initialCategory = "" }) {
  const { addTicket } = useContext(AppContext);
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState(initialCategory || "");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "Belum Ditentukan",
    deadline: "",
    businessImpact: "",
    outputFormat: "Google Sheets",
    dataSources: [],
    attachments: [],
    ccList: []
  });

  const [ccInput, setCcInput] = useState("");
  const [dragging, setDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Category Configuration
  const categories = [
    { id: "Website Feature", title: "Permintaan Fitur Website", desc: "Minta halaman baru, perubahan UI/UX, atau fitur baru.", team: "Tim WebDev", color: "#3B82F6", bgColor: "#EFF6FF", icon: Layout },
    { id: "Bug Report", title: "Laporan Bug", desc: "Laporkan error, masalah UI, atau halaman rusak pada situs web aktif.", team: "Tim WebDev", color: "#EF4444", bgColor: "#FEF2F2", icon: Bug },
    { id: "Dev Task / Integration", title: "Tugas Dev / Integrasi", desc: "Integrasi API, skrip, tindakan pengembang, pengaturan domain.", team: "Tim WebDev", color: "#8B5CF6", bgColor: "#F5F3FF", icon: Play },
    { id: "Data Request", title: "Permintaan Data", desc: "Laporan database ad-hoc, ekspor data mentah, atau analitik SQL kustom.", team: "Tim Data", color: "var(--green-primary)", bgColor: "#E8F8F2", icon: Database },
    { id: "Dashboard & Report", title: "Dasbor & Laporan", desc: "Buat atau sesuaikan dasbor visual di Metabase, PowerBI, Google Sheets.", team: "Tim Data", color: "#10B981", bgColor: "#ECFDF5", icon: Clock },
    { id: "Pipeline / ETL", title: "ETL / Pipeline Data", desc: "Pekerjaan ETL, tugas data warehousing, modifikasi skema database.", team: "Tim Data", color: "#F59E0B", bgColor: "#FFF7ED", icon: FileText },
    { id: "Consultation", title: "Konsultasi & Saran", desc: "Konsultasi arsitektur, perencanaan dasbor, definisi analitik.", team: "Fleksibel", color: "#6B7280", bgColor: "#F3F4F6", icon: HelpCircle },
    { id: "Access & Permission", title: "Akses & Izin", desc: "Kredensial, pemberian akses database, orientasi akses alat.", team: "Fleksibel", color: "#4F46E5", bgColor: "#EEF2FF", icon: KeyRound }
  ];

  // Data Sources Options
  const dbOptions = ["Transactions DB", "CRM", "Google Analytics", "Shopee Admin", "Xendit Gate", "Internal Logs", "Lainnya"];

  // Output format Options
  const formatOptions = ["Excel", "Google Sheets", "CSV", "Kartu Metabase", "Lainnya"];

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
    else onBackToDashboard();
  };

  const handleCategorySelect = (catId) => {
    setCategory(catId);
    handleNext();
  };

  const toggleDataSource = (src) => {
    setFormData(prev => {
      const exists = prev.dataSources.includes(src);
      if (exists) {
        return { ...prev, dataSources: prev.dataSources.filter(d => d !== src) };
      } else {
        return { ...prev, dataSources: [...prev.dataSources, src] };
      }
    });
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files) {
      const files = Array.from(e.dataTransfer.files).map(f => ({
        name: f.name,
        size: `${Math.round(f.size / 1024)} KB`
      }));
      setFormData(prev => ({ ...prev, attachments: [...prev.attachments, ...files] }));
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files) {
      const files = Array.from(e.target.files).map(f => ({
        name: f.name,
        size: `${Math.round(f.size / 1024)} KB`
      }));
      setFormData(prev => ({ ...prev, attachments: [...prev.attachments, ...files] }));
    }
  };

  const removeAttachment = (idx) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== idx)
    }));
  };

  const handleAddCc = (e) => {
    if (e.key === "Enter" && ccInput.trim() !== "") {
      e.preventDefault();
      if (!formData.ccList.includes(ccInput.trim())) {
        setFormData(prev => ({ ...prev, ccList: [...prev.ccList, ccInput.trim()] }));
      }
      setCcInput("");
    }
  };

  const removeCc = (email) => {
    setFormData(prev => ({
      ...prev,
      ccList: prev.ccList.filter(c => c !== email)
    }));
  };

  const triggerCelebration = () => {
    // 3-burst colorful confetti
    const duration = 2 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };

    function randomInRange(min, max) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      // since particles fall down, start a bit higher than random
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
    }, 250);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulasi loading sebentar lalu submit
    await new Promise(resolve => setTimeout(resolve, 1200));

    const ticketId = await addTicket({
      category,
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
      deadline: null,
      businessImpact: formData.businessImpact,
      outputFormat: formData.outputFormat,
      dataSources: formData.dataSources,
      attachments: formData.attachments
    });

    setIsSubmitting(false);
    triggerCelebration();
    if (ticketId) {
      onTicketSubmitted(ticketId);
    }
  };

  return (
    <div style={containerStyle}>
      {/* Top Banner Navigation */}
      <div style={headerNavStyle}>
        <button onClick={handleBack} style={backBtnStyle} className="btn-spring">
          <ArrowLeft size={16} />
          <span>Kembali</span>
        </button>
        <div style={stepsIndicatorStyle}>
          <div style={{ ...stepDotStyle, backgroundColor: "var(--green-primary)" }}>1</div>
          <div style={{ ...stepLineStyle, backgroundColor: step >= 2 ? "var(--green-primary)" : "var(--border)" }} />
          <div style={{ ...stepDotStyle, backgroundColor: step >= 2 ? "var(--green-primary)" : "var(--border)" }}>2</div>
          <div style={{ ...stepLineStyle, backgroundColor: step === 3 ? "var(--green-primary)" : "var(--border)" }} />
          <div style={{ ...stepDotStyle, backgroundColor: step === 3 ? "var(--green-primary)" : "var(--border)" }}>3</div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* STEP 1: CHOOSE CATEGORY TYPE */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.25 }}
            style={formSectionStyle}
          >
            <div style={titleAreaStyle}>
              <h1 style={{ fontWeight: 700, fontSize: "24px" }}>Ada yang bisa kami bantu?</h1>
              <p style={{ color: "var(--text-muted)", fontSize: "14px", marginTop: "4px" }}>
                Pilih kategori di bawah. Permintaan Anda akan langsung diarahkan ke sub-tim teknis yang sesuai.
              </p>
            </div>

            <div style={gridStyle}>
              {categories.map((cat) => {
                const CatIcon = cat.icon;
                const isSelected = category === cat.id;

                return (
                  <motion.div
                    key={cat.id}
                    onClick={() => handleCategorySelect(cat.id)}
                    whileHover={{ y: -3, boxShadow: "var(--shadow-2)" }}
                    style={{
                      ...catCardStyle,
                      border: isSelected ? "2px solid var(--green-primary)" : "1.5px solid var(--border)",
                      backgroundColor: isSelected ? "var(--green-light)" : "var(--bg-white)"
                    }}
                  >
                    {isSelected && (
                      <div style={checkBadgeStyle}>
                        <Check size={12} color="white" />
                      </div>
                    )}
                    <div style={{ ...iconWrapperStyle, backgroundColor: cat.bgColor }}>
                      <CatIcon size={20} color={cat.color} />
                    </div>
                    <div style={{ flexGrow: 1, textAlign: "left" }}>
                      <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "4px" }}>{cat.title}</h3>
                      <p style={{ color: "var(--text-muted)", fontSize: "13px", lineHeight: 1.4, marginBottom: "8px" }}>
                        {cat.desc}
                      </p>
                      <span className="micro" style={{ 
                        fontSize: "10px", 
                        backgroundColor: "var(--bg-surface)", 
                        padding: "2px 6px", 
                        borderRadius: "var(--radius-sm)", 
                        color: "var(--text-muted)",
                        fontWeight: 600
                      }}>
                        {cat.team}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* STEP 2: FILL DETAILS FORM */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.25 }}
            style={formSectionStyle}
          >
            <div style={titleAreaStyle}>
              <span className="micro" style={{ color: "var(--green-primary)", fontWeight: 700 }}>
                Kategori: {getCategoryIndo(category)}
              </span>
              <h1 style={{ fontWeight: 700, fontSize: "24px", marginTop: "4px" }}>Isi Detail Permintaan</h1>
              <p style={{ color: "var(--text-muted)", fontSize: "14px", marginTop: "4px" }}>
                Berikan konteks yang spesifik. Rincian yang lebih tepat memungkinkan tim kami menyelesaikan tiket Anda dengan cepat.
              </p>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleNext(); }} style={formStyle}>
              {/* Request Title */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Judul Permintaan *</label>
                <input
                  type="text"
                  required
                  placeholder="contoh: Ringkasan database penjualan bulanan regional - April 2026"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  style={inputStyle}
                />
              </div>

              {/* Description */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Deskripsi & Persyaratan *</label>
                <textarea
                  required
                  placeholder="Jelaskan permintaan Anda secara rinci. Sebutkan elemen apa saja yang diperlukan, format hasil yang diharapkan, dan konteksnya."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{ ...inputStyle, minHeight: "120px" }}
                />
              </div>

              {/* DYNAMIC FIELD: Data Sources (Only for Data/ETL/Dashboard categories) */}
              {(category.includes("Data") || category.includes("Dashboard") || category.includes("Pipeline")) && (
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Sumber Data yang Diperlukan (Pilih banyak)</label>
                  <div style={chipsRowStyle}>
                    {dbOptions.map((opt) => {
                      const active = formData.dataSources.includes(opt);
                      return (
                        <button
                          type="button"
                          key={opt}
                          onClick={() => toggleDataSource(opt)}
                          style={{
                            ...chipBtnStyle,
                            backgroundColor: active ? "var(--green-primary)" : "var(--bg-surface)",
                            color: active ? "white" : "var(--text-primary)",
                            border: active ? "1.5px solid var(--green-primary)" : "1.5px solid var(--border)"
                          }}
                          className="btn-spring"
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* DYNAMIC FIELD: Output Format (Only for Data Requests) */}
              {category === "Data Request" && (
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Format Output yang Disukai</label>
                  <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                    {formatOptions.map((fmt) => (
                      <label key={fmt} style={radioPillStyle}>
                        <input
                          type="radio"
                          name="outputFormat"
                          value={fmt}
                          checked={formData.outputFormat === fmt}
                          onChange={(e) => setFormData({ ...formData, outputFormat: e.target.value })}
                          style={radioInputStyle}
                        />
                        <span style={{ 
                          ...radioLabelStyle,
                          backgroundColor: formData.outputFormat === fmt ? "var(--green-light)" : "var(--bg-white)",
                          border: formData.outputFormat === fmt ? "1.5px solid var(--green-primary)" : "1.5px solid var(--border)",
                          color: formData.outputFormat === fmt ? "var(--green-dark)" : "var(--text-primary)"
                        }}>
                          {fmt}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Business Impact */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Deskripsi Dampak Bisnis *</label>
                <textarea
                  required
                  placeholder="Jelaskan mengapa permintaan ini penting. Bagaimana hal ini akan memengaruhi proses bisnis utama atau tenggat waktu?"
                  value={formData.businessImpact}
                  onChange={(e) => setFormData({ ...formData, businessImpact: e.target.value })}
                  style={{ ...inputStyle, minHeight: "80px" }}
                />
              </div>


              {/* File Attachment Drag & Drop */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Unggah Lampiran</label>
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleFileDrop}
                  style={{
                    ...dropzoneStyle,
                    borderColor: dragging ? "var(--green-primary)" : "var(--border)",
                    backgroundColor: dragging ? "var(--green-light)" : "var(--bg-white)"
                  }}
                >
                  <Upload size={28} color="var(--text-muted)" style={{ marginBottom: "8px" }} />
                  <p style={{ fontSize: "13px", fontWeight: 500 }}>
                    Seret & Letakkan file di sini, atau <label style={fileLabelStyle}>pilih file<input type="file" multiple onChange={handleFileSelect} style={{ display: "none" }} /></label>
                  </p>
                  <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
                    Mendukung PNG, JPG, PDF, XLSX, CSV hingga 10MB
                  </p>
                </div>

                {formData.attachments.length > 0 && (
                  <div style={attachmentsContainerStyle}>
                    {formData.attachments.map((file, i) => (
                      <div key={i} style={attachmentItemStyle}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", overflow: "hidden" }}>
                          <FileText size={16} color="var(--green-primary)" />
                          <span style={{ fontSize: "12px", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                            {file.name}
                          </span>
                          <span style={{ fontSize: "10px", color: "var(--text-muted)" }}>({file.size})</span>
                        </div>
                        <button type="button" onClick={() => removeAttachment(i)} style={removeAttachBtn}>
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Stakeholders CC Tag Input */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>CC Pemangku Kepentingan (Opsional)</label>
                <div style={tagInputContainerStyle}>
                  <Users size={16} color="var(--text-muted)" style={{ marginLeft: "12px" }} />
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", flexGrow: 1, padding: "4px 8px" }}>
                    {formData.ccList.map((email) => (
                      <span key={email} style={ccTagStyle}>
                        <span>{email}</span>
                        <X size={12} style={{ cursor: "pointer" }} onClick={() => removeCc(email)} />
                      </span>
                    ))}
                    <input
                      type="text"
                      placeholder={formData.ccList.length === 0 ? "Ketik alamat email lalu tekan Enter" : "Tambah lagi..."}
                      value={ccInput}
                      onChange={(e) => setCcInput(e.target.value)}
                      onKeyDown={handleAddCc}
                      style={ccInputStyle}
                    />
                  </div>
                </div>
              </div>

              {/* Form Navigation Controls */}
              <div style={formControlsStyle}>
                <button type="button" onClick={handleBack} style={secondaryBtnStyle} className="btn-spring">
                  Kembali
                </button>
                <button type="submit" style={primaryBtnStyle} className="btn-spring">
                  <span>Tinjau Permintaan</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* STEP 3: REVIEW & SUBMIT */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.25 }}
            style={formSectionStyle}
          >
            <div style={titleAreaStyle}>
              <h1 style={{ fontWeight: 700, fontSize: "24px" }}>Review Your Request</h1>
              <p style={{ color: "var(--text-muted)", fontSize: "14px", marginTop: "4px" }}>
                Make sure all details are accurate before submitting to the team queue.
              </p>
            </div>

            <div style={reviewCardStyle}>
              <div style={reviewHeaderStyle}>
                <div>
                  <span className="micro" style={{ color: "var(--green-primary)", fontWeight: 700 }}>
                    {category} Ticket
                  </span>
                  <h2 style={{ fontSize: "20px", fontWeight: 700, marginTop: "4px" }}>{formData.title}</h2>
                </div>
                <button onClick={() => setStep(2)} style={editLinkStyle}>Edit</button>
              </div>

              <div style={reviewGridStyle}>
                <div style={reviewItemStyle}>
                  <span style={reviewLabelStyle}>Skala Prioritas</span>
                  <span style={{ fontWeight: 600, color: "var(--text-muted)" }}>Ditentukan oleh Kepala Tim</span>
                </div>
                <div style={reviewItemStyle}>
                  <span style={reviewLabelStyle}>Target Deadline</span>
                  <span style={{ fontWeight: 600, color: "var(--text-muted)" }}>Ditentukan oleh Kepala Tim</span>
                </div>
                {category === "Data Request" && (
                  <div style={reviewItemStyle}>
                    <span style={reviewLabelStyle}>Output Format</span>
                    <span style={{ fontWeight: 600 }}>{formData.outputFormat}</span>
                  </div>
                )}
                {formData.dataSources.length > 0 && (
                  <div style={reviewItemStyle}>
                    <span style={reviewLabelStyle}>Data Sources</span>
                    <span style={{ fontWeight: 600 }}>{formData.dataSources.join(", ")}</span>
                  </div>
                )}
              </div>

              <div style={{ borderTop: "1px solid var(--border)", paddingTop: "16px", marginTop: "16px", textAlign: "left" }}>
                <span style={reviewLabelStyle}>Detailed Description</span>
                <p style={{ fontSize: "14px", marginTop: "6px", whiteSpace: "pre-line", color: "var(--text-primary)", lineHeight: 1.5 }}>
                  {formData.description}
                </p>
              </div>

              <div style={{ borderTop: "1px solid var(--border)", paddingTop: "16px", marginTop: "16px", textAlign: "left" }}>
                <span style={reviewLabelStyle}>Business Impact</span>
                <p style={{ fontSize: "14px", marginTop: "6px", color: "var(--text-primary)", lineHeight: 1.5 }}>
                  {formData.businessImpact}
                </p>
              </div>

              {formData.attachments.length > 0 && (
                <div style={{ borderTop: "1px solid var(--border)", paddingTop: "16px", marginTop: "16px", textAlign: "left" }}>
                  <span style={reviewLabelStyle}>Attachments ({formData.attachments.length})</span>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "8px" }}>
                    {formData.attachments.map((file, i) => (
                      <span key={i} style={{ 
                        display: "inline-flex", 
                        alignItems: "center", 
                        gap: "6px", 
                        fontSize: "12px", 
                        backgroundColor: "var(--bg-surface)", 
                        padding: "4px 10px", 
                        borderRadius: "var(--radius-sm)",
                        border: "1px solid var(--border)"
                      }}>
                        <FileText size={14} color="var(--green-primary)" />
                        {file.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {formData.ccList.length > 0 && (
                <div style={{ borderTop: "1px solid var(--border)", paddingTop: "16px", marginTop: "16px", textAlign: "left" }}>
                  <span style={reviewLabelStyle}>Stakeholders In CC</span>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "8px" }}>
                    {formData.ccList.map((email) => (
                      <span key={email} style={ccTagStyle}>
                        {email}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div style={{ marginTop: "24px" }}>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                style={{
                  ...submitBtnStyle,
                  backgroundColor: isSubmitting ? "var(--yellow-light)" : "var(--yellow-accent)",
                  color: isSubmitting ? "#D97706" : "var(--text-primary)"
                }}
                className="btn-spring"
              >
                {isSubmitting ? (
                  <div style={spinnerStyle} />
                ) : (
                  <>
                    <Send size={18} />
                    <span>Submit Request to Queue</span>
                  </>
                )}
              </button>
              <p style={{ color: "var(--text-muted)", fontSize: "12px", marginTop: "12px", textAlign: "center" }}>
                By submitting, your request will be routed immediately. You will receive notifications when we assign it or update status.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Styling definitions
const containerStyle = {
  maxWidth: "760px",
  margin: "0 auto",
  padding: "12px 0px"
};

const headerNavStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "8px 0",
  marginBottom: "24px"
};

const backBtnStyle = {
  display: "flex",
  alignItems: "center",
  gap: "6px",
  backgroundColor: "transparent",
  color: "var(--text-primary)",
  border: "1.5px solid var(--border)",
  padding: "0 14px",
  height: "36px",
  borderRadius: "var(--radius-sm)",
  fontWeight: 600,
  cursor: "pointer",
  fontSize: "13px"
};

const stepsIndicatorStyle = {
  display: "flex",
  alignItems: "center",
  gap: "6px"
};

const stepDotStyle = {
  width: "24px",
  height: "24px",
  borderRadius: "50%",
  color: "white",
  fontWeight: 700,
  fontSize: "12px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "background-color var(--transition-normal)"
};

const stepLineStyle = {
  width: "48px",
  height: "2.5px",
  borderRadius: "1px",
  transition: "background-color var(--transition-normal)"
};

const formSectionStyle = {
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-xl)",
  padding: "36px",
  boxShadow: "var(--shadow-1)",
  border: "1px solid var(--border)"
};

const titleAreaStyle = {
  textAlign: "left",
  marginBottom: "28px",
  borderBottom: "1px solid var(--border)",
  paddingBottom: "16px"
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
  gap: "16px"
};

const catCardStyle = {
  borderRadius: "var(--radius-lg)",
  padding: "20px",
  cursor: "pointer",
  display: "flex",
  alignItems: "flex-start",
  gap: "16px",
  position: "relative",
  transition: "border var(--transition-normal), background-color var(--transition-normal)"
};

const checkBadgeStyle = {
  position: "absolute",
  top: "12px",
  right: "12px",
  width: "18px",
  height: "18px",
  borderRadius: "50%",
  backgroundColor: "var(--green-primary)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "var(--shadow-1)"
};

const iconWrapperStyle = {
  padding: "10px",
  borderRadius: "var(--radius-md)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0
};

const formStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "24px"
};

const inputGroupStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  textAlign: "left"
};

const labelStyle = {
  fontSize: "13.5px",
  fontWeight: 700,
  color: "var(--text-primary)"
};

const inputStyle = {
  width: "100%",
  border: "1.5px solid var(--border)",
  borderRadius: "var(--radius-md)",
  outline: "none",
  transition: "border-color var(--transition-normal)",
  fontSize: "14px"
};

const chipsRowStyle = {
  display: "flex",
  flexWrap: "wrap",
  gap: "8px",
  marginTop: "4px"
};

const chipBtnStyle = {
  padding: "6px 14px",
  borderRadius: "var(--radius-full)",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  outline: "none"
};

const radioPillStyle = {
  cursor: "pointer"
};

const radioInputStyle = {
  display: "none"
};

const radioLabelStyle = {
  display: "inline-block",
  padding: "8px 16px",
  borderRadius: "var(--radius-md)",
  fontSize: "13px",
  fontWeight: 600,
  transition: "all var(--transition-fast)"
};

const prioritySelectBtn = {
  height: "40px",
  borderRadius: "var(--radius-md)",
  cursor: "pointer",
  fontSize: "13px"
};

const dropzoneStyle = {
  border: "2px dashed var(--border)",
  borderRadius: "var(--radius-lg)",
  padding: "24px",
  textAlign: "center",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  transition: "border-color var(--transition-normal), background-color var(--transition-normal)"
};

const fileLabelStyle = {
  color: "var(--green-primary)",
  textDecoration: "underline",
  cursor: "pointer",
  fontWeight: 700
};

const attachmentsContainerStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
  gap: "10px",
  marginTop: "12px"
};

const attachmentItemStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "8px 12px",
  borderRadius: "var(--radius-md)",
  backgroundColor: "var(--bg-surface)",
  border: "1px solid var(--border)",
  overflow: "hidden"
};

const removeAttachBtn = {
  backgroundColor: "transparent",
  border: "none",
  color: "var(--text-muted)",
  cursor: "pointer",
  padding: "2px"
};

const tagInputContainerStyle = {
  border: "1.5px solid var(--border)",
  borderRadius: "var(--radius-md)",
  minHeight: "40px",
  display: "flex",
  alignItems: "center",
  backgroundColor: "var(--bg-white)",
  padding: "4px 0"
};

const ccTagStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  backgroundColor: "var(--green-light)",
  color: "var(--green-dark)",
  fontSize: "12px",
  fontWeight: 600,
  padding: "4px 10px",
  borderRadius: "var(--radius-full)",
  border: "1px solid #ccefe3"
};

const ccInputStyle = {
  border: "none",
  height: "28px",
  padding: "0 6px",
  fontSize: "13px",
  flexGrow: 1,
  minWidth: "120px",
  outline: "none",
  backgroundColor: "transparent"
};

const formControlsStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  borderTop: "1px solid var(--border)",
  paddingTop: "24px",
  marginTop: "12px"
};

const secondaryBtnStyle = {
  backgroundColor: "transparent",
  color: "var(--text-primary)",
  border: "1.5px solid var(--border)",
  height: "40px",
  padding: "0 20px",
  borderRadius: "var(--radius-md)",
  fontWeight: 600,
  cursor: "pointer"
};

const primaryBtnStyle = {
  backgroundColor: "var(--yellow-accent)",
  color: "var(--text-primary)",
  border: "none",
  height: "40px",
  padding: "0 20px",
  borderRadius: "var(--radius-md)",
  fontWeight: 700,
  display: "flex",
  alignItems: "center",
  gap: "8px",
  cursor: "pointer"
};

const reviewCardStyle = {
  border: "1.5px solid var(--border)",
  borderRadius: "var(--radius-lg)",
  padding: "24px",
  backgroundColor: "var(--bg-surface)"
};

const reviewHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  marginBottom: "20px"
};

const editLinkStyle = {
  backgroundColor: "transparent",
  color: "var(--green-primary)",
  border: "none",
  fontWeight: 700,
  cursor: "pointer",
  fontSize: "14px"
};

const reviewGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "16px",
  textAlign: "left"
};

const reviewItemStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "4px"
};

const reviewLabelStyle = {
  fontSize: "11px",
  color: "var(--text-muted)",
  textTransform: "uppercase",
  fontWeight: 600,
  letterSpacing: "0.5px"
};

const submitBtnStyle = {
  width: "100%",
  height: "48px",
  borderRadius: "var(--radius-md)",
  border: "none",
  fontWeight: 700,
  fontSize: "15px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "10px",
  cursor: "pointer",
  boxShadow: "var(--shadow-1)"
};

const spinnerStyle = {
  width: "20px",
  height: "20px",
  border: "2.5px solid rgba(0,0,0,0.1)",
  borderTop: "2.5px solid var(--green-primary)",
  borderRadius: "50%",
  animation: "spin 1s linear infinite"
};
