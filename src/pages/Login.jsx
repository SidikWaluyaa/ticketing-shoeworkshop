import React, { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";
import { motion } from "framer-motion";
import { KeyRound, Mail, Sparkles, ArrowRight, Eye, EyeOff } from "lucide-react";

export default function Login({ onLoginSuccess }) {
  const { login } = useContext(AppContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    const errorMessage = await login(email.trim(), password);
    if (errorMessage) {
      setErrorMsg(errorMessage);
      setIsLoading(false);
    } else {
      onLoginSuccess();
    }
  };

  // Form animation variables
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 120 } }
  };

  return (
    <div style={containerStyle}>
      {/* LEFT COLUMN: Hero & Floating Visuals (60%) */}
      <div style={leftPanelStyle}>
        <div className="texture-overlay" />
        
        {/* Glow Mesh */}
        <div style={{ ...glowMeshStyle, top: "20%", left: "10%", width: "300px", height: "300px", backgroundColor: "#E8F8F2" }} />
        <div style={{ ...glowMeshStyle, bottom: "10%", right: "10%", width: "400px", height: "400px", backgroundColor: "#1A8F6D" }} />

        {/* Top Info */}
        <div style={heroHeaderStyle}>
          <img src="/sw logo.png" alt="Logo" style={heroLogoStyle} />
          <span style={heroLogoTextStyle}>Request Portal</span>
        </div>

        {/* Floating Cards (As specified in PRD Section 5 - Screen 01) */}
        <div style={floatingAreaStyle}>
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            style={{ ...floatingCardStyle, transform: "rotate(3deg)", left: "20%", top: "20%", "--rot": "3deg" }}
          >
            <div style={cardHeaderStyle}>
              <span className="mono" style={{ color: "var(--green-primary)" }}>#WD-042</span>
              <span style={cardTagStyle}>WebDev</span>
            </div>
            <div style={cardTitleStyle}>Implementasikan toggle mode gelap pada header</div>
            <div style={cardFooterStyle}>
              <span style={cardStatusStyle}>Sedang Dikerjakan</span>
              <span style={cardTimeStyle}>2 jam lalu</span>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            style={{ ...floatingCardStyle, transform: "rotate(-5deg)", right: "20%", top: "35%", "--rot": "-5deg" }}
          >
            <div style={cardHeaderStyle}>
              <span className="mono" style={{ color: "var(--green-primary)" }}>#DA-118</span>
              <span style={{ ...cardTagStyle, backgroundColor: "#E8F8F2", color: "var(--green-primary)" }}>Data</span>
            </div>
            <div style={cardTitleStyle}>Data penjualan bulanan regional April</div>
            <div style={cardFooterStyle}>
              <span style={{ ...cardStatusStyle, backgroundColor: "var(--yellow-light)", color: "#92400e" }}>Dalam Tinjauan</span>
              <span style={cardTimeStyle}>5 jam lalu</span>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            style={{ ...floatingCardStyle, transform: "rotate(7deg)", left: "25%", bottom: "25%", "--rot": "7deg" }}
          >
            <div style={cardHeaderStyle}>
              <span className="mono" style={{ color: "var(--green-primary)" }}>#WD-031</span>
              <span style={cardTagStyle}>WebDev</span>
            </div>
            <div style={cardTitleStyle}>Refaktor payment gateway formulir checkout</div>
            <div style={cardFooterStyle}>
              <span style={{ ...cardStatusStyle, backgroundColor: "#FEF2F2", color: "var(--error)" }}>P1 Kritis</span>
              <span style={cardTimeStyle}>1 hari lalu</span>
            </div>
          </motion.div>
        </div>

        {/* Tagline */}
        <div style={taglineStyle}>
          <h2>Satu tempat untuk setiap permintaan ke WebDev & Data.</h2>
          <p style={{ color: "rgba(255, 255, 255, 0.8)", fontSize: "14px", marginTop: "8px" }}>
            Sistem tiket yang terintegrasi, manajemen beban kerja, dan pelacakan SLA.
          </p>
        </div>
      </div>

      {/* RIGHT COLUMN: Login Form (40%) */}
      <div style={rightPanelStyle}>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          style={formWrapperStyle}
        >
          {/* Header */}
          <motion.div variants={itemVariants} style={{ marginBottom: "32px", textAlign: "left" }}>
            <h2 style={{ fontSize: "28px", fontWeight: 700, marginBottom: "8px" }}>Selamat datang kembali</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
              Masuk untuk mengelola permintaan Anda dan melacak alur kerja.
            </p>
          </motion.div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            
            {/* Error Message */}
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  backgroundColor: "#FEF2F2",
                  color: "#EF4444",
                  padding: "12px",
                  borderRadius: "8px",
                  fontSize: "13px",
                  border: "1px solid #FCA5A5",
                  fontWeight: 500
                }}
              >
                {errorMsg}
              </motion.div>
            )}

            {/* Email */}
            <motion.div variants={itemVariants} style={inputGroupStyle}>
              <label style={labelStyle}>Alamat Email Perusahaan</label>
              <div style={inputWrapperStyle}>
                <Mail size={16} color="var(--text-muted)" style={inputIconStyle} />
                <input
                  type="email"
                  required
                  placeholder="contoh: andi@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </motion.div>

            {/* Password */}
            <motion.div variants={itemVariants} style={inputGroupStyle}>
              <label style={labelStyle}>Kata Sandi Aman</label>
              <div style={inputWrapperStyle}>
                <KeyRound size={16} color="var(--text-muted)" style={inputIconStyle} />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ ...inputStyle, paddingRight: "44px" }}
                />
                {/* Toggle show/hide password */}
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  style={{
                    position: "absolute",
                    right: "14px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "var(--text-muted)",
                    display: "flex",
                    alignItems: "center",
                    padding: 0
                  }}
                  tabIndex={-1}
                  title={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </motion.div>

            {/* Options */}
            <motion.div variants={itemVariants} style={optionsRowStyle}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "13px" }}>
                <input type="checkbox" defaultChecked style={{ width: "16px", height: "16px", accentColor: "var(--green-primary)" }} />
                Ingat saya
              </label>
              <a href="#forgot" style={linkStyle}>Lupa Kata Sandi?</a>
            </motion.div>

            {/* Submit Button (Yellow CTA) */}
            <motion.div variants={itemVariants} style={{ marginTop: "8px" }}>
              <button
                type="submit"
                disabled={isLoading}
                style={{
                  ...submitButtonStyle,
                  backgroundColor: isLoading ? "var(--yellow-light)" : "var(--yellow-accent)",
                  color: isLoading ? "#D97706" : "var(--text-primary)"
                }}
                className="btn-spring"
              >
                {isLoading ? (
                  <div style={spinnerStyle} />
                ) : (
                  <>
                    <span>Masuk ke Portal</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </motion.div>
          </form>

          {/* Divider */}
          <motion.div variants={itemVariants} style={dividerStyle}>
            <span style={dividerTextStyle}>atau lanjutkan dengan</span>
          </motion.div>

          {/* SSO */}
          <motion.div variants={itemVariants}>
            <button
              onClick={() => {
                setEmail("andi@shoeworkshop.com");
                setPassword("");
                setErrorMsg("Silakan masukkan kata sandi Anda untuk melanjutkan.");
              }}
              style={ssoButtonStyle}
              className="btn-spring"
            >
              <Sparkles size={16} color="var(--green-primary)" />
              <span>Masuk dengan Okta SSO</span>
            </button>
          </motion.div>

          {/* Footer Info */}
          <motion.div variants={itemVariants} style={formFooterStyle}>
            Butuh akses? <a href="#admin" style={linkStyle}>Hubungi administrator Anda</a>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

// Styling definitions
const containerStyle = {
  display: "flex",
  minHeight: "100vh",
  width: "100vw",
  overflow: "hidden",
  backgroundColor: "var(--bg-surface)"
};

const leftPanelStyle = {
  width: "60%",
  backgroundColor: "var(--green-primary)",
  position: "relative",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  padding: "48px",
  color: "var(--bg-white)",
  overflow: "hidden"
};

const glowMeshStyle = {
  position: "absolute",
  borderRadius: "50%",
  filter: "blur(120px)",
  opacity: 0.25,
  pointerEvents: "none"
};

const heroHeaderStyle = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  zIndex: 10
};

const heroLogoStyle = {
  width: "48px",
  height: "48px",
  objectFit: "contain",
  backgroundColor: "var(--bg-white)",
  padding: "4px",
  borderRadius: "var(--radius-lg)"
};

const heroLogoTextStyle = {
  fontSize: "24px",
  fontWeight: 700,
  letterSpacing: "-0.5px"
};

const floatingAreaStyle = {
  position: "relative",
  flexGrow: 1,
  width: "100%",
  zIndex: 10
};

const floatingCardStyle = {
  position: "absolute",
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-lg)",
  padding: "16px",
  boxShadow: "var(--shadow-3)",
  color: "var(--text-primary)",
  width: "280px",
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  border: "1.5px solid var(--border)"
};

const cardHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
};

const cardTagStyle = {
  fontSize: "11px",
  fontWeight: 600,
  backgroundColor: "#EFF6FF",
  color: "#1D4ED8",
  padding: "2px 8px",
  borderRadius: "var(--radius-full)"
};

const cardTitleStyle = {
  fontSize: "13px",
  fontWeight: 600,
  textAlign: "left",
  lineHeight: 1.4
};

const cardFooterStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  borderTop: "1px solid var(--border)",
  paddingTop: "10px",
  marginTop: "4px"
};

const cardStatusStyle = {
  fontSize: "11px",
  fontWeight: 600,
  backgroundColor: "var(--green-light)",
  color: "var(--green-primary)",
  padding: "2px 8px",
  borderRadius: "var(--radius-full)"
};

const cardTimeStyle = {
  fontSize: "11px",
  color: "var(--text-muted)"
};

const taglineStyle = {
  zIndex: 10,
  textAlign: "left"
};

const rightPanelStyle = {
  width: "40%",
  backgroundColor: "var(--bg-white)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "48px",
  boxShadow: "-10px 0 30px rgba(0,0,0,0.02)",
  position: "relative",
  zIndex: 20
};

const formWrapperStyle = {
  width: "100%",
  maxWidth: "380px"
};

const inputGroupStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  textAlign: "left"
};

