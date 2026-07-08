import React, { createContext, useState, useEffect } from "react";
import { USERS } from "../db";
import app, { auth, db } from "../firebaseClient";
import { initializeApp, deleteApp } from "firebase/app";
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  getAuth
} from "firebase/auth";
import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy
} from "firebase/firestore";

export const AppContext = createContext();

// Helper to translate status visually
export const getStatusIndo = (status) => {
  const statusMap = {
    "Open": "Terbuka",
    "In Review": "Dalam Tinjauan",
    "In Progress": "Sedang Dikerjakan",
    "Waiting for Info": "Menunggu Info",
    "Done": "Selesai",
    "Cancelled": "Dibatalkan"
  };
  return statusMap[status] || status;
};

// Helper to translate role visually
export const getRoleIndo = (role) => {
  const roleMap = {
    "Requester": "Pemohon",
    "Assignee (Data)": "Pelaksana (Data)",
    "Assignee (WebDev)": "Pelaksana (WebDev)",
    "Head / Admin": "Kepala Tim / Admin"
  };
  return roleMap[role] || role;
};

// Helper to sort tickets by priority first, then by created date descending
export const sortTickets = (list) => {
  const getPriorityRank = (code) => {
    if (code === "P1") return 1;
    if (code === "P2") return 2;
    if (code === "P3") return 3;
    if (code === "P4") return 4;
    return 5; // PENDING or unknown
  };
  return [...list].sort((a, b) => {
    const rankA = getPriorityRank(a.priorityCode);
    const rankB = getPriorityRank(b.priorityCode);
    if (rankA !== rankB) return rankA - rankB;
    return new Date(b.created) - new Date(a.created); // tie-breaker
  });
};

