import React, { useState, useContext, useEffect } from "react";
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, updatePassword, signOut } from "firebase/auth";
import { doc, setDoc, updateDoc, deleteDoc } from "firebase/firestore";
import app, { db } from "../firebaseClient";
import { AppContext, getRoleIndo } from "../context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import { 
  UserPlus, 
  Users, 
  Shield, 
  Briefcase, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  KeyRound, 
  Mail, 
  User, 
  Eye,
  EyeOff,
  Loader2 
} from "lucide-react";

export default function ManageAccounts() {
  const { profiles, addToast, fetchProfiles, user } = useContext(AppContext);
  
  // States for new user form
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "Requester",
    dept: "Customer Service"
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // States for inline editing
  const [editingProfileId, setEditingProfileId] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    role: "",
    dept: "",
    status: "",
    newPassword: "" // Kosong berarti tidak ganti password
  });

  // Track which profile rows have password visible
  const [visiblePasswordIds, setVisiblePasswordIds] = useState(new Set());
  // Track which row is in password-change mode (separate from general edit)
  const [changingPasswordId, setChangingPasswordId] = useState(null);
  const [newPwInput, setNewPwInput] = useState("");
  const [isSavingPw, setIsSavingPw] = useState(false);

  // Ensure profiles are fetched when mounting this page
  useEffect(() => {
    if (fetchProfiles) {
      fetchProfiles();
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Create new user account via dynamic secondary client to prevent admin logout
  const handleCreateAccount = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      addToast("Formulir Belum Lengkap", "Harap isi Nama, Email, dan Kata Sandi.", "error");
      return;
    }

    if (formData.password.length < 6) {
      addToast("Kata Sandi Terlalu Pendek", "Kata sandi minimal harus terdiri dari 6 karakter.", "error");
      return;
    }

    setIsSubmitting(true);
    let secondaryApp;
    try {
      // 1. Inisialisasi Firebase App sekunder
      secondaryApp = initializeApp(app.options, "SecondaryApp");
      const secondaryAuth = getAuth(secondaryApp);

      // 2. Buat user di Firebase Auth menggunakan app sekunder
      const userCredential = await createUserWithEmailAndPassword(
        secondaryAuth,
        formData.email,
        formData.password
      );
      const firebaseUser = userCredential.user;

      // 3. Sign out dari app sekunder segera agar tidak menumpuk session
      await signOut(secondaryAuth);

      // 4. Tambahkan profil ke Firestore (termasuk password untuk keperluan internal)
      const userKey = formData.email.split('@')[0].toLowerCase();
      await setDoc(doc(db, "profiles", userKey), {
        id: userKey,
        email: formData.email.toLowerCase(),
        name: formData.name,
        role: formData.role,
        dept: formData.dept,
        avatar: formData.name.substring(0, 2).toUpperCase(),
        status: "offline",
        authId: firebaseUser.uid,
        password: formData.password // simpan untuk keperluan internal head
      });

      addToast(
        "Akun Berhasil Dibuat", 
        `Pengguna ${formData.name} (${formData.email}) telah terdaftar dengan aman di cloud.`, 
        "success"
      );

      // Reset form
      setFormData({
        name: "",
        email: "",
        password: "",
        role: "Requester",
        dept: "Customer Service"
      });

      // Refresh list
      if (fetchProfiles) {
        await fetchProfiles();
      }
    } catch (err) {
      console.error("Sign up failure:", err);
      let errorMsg = err.message || "Terjadi kesalahan jaringan database.";
      if (err.code === "auth/email-already-in-use") {
        errorMsg = "Alamat email ini sudah digunakan oleh akun lain.";
      } else if (err.code === "auth/weak-password") {
        errorMsg = "Kata sandi terlalu lemah. Gunakan minimal 6 karakter.";
      } else if (err.code === "auth/invalid-email") {
        errorMsg = "Format alamat email tidak valid.";
      }
      addToast("Gagal Mendaftarkan Akun", errorMsg, "error");
    } finally {
      if (secondaryApp) {
        try {
          await deleteApp(secondaryApp);
        } catch (delErr) {
          console.error("Error deleting secondary app:", delErr);
        }
      }
      setIsSubmitting(false);
    }
  };

  // Start inline editing
  const startEditing = (p) => {
    setEditingProfileId(p.id);
    setEditForm({
      name: p.name,
      role: p.role,
      dept: p.dept || "",
      status: p.status || "online",
      newPassword: ""
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  // Toggle visibility password for a specific row
  const togglePasswordVisibility = (id) => {
    setVisiblePasswordIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Change password using secondary Firebase App
  const handleChangePassword = async (profile) => {
    if (!newPwInput || newPwInput.length < 6) {
      addToast("Password Terlalu Pendek", "Password baru minimal 6 karakter.", "error");
      return;
    }
    setIsSavingPw(true);
    let tempApp;
    try {
      const oldPassword = profile.password;
      if (!oldPassword) {
        addToast("Error", "Password lama tidak ditemukan di database. Hapus dan buat ulang akun ini.", "error");
        return;
      }

      // Sign in as target user using secondary app
      tempApp = initializeApp(app.options, `PwChangeApp_${profile.id}`);
      const tempAuth = getAuth(tempApp);
      const cred = await signInWithEmailAndPassword(tempAuth, profile.email, oldPassword);
      
      // Update password in Firebase Auth
      await updatePassword(cred.user, newPwInput);
      await signOut(tempAuth);

      // Update password in Firestore profile
      await updateDoc(doc(db, "profiles", profile.id), { password: newPwInput });

      addToast("Password Berhasil Diubah", `Password akun ${profile.name} telah diperbarui.`, "success");
      setChangingPasswordId(null);
      setNewPwInput("");
      if (fetchProfiles) await fetchProfiles();
    } catch (err) {
      console.error("Change password failed:", err);
      let msg = err.message || "Gagal mengubah password.";
      if (err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        msg = "Password lama tidak cocok dengan yang tersimpan di Firebase Auth. Mungkin password sudah diubah sebelumnya.";
      }
      addToast("Gagal Ubah Password", msg, "error");
    } finally {
      if (tempApp) { try { await deleteApp(tempApp); } catch(_) {} }
      setIsSavingPw(false);
    }
  };

  // Save profile updates
  const handleUpdateProfile = async (id) => {
    if (!editForm.name.trim()) {
      addToast("Nama Kosong", "Nama pengguna tidak boleh kosong.", "error");
      return;
    }

    // Jika ada password baru, validasi dulu
    if (editForm.newPassword && editForm.newPassword.length < 6) {
      addToast("Password Terlalu Pendek", "Password baru minimal 6 karakter.", "error");
      return;
    }

    try {
      const updateData = {
        name: editForm.name,
        role: editForm.role,
        dept: editForm.dept,
        status: editForm.status
      };

      // Jika ada password baru, ganti via secondary app
      if (editForm.newPassword) {
        const profileData = profiles.find(p => p.id === id);
        const oldPassword = profileData?.password;
        if (oldPassword) {
          let tempApp;
          try {
            tempApp = initializeApp(app.options, `PwEditApp_${id}`);
            const tempAuth = getAuth(tempApp);
            const cred = await signInWithEmailAndPassword(tempAuth, profileData.email, oldPassword);
            await updatePassword(cred.user, editForm.newPassword);
            await signOut(tempAuth);
            updateData.password = editForm.newPassword;
          } finally {
            if (tempApp) { try { await deleteApp(tempApp); } catch(_) {} }
          }
        }
      }

      await updateDoc(doc(db, "profiles", id), updateData);

      addToast("Profil Berhasil Diubah", `Detail akun ${editForm.name} telah berhasil diperbarui.`, "success");
      setEditingProfileId(null);

      if (fetchProfiles) {
        await fetchProfiles();
      }
    } catch (err) {
      console.error("Profile update failed:", err);
      addToast("Gagal Mengubah Profil", err.message || "Gagal mengirimkan perubahan.", "error");
    }
  };

  // Delete profile
  const handleDeleteProfile = async (id, name) => {
    if (id === user.id) {
      addToast("Aksi Ditolak", "Anda tidak dapat menghapus akun Anda sendiri.", "error");
      return;
    }

    if (!window.confirm(`Apakah Anda yakin ingin menghapus profil ${name}? Tindakan ini bersifat permanen.`)) {
      return;
    }

    try {
      await deleteDoc(doc(db, "profiles", id));

      addToast("Profil Dihapus", `Profil untuk ${name} telah dihapus dari sistem.`, "success");
      
      if (fetchProfiles) {
        await fetchProfiles();
      }
    } catch (err) {
      console.error("Delete profile failed:", err);
      addToast("Gagal Menghapus Profil", err.message || "Gagal memproses penghapusan.", "error");
    }
  };

  const roles = ["Requester", "Assignee (Data)", "Assignee (WebDev)", "Head / Admin"];
  const depts = [
    "Customer Service",
    "Customer Care",
    "Marketing ads",
    "Gudang",
    "Workshop Hijau",
    "Workshop Abu"
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      style={containerStyle}
    >
      <div style={gridStyle}>
        
        {/* PANEL KIRI: FORM PENDAFTARAN AKUN */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <UserPlus size={20} style={{ color: "var(--green-primary)" }} />
            <h3 style={cardTitleStyle}>Registrasi Pengguna Baru</h3>
          </div>
          <p style={cardSubtitleStyle}>
            Daftarkan akun anggota baru langsung ke database cloud. Email konfirmasi akan diotomatisasi.
          </p>

          <form onSubmit={handleCreateAccount} style={formStyle}>
            
            <div style={inputGroupStyle}>
              <label style={labelStyle}>Nama Lengkap</label>
              <div style={inputWrapperStyle}>
                <User size={16} style={inputIconStyle} />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Misal: Andi Wijaya"
                  style={inputStyle}
                  required
                />
              </div>
            </div>

            <div style={inputGroupStyle}>
              <label style={labelStyle}>Alamat Email Resmi</label>
              <div style={inputWrapperStyle}>
                <Mail size={16} style={inputIconStyle} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="name@shoeworkshop.com"
                  style={inputStyle}
                  required
                />
              </div>
            </div>

            <div style={inputGroupStyle}>
              <label style={labelStyle}>Kata Sandi Awal</label>
              <div style={inputWrapperStyle}>
                <KeyRound size={16} style={inputIconStyle} />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Minimal 6 karakter"
                  style={inputStyle}
                  required
                />
              </div>
            </div>

            <div style={rowStyle}>
              <div style={{ ...inputGroupStyle, flex: 1 }}>
                <label style={labelStyle}>Hak Akses Peran</label>
                <div style={inputWrapperStyle}>
                  <Shield size={16} style={inputIconStyle} />
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    style={selectStyle}
                  >
                    {roles.map((r) => (
                      <option key={r} value={r}>{getRoleIndo(r)}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ ...inputGroupStyle, flex: 1 }}>
                <label style={labelStyle}>Departemen / Unit</label>
                <div style={inputWrapperStyle}>
                  <Briefcase size={16} style={inputIconStyle} />
                  <select
                    name="dept"
                    value={formData.dept}
                    onChange={handleInputChange}
                    style={selectStyle}
                  >
                    {depts.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                ...submitBtnStyle,
                opacity: isSubmitting ? 0.7 : 1,
                cursor: isSubmitting ? "not-allowed" : "pointer"
              }}
              className="btn-spring"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="spin-animation" style={{ marginRight: "8px" }} />
                  <span>Mendaftarkan...</span>
                </>
              ) : (
                <>
                  <UserPlus size={16} style={{ marginRight: "8px" }} />
                  <span>Daftarkan Pengguna</span>
                </>
              )}
            </button>

          </form>
        </div>

        {/* PANEL KANAN: DAFTAR PENGGUNA & EDIT ROLE */}
        <div style={{ ...cardStyle, flex: 1.5 }}>
          <div style={cardHeaderStyle}>
            <Users size={20} style={{ color: "var(--green-primary)" }} />
            <h3 style={cardTitleStyle}>Kelola Hak Akses Anggota</h3>
          </div>
          <p style={cardSubtitleStyle}>
            Lihat, ubah detail jabatan, departemen, dan peran akses seluruh anggota tim aktif Anda.
          </p>

          <div style={tableContainerStyle}>
            <table style={tableStyle}>
              <thead>
                <tr style={theadRowStyle}>
                  <th style={thStyle}>Pengguna</th>
                  <th style={thStyle}>Peran (Role)</th>
                  <th style={thStyle}>Departemen</th>
                  <th style={thStyle}>Kata Sandi</th>
                  <th style={thStyle}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((p) => {
                  const isEditing = editingProfileId === p.id;
                  return (
                    <tr key={p.id} style={trStyle}>
                      {/* CELL: PENGGUNA */}
                      <td style={tdStyle}>
                        <div style={userCellContainerStyle}>
                          <div style={avatarStyle}>{p.avatar || p.name?.substring(0, 2).toUpperCase()}</div>
                          <div>
                            {isEditing ? (
                              <input
                                type="text"
                                name="name"
                                value={editForm.name}
                                onChange={handleEditChange}
                                style={inlineInputStyle}
                              />
                            ) : (
                              <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>{p.name}</div>
                            )}
                            <div style={{ fontSize: "11px", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{p.email}</div>
                          </div>
                        </div>
                      </td>

                      {/* CELL: PERAN */}
                      <td style={tdStyle}>
                        {isEditing ? (
                          <select
                            name="role"
                            value={editForm.role}
                            onChange={handleEditChange}
                            style={inlineSelectStyle}
                          >
                            {roles.map((r) => (
                              <option key={r} value={r}>{getRoleIndo(r)}</option>
                            ))}
                          </select>
                        ) : (
                          <span style={roleBadgeStyle(p.role)}>
                            {getRoleIndo(p.role)}
                          </span>
                        )}
                      </td>

                      {/* CELL: DEPARTEMEN */}
                      <td style={tdStyle}>
                        {isEditing ? (
                          <select
                            name="dept"
                            value={editForm.dept}
                            onChange={handleEditChange}
                            style={inlineSelectStyle}
                          >
                            {depts.map((d) => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                        ) : (
                          <span style={{ fontSize: "13px", color: "var(--text-primary)" }}>
                            {p.dept || "-"}
                          </span>
                        )}
                      </td>

                      {/* CELL: KATA SANDI — head only */}
                      <td style={tdStyle}>
                        {isEditing ? (
                          /* Password baru opsional saat edit */
                          <input
                            type="text"
                            name="newPassword"
                            value={editForm.newPassword}
                            onChange={handleEditChange}
                            placeholder="Kosongkan jika tidak ganti"
                            style={{ ...inlineInputStyle, width: "160px", fontSize: "12px" }}
                          />
                        ) : changingPasswordId === p.id ? (
                          /* Mode ganti password inline */
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <input
                              type="text"
                              value={newPwInput}
                              onChange={(e) => setNewPwInput(e.target.value)}
                              placeholder="Password baru..."
                              style={{ ...inlineInputStyle, width: "130px", fontSize: "12px" }}
                            />
                            <button
                              onClick={() => handleChangePassword(p)}
                              disabled={isSavingPw}
                              style={saveBtnStyle}
                              title="Simpan Password Baru"
                            >
                              {isSavingPw ? <Loader2 size={12} className="spin-animation" /> : <Check size={12} />}
                            </button>
                            <button
                              onClick={() => { setChangingPasswordId(null); setNewPwInput(""); }}
                              style={cancelBtnStyle}
                              title="Batal"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ) : (
                          /* Tampilkan password dengan toggle show/hide */
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <span style={{
                              fontFamily: "var(--font-mono)",
                              fontSize: "12px",
                              color: "var(--text-primary)",
                              letterSpacing: visiblePasswordIds.has(p.id) ? "0" : "2px"
                            }}>
                              {visiblePasswordIds.has(p.id)
                                ? (p.password || "—")
                                : (p.password ? "••••••••" : "—")
                              }
                            </span>
                            {p.password && (
                              <>
                                <button
                                  onClick={() => togglePasswordVisibility(p.id)}
                                  style={{ ...editBtnStyle, padding: "3px" }}
                                  title={visiblePasswordIds.has(p.id) ? "Sembunyikan" : "Tampilkan"}
                                >
                                  {visiblePasswordIds.has(p.id)
                                    ? <EyeOff size={12} />
                                    : <Eye size={12} />
                                  }
                                </button>
                                <button
                                  onClick={() => {
                                    setChangingPasswordId(p.id);
                                    setNewPwInput("");
                                  }}
                                  style={{ ...editBtnStyle, padding: "3px", color: "#f59e0b", borderColor: "rgba(245,158,11,0.3)" }}
                                  title="Ganti Password"
                                >
                                  <KeyRound size={12} />
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </td>

                      {/* CELL: AKSI */}
                      <td style={tdStyle}>
                        <div style={actionsContainerStyle}>
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => handleUpdateProfile(p.id)}
                                style={saveBtnStyle}
                                title="Simpan Perubahan"
                                className="btn-spring"
                              >
                                <Check size={14} />
                              </button>
                              <button
                                onClick={() => setEditingProfileId(null)}
                                style={cancelBtnStyle}
                                title="Batal"
                                className="btn-spring"
                              >
                                <X size={14} />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => startEditing(p)}
                                style={editBtnStyle}
                                title="Edit Profil"
                                className="btn-spring"
                              >
                                <Edit3 size={14} />
                              </button>
                              <button
                                onClick={() => handleDeleteProfile(p.id, p.name)}
                                style={deleteBtnStyle}
                                disabled={p.id === user.id}
                                title={p.id === user.id ? "Tidak dapat menghapus diri sendiri" : "Hapus Pengguna"}
                                className="btn-spring"
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </motion.div>
  );
}

// STYLING DEFINITIONS (Glassmorphism design matching index.css styles)
const containerStyle = {
  padding: "24px",
  width: "100%",
  boxSizing: "border-box"
};

const gridStyle = {
  display: "flex",
  gap: "24px",
  flexWrap: "wrap",
  width: "100%",
  alignItems: "flex-start"
};

const cardStyle = {
  flex: 1,
  minWidth: "320px",
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-lg)",
  border: "1.5px solid var(--border)",
  boxShadow: "var(--shadow-2)",
  padding: "24px",
  boxSizing: "border-box"
};

const cardHeaderStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  marginBottom: "8px"
};

const cardTitleStyle = {
  fontSize: "18px",
  fontWeight: 700,
  color: "var(--text-primary)",
  margin: 0
};

const cardSubtitleStyle = {
  fontSize: "13px",
  color: "var(--text-muted)",
  marginTop: 0,
  marginBottom: "24px",
  lineHeight: "1.5"
};

const formStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "16px"
};

const inputGroupStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "6px"
};

const labelStyle = {
  fontSize: "12px",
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
  left: "12px",
  color: "var(--text-muted)",
  pointerEvents: "none"
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px 10px 36px",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--border)",
  backgroundColor: "var(--bg-surface)",
  color: "var(--text-primary)",
  fontSize: "13px",
  outline: "none",
  transition: "all var(--transition-fast)",
  boxSizing: "border-box"
};

const selectStyle = {
  width: "100%",
  padding: "10px 12px 10px 36px",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--border)",
  backgroundColor: "var(--bg-surface)",
  color: "var(--text-primary)",
  fontSize: "13px",
  outline: "none",
  boxSizing: "border-box"
};

const rowStyle = {
  display: "flex",
  gap: "12px"
};

const submitBtnStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "100%",
  padding: "11px",
  borderRadius: "var(--radius-md)",
  border: "none",
  backgroundColor: "var(--green-primary)",
  color: "#ffffff",
  fontWeight: 600,
  fontSize: "13px",
  marginTop: "12px",
  boxShadow: "0 4px 10px rgba(34, 197, 94, 0.15)",
  transition: "all var(--transition-fast)"
};

const tableContainerStyle = {
  width: "100%",
  overflowX: "auto",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--border)"
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  textAlign: "left",
  fontSize: "13px"
};

const theadRowStyle = {
  backgroundColor: "var(--bg-surface)"
};

const thStyle = {
  padding: "14px 16px",
  fontSize: "11px",
  fontWeight: 700,
  color: "var(--text-primary)",
  textTransform: "uppercase",
  letterSpacing: "1px",
  backgroundColor: "var(--bg-surface)",
  borderBottom: "2px solid var(--green-primary)"
};

const trStyle = {
  borderBottom: "1px solid var(--border)",
  backgroundColor: "transparent",
  transition: "all var(--transition-fast)"
};

const tdStyle = {
  padding: "12px 16px",
  verticalAlign: "middle"
};

const userCellContainerStyle = {
  display: "flex",
  alignItems: "center",
  gap: "12px"
};

const avatarStyle = {
  width: "36px",
  height: "36px",
  borderRadius: "50%",
  backgroundColor: "var(--green-light)",
  color: "var(--green-primary)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: 700,
  fontSize: "13px",
  flexShrink: 0
};

const roleBadgeStyle = (role) => {
  let bg = "var(--border)";
  let color = "var(--text-muted)";

  if (role === "Head / Admin") {
    bg = "rgba(239, 68, 68, 0.08)";
    color = "#ef4444";
  } else if (role?.includes("Assignee")) {
    bg = "rgba(59, 130, 246, 0.08)";
    color = "#3b82f6";
  } else if (role === "Requester") {
    bg = "rgba(16, 185, 129, 0.08)";
    color = "#10b981";
  }

  return {
    padding: "4px 8px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: 600,
    backgroundColor: bg,
    color: color,
    whiteSpace: "nowrap"
  };
};

const actionsContainerStyle = {
  display: "flex",
  gap: "6px"
};

const editBtnStyle = {
  padding: "6px",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--border)",
  backgroundColor: "var(--bg-surface)",
  color: "var(--text-primary)",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center"
};

const deleteBtnStyle = {
  padding: "6px",
  borderRadius: "var(--radius-md)",
  border: "1px solid rgba(239, 68, 68, 0.2)",
  backgroundColor: "rgba(239, 68, 68, 0.04)",
  color: "#ef4444",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center"
};

const saveBtnStyle = {
  padding: "6px",
  borderRadius: "var(--radius-md)",
  border: "none",
  backgroundColor: "var(--green-primary)",
  color: "#ffffff",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center"
};

const cancelBtnStyle = {
  padding: "6px",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--border)",
  backgroundColor: "var(--bg-surface)",
  color: "var(--text-muted)",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center"
};

const inlineInputStyle = {
  padding: "6px 8px",
  borderRadius: "var(--radius-sm)",
  border: "1px solid var(--green-primary)",
  backgroundColor: "var(--bg-surface)",
  color: "var(--text-primary)",
  fontSize: "13px",
  outline: "none",
  width: "120px"
};

const inlineSelectStyle = {
  padding: "6px 8px",
  borderRadius: "var(--radius-sm)",
  border: "1px solid var(--green-primary)",
  backgroundColor: "var(--bg-surface)",
  color: "var(--text-primary)",
  fontSize: "12px",
  outline: "none"
};
