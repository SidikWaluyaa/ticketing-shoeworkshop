import React, { useEffect, useContext } from "react";
import { AppContext } from "../context/AppContext";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from "lucide-react";

export default function ToastContainer() {
  const { toasts, removeToast } = useContext(AppContext);

  return (
    <div style={containerStyle}>
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={removeToast} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastItem({ toast, onClose }) {
  const { id, title, desc, type } = toast;

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, 5000);
    return () => clearTimeout(timer);
  }, [id, onClose]);

  const config = {
    success: {
      borderColor: "var(--green-primary)",
      icon: <CheckCircle2 size={18} color="var(--green-primary)" />,
      bgColor: "#F0FDF4"
    },
    info: {
      borderColor: "var(--info)",
      icon: <Info size={18} color="var(--info)" />,
      bgColor: "#EFF6FF"
    },
    warning: {
      borderColor: "var(--warning)",
      icon: <AlertTriangle size={18} color="var(--warning)" />,
      bgColor: "#FFFBEB"
    },
    error: {
      borderColor: "var(--error)",
      icon: <XCircle size={18} color="var(--error)" />,
      bgColor: "var(--error-light)"
    }
  };

  const current = config[type] || config.success;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 50, y: -20, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 50, scale: 0.9, transition: { duration: 0.2 } }}
      style={{
        ...toastStyle,
        borderLeft: `4px solid ${current.borderColor}`
      }}
      className="btn-spring"
    >
      <div style={innerStyle}>
        <div style={{ ...iconContainerStyle, backgroundColor: current.bgColor }}>
          {current.icon}
        </div>
        <div style={contentStyle}>
          <div style={titleStyle}>{title}</div>
          <div style={descStyle}>{desc}</div>
        </div>
        <button onClick={() => onClose(id)} style={closeButtonStyle}>
          <X size={16} color="var(--text-muted)" />
        </button>
      </div>
      {/* Auto dismiss progress bar */}
      <div
        style={{
          ...progressStyle,
          backgroundColor: current.borderColor,
          animation: "progressShrink 5s linear forwards"
        }}
      />
    </motion.div>
  );
}

// Styling (Plain CSS-in-JS to align with Vanilla CSS & avoid Tailwind)
const containerStyle = {
  position: "fixed",
  top: "24px",
  right: "24px",
  zIndex: 9999,
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  maxWidth: "340px",
  pointerEvents: "none"
};

const toastStyle = {
  backgroundColor: "var(--bg-white)",
  boxShadow: "var(--shadow-4)",
  borderRadius: "var(--radius-lg)",
  width: "340px",
  position: "relative",
  overflow: "hidden",
  pointerEvents: "auto",
  borderTopRightRadius: "var(--radius-lg)",
  borderBottomRightRadius: "var(--radius-lg)"
};

const innerStyle = {
  display: "flex",
  alignItems: "flex-start",
  padding: "14px 16px",
  gap: "12px"
};

const iconContainerStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "32px",
  height: "32px",
  borderRadius: "var(--radius-md)",
  flexShrink: 0
};

const contentStyle = {
  flexGrow: 1,
  display: "flex",
  flexDirection: "column",
  gap: "2px"
};

const titleStyle = {
  fontSize: "14px",
  fontWeight: 600,
  color: "var(--text-primary)"
};

const descStyle = {
  fontSize: "13px",
  fontWeight: 400,
  color: "var(--text-muted)"
};

const closeButtonStyle = {
  border: "none",
  background: "none",
  cursor: "pointer",
  padding: "2px",
  borderRadius: "var(--radius-xs)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "background-color var(--transition-fast)"
};

const progressStyle = {
  position: "absolute",
  bottom: 0,
  left: 0,
  height: "2px",
  width: "100%"
};