const labelStyle = {
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--text-primary)"
};

const inputWrapperStyle = {
  position: "relative",
  display: "flex",
  alignItems: "center"
};

const inputIconStyle = {
  position: "absolute",
  left: "14px"
};

const inputStyle = {
  width: "100%",
  paddingLeft: "42px"
};

const optionsRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
};

const linkStyle = {
  fontSize: "13px",
  color: "var(--green-primary)",
  textDecoration: "none",
  fontWeight: 600
};

const submitButtonStyle = {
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
  cursor: "pointer"
};

const dividerStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  margin: "24px 0",
  position: "relative"
};

const dividerTextStyle = {
  fontSize: "12px",
  color: "var(--text-muted)",
  backgroundColor: "var(--bg-white)",
  padding: "0 12px",
  zIndex: 1
};

const ssoButtonStyle = {
  width: "100%",
  height: "44px",
  borderRadius: "var(--radius-md)",
  border: "1.5px solid var(--border)",
  backgroundColor: "var(--bg-white)",
  color: "var(--text-primary)",
  fontWeight: 600,
  fontSize: "14px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "10px",
  cursor: "pointer"
};

const formFooterStyle = {
  fontSize: "13px",
  color: "var(--text-muted)",
  marginTop: "24px"
};

const spinnerStyle = {
  width: "20px",
  height: "20px",
  border: "2.5px solid rgba(0,0,0,0.1)",
  borderTop: "2.5px solid var(--green-primary)",
  borderRadius: "50%",
  animation: "spin 1s linear infinite"
};
