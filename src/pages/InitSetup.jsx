import React, { useState } from "react";
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, updatePassword } from "firebase/auth";
import { doc, setDoc, getDocs, deleteDoc, collection } from "firebase/firestore";
import app, { db } from "../firebaseClient";

// 3 akun internal Shoeworkshop
const ACCOUNTS = [
  {
    key: "quil",
    email: "quil@shoeworkshop.com",
    name: "Quil",
    role: "Head / Admin",
    dept: "Data Analyst / Management",
    avatar: "QU",
    password: "sw12345",
  },
  {
    key: "noneng",
    email: "noneng@shoeworkshop.com",
    name: "Noneng",
    role: "Assignee (Data)",
    dept: "Tim Data",
    avatar: "NO",
    password: "sw12345",
  },
  {
    key: "sidik",
    email: "sidik@shoeworkshop.com",
    name: "Sidik",
    role: "Assignee (WebDev)",
    dept: "Tim WebDev",
    avatar: "SI",
    password: "sw12345",
  },
];

export default function InitSetup() {
  const [logs, setLogs] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const [isCleaning, setIsCleaning] = useState(false);

  const addLog = (msg, type = "info") =>
    setLogs((prev) => [...prev, { msg, type, time: new Date().toLocaleTimeString() }]);

  const handleClearTickets = async () => {
    if (!window.confirm("Hapus SEMUA tiket dan notifikasi dari Firestore? Ini tidak bisa dibatalkan.")) return;
    setIsCleaning(true);
    setLogs([]);
    try {
      const ticketsSnap = await getDocs(collection(db, "tickets"));
      for (const d of ticketsSnap.docs) {
        await deleteDoc(doc(db, "tickets", d.id));
      }
      addLog(`🗑️ Dihapus ${ticketsSnap.size} tiket.`, "success");

      const notifSnap = await getDocs(collection(db, "notifications"));
      for (const d of notifSnap.docs) {
        await deleteDoc(doc(db, "notifications", d.id));
      }
      addLog(`🗑️ Dihapus ${notifSnap.size} notifikasi.`, "success");
      addLog("✅ Database tiket bersih. Siap mulai dari awal.", "success");
    } catch (err) {
      addLog(`❌ Gagal: ${err.message}`, "error");
    }
    setIsCleaning(false);
  };

  const handleSetup = async () => {
    setIsRunning(true);
    setLogs([]);
    let success = 0;

    for (const acc of ACCOUNTS) {
      let tempApp;
      try {
        addLog(`⏳ Membuat akun: ${acc.email}...`, "info");
        tempApp = initializeApp(app.options, `SetupApp_${acc.key}_${Date.now()}`);
        const tempAuth = getAuth(tempApp);
        const cred = await createUserWithEmailAndPassword(tempAuth, acc.email, acc.password);
        await signOut(tempAuth);

        await setDoc(doc(db, "profiles", acc.key), {
          id: acc.key,
          email: acc.email,
          name: acc.name,
          role: acc.role,
          dept: acc.dept,
          avatar: acc.avatar,
          status: "offline",
          authId: cred.user.uid,
          password: acc.password,
        });

        addLog(`✅ Berhasil: ${acc.name} (${acc.email})`, "success");
        success++;
      } catch (err) {
        if (err.code === "auth/email-already-in-use") {
          // Akun ada — cek apakah passwordnya benar
          addLog(`🔑 Akun ada, memverifikasi password (${acc.password}): ${acc.email}...`, "info");
          try {
            const testCred = await signInWithEmailAndPassword(tempAuth, acc.email, acc.password);
            await signOut(tempAuth);
            // Password benar, update Firestore saja
            await setDoc(doc(db, "profiles", acc.key), {
              id: acc.key,
              email: acc.email,
              name: acc.name,
              role: acc.role,
              dept: acc.dept,
              avatar: acc.avatar,
              status: "offline",
              authId: testCred.user.uid,
              password: acc.password,
            });
            addLog(`✅ Terverifikasi: ${acc.name} — password OK`, "success");
            success++;
          } catch (signInErr) {
            // Password baru gagal, coba sign in dengan password lama "shoeworkshop123" untuk di-migrate
            addLog(`🔄 Password baru salah, mencoba migrasi dari password lama 'shoeworkshop123'...`, "warn");
            try {
              const oldCred = await signInWithEmailAndPassword(tempAuth, acc.email, "shoeworkshop123");
              addLog(`🔑 Berhasil masuk dengan password lama! Mengupdate password ke '${acc.password}'...`, "info");
              await updatePassword(oldCred.user, acc.password);
              await signOut(tempAuth);

              // Update Firestore profile
              await setDoc(doc(db, "profiles", acc.key), {
                id: acc.key,
                email: acc.email,
                name: acc.name,
                role: acc.role,
                dept: acc.dept,
                avatar: acc.avatar,
                status: "offline",
                authId: oldCred.user.uid,
                password: acc.password,
              });

              addLog(`✅ Migrasi Sukses: Password ${acc.name} telah diupdate ke '${acc.password}'`, "success");
              success++;
            } catch (migrationErr) {
              addLog(`❌ Migrasi gagal: ${migrationErr.message}. Hapus akun ini di Firebase Console > Authentication lalu jalankan ulang setup.`, "error");
            }
          }
        } else {
          addLog(`❌ Gagal: ${acc.email} — ${err.message}`, "error");
        }
      } finally {
        if (tempApp) {
          try { await deleteApp(tempApp); } catch (_) {}
        }
      }
    }

    if (success === ACCOUNTS.length) {
      addLog("🎉 Setup selesai! Semua akun siap digunakan.", "success");
      setIsDone(true);
    } else {
      addLog(`⚠️  Setup selesai dengan ${ACCOUNTS.length - success} error.`, "warn");
    }
    setIsRunning(false);
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        {/* Header */}
        <div style={{ marginBottom: "28px", textAlign: "center" }}>
          <div style={iconBadgeStyle}>🔧</div>
          <h1 style={{ fontSize: "22px", fontWeight: 700, marginTop: "12px", color: "#0f172a" }}>
            Inisialisasi Sistem
          </h1>
          <p style={{ color: "#64748b", fontSize: "13px", marginTop: "6px" }}>
            Buat 3 akun internal Shoeworkshop di Firebase sekali saja.
          </p>
        </div>

        {/* Account list preview */}
        <div style={{ marginBottom: "24px" }}>
          {ACCOUNTS.map((acc) => (
            <div key={acc.key} style={accRowStyle}>
              <div style={avatarStyle}>{acc.avatar}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: "13px", color: "#0f172a" }}>{acc.name}</div>
                <div style={{ fontSize: "11px", color: "#64748b", fontFamily: "monospace" }}>{acc.email}</div>
              </div>
              <span style={roleBadgeStyle(acc.role)}>{acc.role.split(" (")[0]}</span>
            </div>
          ))}
          <div style={{ textAlign: "center", fontSize: "12px", color: "#94a3b8", marginTop: "8px" }}>
            Password semua akun: <code style={{ backgroundColor: "#f1f5f9", padding: "2px 6px", borderRadius: "4px" }}>sw12345</code>
          </div>
        </div>

        {/* Run button */}
        {!isDone && (
          <button
            onClick={handleSetup}
            disabled={isRunning}
            style={{
              ...btnStyle,
              backgroundColor: isRunning ? "#94a3b8" : "#16a34a",
              cursor: isRunning ? "not-allowed" : "pointer",
            }}
          >
            {isRunning ? "⏳ Sedang berjalan..." : "🚀 Jalankan Setup"}
          </button>
        )}

        {/* Tombol bersihkan tiket */}
        <button
          onClick={handleClearTickets}
          disabled={isCleaning}
          style={{
            ...btnStyle,
            backgroundColor: isCleaning ? "#94a3b8" : "#ef4444",
            cursor: isCleaning ? "not-allowed" : "pointer",
            marginTop: "8px",
          }}
        >
          {isCleaning ? "⏳ Membersihkan..." : "🗑️ Hapus Semua Tiket & Notifikasi"}
        </button>

        {isDone && (
          <a href="/" style={{ ...btnStyle, textDecoration: "none", backgroundColor: "#f59e0b", color: "#0f172a", textAlign: "center", marginTop: "8px" }}>
            ✅ Selesai — Klik untuk ke halaman Login
          </a>
        )}

        {/* Log output */}
        {logs.length > 0 && (
          <div style={logBoxStyle}>
            {logs.map((l, i) => (
              <div key={i} style={{ color: logColor(l.type), marginBottom: "4px", fontSize: "13px" }}>
                <span style={{ color: "#94a3b8", marginRight: "6px", fontSize: "11px" }}>{l.time}</span>
                {l.msg}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function roleBadgeStyle(role) {
  const colors = {
    "Head / Admin": { bg: "#fef3c7", color: "#92400e" },
    "Assignee (Data)": { bg: "#dcfce7", color: "#166534" },
    "Assignee (WebDev)": { bg: "#dbeafe", color: "#1e40af" },
    Requester: { bg: "#f3e8ff", color: "#6b21a8" },
  };
  const c = colors[role] || { bg: "#f1f5f9", color: "#475569" };
  return {
    fontSize: "10px",
    fontWeight: 700,
    backgroundColor: c.bg,
    color: c.color,
    padding: "3px 8px",
    borderRadius: "999px",
    whiteSpace: "nowrap",
  };
}

function logColor(type) {
  return { success: "#16a34a", error: "#dc2626", warn: "#d97706", info: "#475569" }[type];
}

const pageStyle = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#f8fafc",
  padding: "24px",
};

const cardStyle = {
  backgroundColor: "#ffffff",
  borderRadius: "16px",
  padding: "36px",
  boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
  width: "100%",
  maxWidth: "460px",
  border: "1px solid #e2e8f0",
};

const iconBadgeStyle = {
  width: "52px",
  height: "52px",
  borderRadius: "14px",
  backgroundColor: "#f0fdf4",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "26px",
  margin: "0 auto",
  border: "1.5px solid #bbf7d0",
};

const accRowStyle = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  padding: "10px 12px",
  backgroundColor: "#f8fafc",
  borderRadius: "10px",
  marginBottom: "8px",
  border: "1px solid #e2e8f0",
};

const avatarStyle = {
  width: "36px",
  height: "36px",
  borderRadius: "50%",
  backgroundColor: "#dcfce7",
  color: "#166534",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: 700,
  fontSize: "12px",
  flexShrink: 0,
};

const btnStyle = {
  display: "block",
  width: "100%",
  padding: "12px",
  borderRadius: "10px",
  border: "none",
  color: "#ffffff",
  fontWeight: 700,
  fontSize: "14px",
  marginTop: "4px",
};

const logBoxStyle = {
  marginTop: "20px",
  backgroundColor: "#f8fafc",
  borderRadius: "10px",
  padding: "14px",
  border: "1px solid #e2e8f0",
  maxHeight: "200px",
  overflowY: "auto",
  fontFamily: "monospace",
};