// Helper to format relative time in Indonesian
const formatRelativeTime = (isoString) => {
  if (!isoString) return "Baru saja";
  const diffMs = new Date() - new Date(isoString);
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Baru saja";
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Kemarin";
  return new Date(isoString).toLocaleDateString("id-ID", { day: 'numeric', month: 'short' });
};

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [profiles, setProfiles] = useState([]); 
  const [toasts, setToasts] = useState([]);
  const [isSupabaseActive, setIsSupabaseActive] = useState(true); // Maintain for App.jsx compatibility

  // Theme state: defaults to light, reads from localStorage if exists
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("rp_theme");
    return savedTheme || "light";
  });

  // Sync theme class to html element and persist
  useEffect(() => {
    localStorage.setItem("rp_theme", theme);
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  // Run database checking and seeding once on app mount
  useEffect(() => {
    checkAndSeedDatabase();
  }, []);

  // Toast System Actions
  const addToast = (title, desc, type = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, title, desc, type }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // --- DATABASE SEEDING ENGINE (AUTO-RUN FOR NEW DATABASES) ---
  const checkAndSeedDatabase = async () => {
    try {
      const profilesSnapshot = await getDocs(collection(db, "profiles"));
      if (profilesSnapshot.empty) {
        console.log("🔥 [Firebase] Firestore empty! Seeding initial data...");

        const DEFAULT_PASSWORD = "sw12345";

        // 1. Seed Auth and Profiles
        for (const key of Object.keys(USERS)) {
          const u = USERS[key];
          const email = `${key}@shoeworkshop.com`;
          let authUid = "";
          let tempApp;

          try {
            // Register account in Firebase Auth using secondary app in background
            tempApp = initializeApp(app.options, `TempSeedApp_${key}`);
            const tempAuth = getAuth(tempApp);
            const userCredential = await createUserWithEmailAndPassword(tempAuth, email, DEFAULT_PASSWORD);
            authUid = userCredential.user.uid;
            await signOut(tempAuth);
          } catch (signUpErr) {
            console.warn(`Auth account ${email} might already exist or failed:`, signUpErr.message);
          } finally {
            if (tempApp) {
              await deleteApp(tempApp);
            }
          }

          await setDoc(doc(db, "profiles", key), {
            id: key,
            email: email,
            name: u.name,
            role: u.role,
            dept: u.dept,
            avatar: u.avatar,
            status: "online",
            authId: authUid
          });
        }

        console.log("⚡ [Firebase] Profile seeding completed successfully!");
      }
    } catch (err) {
      console.error("❌ Seeding failed:", err);
    }
  };

  // --- FIREBASE DATA FETCHING ---

  const fetchProfiles = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "profiles"));
      const list = [];
      querySnapshot.forEach((docSnap) => {
        list.push({ ...docSnap.data(), id: docSnap.id });
      });
      setProfiles(list);
    } catch (err) {
      console.error("fetchProfiles failed:", err);
    }
  };

  const fetchTickets = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "tickets"));
      const list = [];
      querySnapshot.forEach((docSnap) => {
        const t = docSnap.data();
        list.push({
          id: docSnap.id,
          category: t.category,
          subteam: t.subteam,
          title: t.title,
          description: t.description,
          status: t.status,
          priority: t.priority,
          priorityCode: t.priorityCode || t.priority_code || "PENDING",
          assignee: t.assignee || null,
          requester: t.requester,
          deadline: t.deadline,
          businessImpact: t.businessImpact || "",
          outputFormat: t.outputFormat || "Lainnya",
          dataSources: t.dataSources || [],
          created: t.created || new Date().toISOString(),
          updated: t.updated || new Date().toISOString(),
          attachments: t.attachments || [],
          rating: t.rating !== undefined ? t.rating : null,
          ratingComment: t.ratingComment || "",
          comments: t.comments ? [...t.comments]
            .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
            .map(c => ({
              id: c.id,
              user: c.user,
              time: formatRelativeTime(c.created_at),
              text: c.text,
              isInternal: c.isInternal
            })) : [],
          activities: t.activities ? [...t.activities]
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .map(a => ({
              user: a.user_name,
              text: a.text,
              time: formatRelativeTime(a.created_at)
            })) : []
        });
      });

      // Sort by priority first (P1 -> P2 -> P3 -> P4 -> PENDING), then by created date descending
      setTickets(sortTickets(list));
    } catch (err) {
      console.error("Fetch tickets failed:", err);
      addToast(
        "Koneksi Gagal",
        "Gagal mengambil tiket dari server cloud. Silakan periksa koneksi internet Anda.",
        "error"
      );
    }
  };

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const q = query(
        collection(db, "notifications"),
        where("user", "==", user.id)
      );
      const querySnapshot = await getDocs(q);
      const list = [];
      querySnapshot.forEach((docSnap) => {
        const n = docSnap.data();
        list.push({
          id: docSnap.id,
          ticketId: n.ticketId,
          user: n.user,
          title: n.title,
          desc: n.desc,
          time: formatRelativeTime(n.created_at),
          isRead: n.isRead,
          type: n.type,
          created_at: n.created_at
        });
      });
      // Sort descending by created_at
      list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setNotifications(list);
    } catch (err) {
      console.error("Fetch notifications failed:", err);
    }
  };

  // Sync Auth State Changes on Load
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Fetch corresponding Firestore profile
          const q = query(collection(db, "profiles"), where("email", "==", firebaseUser.email));
          const qSnap = await getDocs(q);
          if (!qSnap.empty) {
            const pDoc = qSnap.docs[0];
            setUser({ ...pDoc.data(), id: pDoc.id });
          } else {
            // Fallback dynamically created profile
            const emailKey = firebaseUser.email.split('@')[0].toLowerCase();
            const matchedMock = USERS[emailKey] || { name: firebaseUser.email, role: "Requester", dept: "Customer Service", avatar: "US" };
            const newProfile = {
              id: emailKey,
              email: firebaseUser.email,
              name: matchedMock.name,
              role: matchedMock.role,
              dept: matchedMock.dept,
              avatar: matchedMock.avatar,
              status: "online",
              authId: firebaseUser.uid
            };
            await setDoc(doc(db, "profiles", emailKey), newProfile);
            setUser(newProfile);
          }
        } catch (err) {
          console.error("Auth state handling failed:", err);
        }
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // Fetch related collections once authenticated
  useEffect(() => {
    if (user) {
      fetchProfiles();
      fetchTickets();
      fetchNotifications();
    }
  }, [user]);

  // --- ACTIONS ---

  const markAllNotifsRead = async () => {
    if (!user) return;
    try {
      const q = query(
        collection(db, "notifications"),
        where("user", "==", user.id),
        where("isRead", "==", false)
      );
      const querySnapshot = await getDocs(q);
      for (const notifDoc of querySnapshot.docs) {
        await updateDoc(doc(db, "notifications", notifDoc.id), { isRead: true });
      }
      await fetchNotifications();
      addToast("Notifikasi Diperbarui", "Semua notifikasi telah ditandai sebagai dibaca.", "info");
    } catch (err) {
      console.error("markAllNotifsRead failed:", err);
      addToast("Error", "Gagal memperbarui status notifikasi.", "error");
    }
  };

  const markNotifRead = async (id) => {
    try {
      await updateDoc(doc(db, "notifications", id), { isRead: true });
      await fetchNotifications();
    } catch (err) {
      console.error("markNotifRead failed:", err);
      addToast("Error", "Gagal memperbarui status notifikasi.", "error");
    }
  };

  // Main login routine: sign in and verify profile
  const login = async (email, password) => {
    try {
      const loginTimeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("NETWORK_TIMEOUT")), 45000)
      );

      const authPromise = signInWithEmailAndPassword(auth, email, password);

      const userCredential = await Promise.race([
        authPromise,
        loginTimeout
      ]);

      const firebaseUser = userCredential.user;

      // Fetch or link profile
      const userKey = email.split('@')[0].toLowerCase();
      const docRef = doc(db, "profiles", userKey);
      const docSnap = await getDoc(docRef);

      let profile = null;
      if (docSnap.exists()) {
        profile = { ...docSnap.data(), id: docSnap.id };
        await updateDoc(docRef, { authId: firebaseUser.uid });
      } else {
        const matchedMock = USERS[userKey] || { name: email, role: "Requester", dept: "Customer Service", avatar: "US" };
        profile = {
          id: userKey,
          email: email,
          name: matchedMock.name,
          role: matchedMock.role,
          dept: matchedMock.dept,
          avatar: matchedMock.avatar,
          status: "online",
          authId: firebaseUser.uid
        };
        await setDoc(docRef, profile);
      }

      setUser(profile);
      return null; // successful
    } catch (err) {
      console.error("Login failed:", err);
      const msg = err.code || err.message || "";
      if (msg.includes("wrong-password") || msg.includes("invalid-credential") || msg.includes("user-not-found")) {
        return "Email atau kata sandi salah.";
      }
      if (msg.includes("too-many-requests")) {
        return "Terlalu banyak percobaan masuk. Silakan tunggu beberapa menit.";
      }
      if (msg === "NETWORK_TIMEOUT" || msg.includes("fetch") || msg.includes("network")) {
        return "Koneksi ke server terputus atau terblokir. Pastikan jaringan Anda stabil.";
      }
      return `Login gagal: ${err.message || err}`;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setTickets([]);
      setNotifications([]);
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const changeUser = async (userId) => {
    try {
      const docRef = doc(db, "profiles", userId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const profile = { ...docSnap.data(), id: docSnap.id };
        setUser(profile);
        addToast("Peran Dialihkan", `Melihat sebagai ${profile.name} (${getRoleIndo(profile.role)})`, "info");
      } else {
        addToast("Gagal Dialihkan", "Profil tidak ditemukan di database cloud.", "error");
      }
    } catch (err) {
      console.error("changeUser failed:", err);
      addToast("Koneksi Gagal", "Gagal mengalihkan peran.", "error");
    }
  };

  // Submit new Ticket
  const addTicket = async (formData) => {
    const newIdCode = formData.category.toLowerCase().includes("data") || formData.category.toLowerCase().includes("pipeline") || formData.category.toLowerCase().includes("dashboard") ? "DA" : "WD";
    const serial = Math.floor(100 + Math.random() * 900);
    const id = `${newIdCode}-${serial}`;

    let subteam = "Flexible";
    if (["Website Feature", "Bug Report", "Dev Task / Integration"].includes(formData.category)) {
      subteam = "Tim WebDev";
    } else if (["Data Request", "Dashboard & Report", "Pipeline / ETL"].includes(formData.category)) {
      subteam = "Tim Data";
    }

    try {
      const nowIso = new Date().toISOString();
      const ticketData = {
        category: formData.category,
        subteam,
        title: formData.title,
        description: formData.description,
        status: "Open",
        priority: "Belum Ditentukan",
        priorityCode: "PENDING",
        requester: user.id,
        assignee: null,
        deadline: null,
        businessImpact: formData.businessImpact || "",
        outputFormat: formData.outputFormat || "Lainnya",
        dataSources: formData.dataSources || [],
        created: nowIso,
        updated: nowIso,
        attachments: [],
        rating: null,
        ratingComment: "",
        comments: [],
        activities: [{
          user_name: user.name,
          text: `Tiket dibuat oleh ${user.name}`,
          created_at: nowIso
        }]
      };

      await setDoc(doc(db, "tickets", id), ticketData);

      // Notify Heads
      const headsQuery = query(collection(db, "profiles"), where("role", "==", "Head / Admin"));
      const headsSnap = await getDocs(headsQuery);
      headsSnap.forEach(async (headDoc) => {
        await addDoc(collection(db, "notifications"), {
          ticketId: id,
          user: headDoc.id,
          title: `Tiket Baru: #${id} telah diajukan`,
          desc: `Kategori: ${formData.category} - "${formData.title}"`,
          type: "create",
          isRead: false,
          created_at: nowIso
        });
      });

      addToast("Permintaan Terkirim!", `#${id} sekarang berstatus Terbuka di Firebase.`, "success");
      await fetchTickets();
      return id;
    } catch (err) {
      console.error("addTicket failed:", err);
      addToast("Gagal Membuat Tiket", "Koneksi ke database cloud terputus/bermasalah.", "error");
      return null;
    }
  };

  // Assign Pelaksana
  const assignTicket = async (ticketId, assigneeId) => {
    try {
      let assigneeName = "Belum ditugaskan";
      if (assigneeId) {
        const pSnap = await getDoc(doc(db, "profiles", assigneeId));
        if (pSnap.exists()) assigneeName = pSnap.data().name;
      }

      const nowIso = new Date().toISOString();
      const ticketRef = doc(db, "tickets", ticketId);
      const ticketSnap = await getDoc(ticketRef);
      if (!ticketSnap.exists()) throw new Error("Ticket not found");
      const tData = ticketSnap.data();

      const updatedActivities = [...(tData.activities || []), {
        user_name: user.name,
        text: `Tiket ditugaskan kepada ${assigneeName}`,
        created_at: nowIso
      }];

      await updateDoc(ticketRef, {
        assignee: assigneeId || null,
        status: 'In Review',
        activities: updatedActivities,
        updated: nowIso
      });

      // Create notifications
      if (assigneeId) {
        await addDoc(collection(db, "notifications"), {
          ticketId,
          user: assigneeId,
          title: `Tiket #${ticketId} ditugaskan kepada Anda`,
          desc: `Kepala Tim menugaskan Anda untuk: "${tData.title}"`,
          type: "assign",
          isRead: false,
          created_at: nowIso
        });
      }

      await addDoc(collection(db, "notifications"), {
        ticketId,
        user: tData.requester,
        title: `Tiket #${ticketId} ditugaskan ke ${assigneeName}`,
        desc: `Pekerjaan telah ditugaskan kepada ${assigneeName}`,
        type: "assign",
        isRead: false,
        created_at: nowIso
      });

      setTickets(prev => prev.map(t =>
        t.id === ticketId ? { ...t, assignee: assigneeId || null, status: "In Review", updated: nowIso } : t
      ));
      addToast("Pelaksana Diperbarui", "Tiket berhasil ditugaskan.", "success");
    } catch (err) {
      console.error("assignTicket failed:", err);
      addToast("Koneksi Gagal", "Gagal memperbarui pelaksana.", "error");
    }
  };

  // Priority update (Head-only triage)
  const updateTicketPriority = async (ticketId, priorityText, priorityCode) => {
    try {
      const nowIso = new Date().toISOString();
      const ticketRef = doc(db, "tickets", ticketId);
      const ticketSnap = await getDoc(ticketRef);
      if (!ticketSnap.exists()) throw new Error("Ticket not found");
      const tData = ticketSnap.data();

      const updatedActivities = [...(tData.activities || []), {
        user_name: user.name,
        text: `Prioritas diubah menjadi "${priorityText}" oleh Kepala Tim`,
        created_at: nowIso
      }];

      await updateDoc(ticketRef, {
        priority: priorityText,
        priorityCode: priorityCode,
        activities: updatedActivities,
        updated: nowIso
      });

      await addDoc(collection(db, "notifications"), {
        ticketId,
        user: tData.requester,
        title: `Prioritas Tiket #${ticketId} Diperbarui`,
        desc: `Prioritas tiket Anda telah diatur ke: ${priorityText}`,
        type: "info",
        isRead: false,
        created_at: nowIso
      });

      setTickets(prev => sortTickets(prev.map(t =>
        t.id === ticketId ? { ...t, priority: priorityText, priorityCode: priorityCode, updated: nowIso } : t
      )));
      addToast("Prioritas Diperbarui", `Skala prioritas berhasil diatur ke ${priorityText}.`, "success");
    } catch (err) {
      console.error("updateTicketPriority failed:", err);
      addToast("Koneksi Gagal", "Gagal memperbarui prioritas.", "error");
    }
  };

  // Target deadline update (Head-only triage)
  const updateTicketDeadline = async (ticketId, newDeadline) => {
    try {
      const nowIso = new Date().toISOString();
      const ticketRef = doc(db, "tickets", ticketId);
      const ticketSnap = await getDoc(ticketRef);
      if (!ticketSnap.exists()) throw new Error("Ticket not found");
      const tData = ticketSnap.data();

      const deadlineText = newDeadline ? newDeadline : "Belum Ditentukan";
      const updatedActivities = [...(tData.activities || []), {
        user_name: user.name,
        text: `Tenggat waktu target diubah menjadi "${deadlineText}" oleh Kepala Tim`,
        created_at: nowIso
      }];

      await updateDoc(ticketRef, {
        deadline: newDeadline || null,
        activities: updatedActivities,
        updated: nowIso
      });

      await addDoc(collection(db, "notifications"), {
        ticketId,
        user: tData.requester,
        title: `Tenggat Waktu Tiket #${ticketId} Diperbarui`,
        desc: `Tenggat waktu target tiket Anda telah diatur ke: ${deadlineText}`,
        type: "info",
        isRead: false,
        created_at: nowIso
      });

      setTickets(prev => prev.map(t =>
        t.id === ticketId ? { ...t, deadline: newDeadline || null, updated: nowIso } : t
      ));
      addToast("Tenggat Waktu Diperbarui", `Tenggat waktu berhasil diatur ke ${deadlineText}.`, "success");
    } catch (err) {
      console.error("updateTicketDeadline failed:", err);
      addToast("Koneksi Gagal", "Gagal memperbarui tenggat waktu.", "error");
    }
  };

  // Ticket Status update
  const updateTicketStatus = async (ticketId, newStatus) => {
    try {
      const nowIso = new Date().toISOString();
      const ticketRef = doc(db, "tickets", ticketId);
      const ticketSnap = await getDoc(ticketRef);
      if (!ticketSnap.exists()) throw new Error("Ticket not found");
      const tData = ticketSnap.data();

      const updatedActivities = [...(tData.activities || []), {
        user_name: user.name,
        text: `Status diubah menjadi "${getStatusIndo(newStatus)}" oleh ${user.name}`,
        created_at: nowIso
      }];

      await updateDoc(ticketRef, {
        status: newStatus,
        activities: updatedActivities,
        updated: nowIso
      });

      const notifyTarget = user.id === tData.requester ? tData.assignee : tData.requester;
      if (notifyTarget) {
        await addDoc(collection(db, "notifications"), {
          ticketId,
          user: notifyTarget,
          title: `Status Tiket #${ticketId}: ${getStatusIndo(newStatus)}`,
          desc: `${user.name} mengubah status menjadi: "${getStatusIndo(newStatus)}"`,
          type: newStatus === "Done" ? "success" : "info",
          isRead: false,
          created_at: nowIso
        });
      }

      setTickets(prev => prev.map(t =>
        t.id === ticketId ? { ...t, status: newStatus, updated: nowIso } : t
      ));
      addToast("Status Diperbarui", `Status tiket diubah menjadi ${getStatusIndo(newStatus)}.`, "success");
    } catch (err) {
      console.error("updateTicketStatus failed:", err);
      addToast("Koneksi Gagal", "Gagal memperbarui status tiket.", "error");
    }
  };

  // Add Comment
  const addComment = async (ticketId, text, isInternal = false) => {
    try {
      const nowIso = new Date().toISOString();
      const ticketRef = doc(db, "tickets", ticketId);
      const ticketSnap = await getDoc(ticketRef);
      if (!ticketSnap.exists()) throw new Error("Ticket not found");
      const tData = ticketSnap.data();

      const newComment = {
        id: `c_${Math.random().toString(36).substring(2, 9)}`,
        user: user.id,
        text,
        isInternal,
        created_at: nowIso
      };

      const updatedComments = [...(tData.comments || []), newComment];
      const updatedActivities = [...(tData.activities || []), {
        user_name: user.name,
        text: `${user.name} menambahkan komentar`,
        created_at: nowIso
      }];

      await updateDoc(ticketRef, {
        comments: updatedComments,
        activities: updatedActivities,
        updated: nowIso
      });

      // Notification Targets
      const targets = new Set();
      if (user.id !== tData.requester) targets.add(tData.requester);
      if (tData.assignee && user.id !== tData.assignee) targets.add(tData.assignee);

      const headsSnap = await getDocs(query(collection(db, "profiles"), where("role", "==", "Head / Admin")));
      headsSnap.forEach(hDoc => {
        if (user.id !== hDoc.id) targets.add(hDoc.id);
      });

      for (const targetId of targets) {
        await addDoc(collection(db, "notifications"), {
          ticketId,
          user: targetId,
          title: `${user.name} berkomentar pada #${ticketId}`,
          desc: `"${text.substring(0, 40)}${text.length > 40 ? "..." : ""}"`,
          type: "comment",
          isRead: false,
          created_at: nowIso
        });
      }

      setTickets(prev => prev.map(t => {
        if (t.id !== ticketId) return t;
        const newC = { id: newComment.id, user: newComment.user, time: "Baru saja", text: newComment.text, isInternal: newComment.isInternal };
        return { ...t, comments: [...t.comments, newC], updated: nowIso };
      }));
      addToast("Komentar Ditambahkan", isInternal ? "Catatan internal berhasil diposting." : "Komentar publik berhasil diposting.", "success");
    } catch (err) {
      console.error("addComment failed:", err);
      addToast("Koneksi Gagal", "Gagal memposting komentar.", "error");
    }
  };

  // Submit Customer Rating
  const addRating = async (ticketId, rating, ratingComment) => {
    try {
      const nowIso = new Date().toISOString();
      const ticketRef = doc(db, "tickets", ticketId);
      const ticketSnap = await getDoc(ticketRef);
      if (!ticketSnap.exists()) throw new Error("Ticket not found");
      const tData = ticketSnap.data();

      const updatedActivities = [...(tData.activities || []), {
        user_name: user.name,
        text: `Tiket dinilai ${rating}/5 bintang oleh pemohon`,
        created_at: nowIso
      }];

      await updateDoc(ticketRef, {
        rating,
        ratingComment,
        status: "Done",
        activities: updatedActivities,
        updated: nowIso
      });

      // Notify assignee and heads
      const targets = new Set();
      if (tData.assignee) targets.add(tData.assignee);

      const headsSnap = await getDocs(query(collection(db, "profiles"), where("role", "==", "Head / Admin")));
      headsSnap.forEach(hDoc => targets.add(hDoc.id));

      for (const targetId of targets) {
        await addDoc(collection(db, "notifications"), {
          ticketId,
          user: targetId,
          title: `Penilaian diterima untuk #${ticketId}`,
          desc: `${user.name} menilai tiket ini ${rating} bintang: "${ratingComment}"`,
          type: "success",
          isRead: false,
          created_at: nowIso
        });
      }

      setTickets(prev => prev.map(t =>
        t.id === ticketId ? { ...t, rating, ratingComment, status: "Done", updated: nowIso } : t
      ));
      addToast("Ulasan Terkirim", "Terima kasih atas penilaian Anda!", "success");
    } catch (err) {
      console.error("addRating failed:", err);
      addToast("Koneksi Gagal", "Gagal mengirimkan penilaian.", "error");
    }
  };

  const updateUserStatus = async (newStatus) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, "profiles", user.id), { status: newStatus });
      setUser(prev => ({ ...prev, status: newStatus }));
    } catch (err) {
      console.error("updateUserStatus failed:", err);
      addToast("Gagal", "Tidak dapat memperbarui status.", "error");
    }
  };

  const deleteTicket = async (ticketId) => {
    try {
      // Hapus tiket
      await deleteDoc(doc(db, "tickets", ticketId));

      // Hapus notifikasi terkait tiket ini
      const notifQ = query(collection(db, "notifications"), where("ticketId", "==", ticketId));
      const notifSnap = await getDocs(notifQ);
      for (const n of notifSnap.docs) {
        await deleteDoc(doc(db, "notifications", n.id));
      }

      setTickets((prev) => prev.filter((t) => t.id !== ticketId));
      addToast("Tiket Dihapus", `#${ticketId} berhasil dihapus permanen.`, "success");
    } catch (err) {
      console.error("deleteTicket failed:", err);
      addToast("Gagal Menghapus", "Tidak dapat menghapus tiket dari database.", "error");
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        profiles,
        tickets,
        notifications,
        toasts,
        theme,
        toggleTheme,
        addToast,
        removeToast,
        markAllNotifsRead,
        markNotifRead,
        login,
        logout,
        changeUser,
        addTicket,
        assignTicket,
        updateTicketPriority,
        updateTicketDeadline,
        updateTicketStatus,
        addComment,
        addRating,
        deleteTicket,
        updateUserStatus,
        USERS,
        isSupabaseActive,
        fetchProfiles
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
