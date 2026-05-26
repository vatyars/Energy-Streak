import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";
import { db } from "./firebase";
const ADMIN_PASSWORD = "vatyaadmin";
function FlameIcon() {
  return <span style={{ fontSize: 20 }}>🔥</span>;
}
function Avatar({ name }) {
  return (
    <div
      style={{
        width: 42,
        height: 42,
        borderRadius: "50%",
        background: "linear-gradient(135deg,#ff6b35,#ff4757)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "white",
        fontWeight: "bold",
        fontSize: 18,
      }}
    >
      {name?.[0]?.toUpperCase()}
    </div>
  );
}
export default function App() {
  const [users, setUsers] = useState([]);
  const [screen, setScreen] = useState("home");
  const [nameInput, setNameInput] = useState("");
  const [actionInput, setActionInput] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [adminInput, setAdminInput] = useState("");
  const [adminMode, setAdminMode] = useState(false);
  // REALTIME FIREBASE
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "users"),
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setUsers(data);
        if (currentUser) {
          const updatedUser = data.find(
            (u) => u.id === currentUser.id
          );
          if (updatedUser) {
            setCurrentUser(updatedUser);
          }
        }
      }
    );
    return () => unsub();
  }, [currentUser]);
  // JOIN USER
  const joinUser = async () => {
    if (!nameInput.trim()) return;
    const existingUser = users.find(
      (u) =>
        u.name.toLowerCase() ===
        nameInput.toLowerCase()
    );
    if (existingUser) {
      setCurrentUser(existingUser);
    } else {
      const docRef = await addDoc(
        collection(db, "users"),
        {
          name: nameInput,
          streak: 0,
          actions: [],
        }
      );
      setCurrentUser({
        id: docRef.id,
        name: nameInput,
        streak: 0,
        actions: [],
      });
    }
    setNameInput("");
    setScreen("log");
  };
  // ADD STREAK
  const logAction = async () => {
    if (!actionInput.trim()) return;
    const userRef = doc(
      db,
      "users",
      currentUser.id
    );
    await updateDoc(userRef, {
      streak: currentUser.streak + 1,
      actions: [
        actionInput,
        ...currentUser.actions,
      ],
    });
    setActionInput("");
  };
  // DELETE USER
  const deleteUser = async (id) => {
    await deleteDoc(doc(db, "users", id));
  };
  // RESET ALL USERS
  const resetAllUsers = async () => {
    const confirmReset = window.confirm(
      "Yakin mau reset semua leaderboard?"
    );
    if (!confirmReset) return;
    for (const user of users) {
      await deleteDoc(doc(db, "users", user.id));
    }
    setCurrentUser(null);
  };
  // ADMIN LOGIN
  const loginAdmin = () => {
    if (adminInput === ADMIN_PASSWORD) {
      setAdminMode(true);
      alert("Admin mode aktif 🔥");
    } else {
      alert("Password salah");
    }
  };
  const sortedUsers = [...users].sort(
    (a, b) => b.streak - a.streak
  );
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0a0f",
        color: "white",
        fontFamily: "sans-serif",
        padding: 20,
      }}
    >
      {/* HEADER */}
      <div style={{ textAlign: "center", marginBottom: 30 }}>
        <h1 style={{ fontSize: 40 }}>
          Energy
          <span style={{ color: "#ff6b35" }}>
            Streak
          </span>
        </h1>
        <p style={{ color: "#999" }}>
          Gerakan hemat energi mahasiswa 🔥
        </p>
      </div>
      {/* NAVBAR */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 10,
          marginBottom: 30,
          flexWrap: "wrap",
        }}
      >
        {[
          "home",
          "log",
          "leaderboard",
          "admin",
        ].map((tab) => (
          <button
            key={tab}
            onClick={() => setScreen(tab)}
            style={{
              padding: "10px 18px",
              borderRadius: 12,
              border: "none",
              background:
                screen === tab
                  ? "linear-gradient(135deg,#ff6b35,#ff4757)"
                  : "#1b1b24",
              color: "white",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            {tab.toUpperCase()}
          </button>
        ))}
      </div>
      {/* HOME */}
      {screen === "home" && (
        <div
          style={{
            maxWidth: 500,
            margin: "0 auto",
            background: "#16161f",
            padding: 25,
            borderRadius: 20,
          }}
        >
          <h2>🌍 Aksi kecil, dampak nyata</h2>
          <p
            style={{
              color: "#999",
              marginTop: 10,
            }}
          >
            Join challenge dan catat aksi hemat
            energi kamu di kampus setiap hari.
          </p>
          {!currentUser ? (
            <>
              <input
                placeholder="Masukkan nama..."
                value={nameInput}
                onChange={(e) =>
                  setNameInput(e.target.value)
                }
                style={{
                  width: "100%",
                  padding: 14,
                  marginTop: 20,
                  borderRadius: 12,
                  border: "none",
                  background: "#0a0a0f",
                  color: "white",
                }}
              />
              <button
                onClick={joinUser}
                style={{
                  width: "100%",
                  marginTop: 15,
                  padding: 14,
                  borderRadius: 12,
                  border: "none",
                  background:
                    "linear-gradient(135deg,#ff6b35,#ff4757)",
                  color: "white",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                🔥 Join Sekarang
              </button>
            </>
          ) : (
            <div style={{ marginTop: 20 }}>
              <h3>
                Halo, {currentUser.name} 🔥
              </h3>
              <p>
                Streak kamu:{" "}
                {currentUser.streak}
              </p>
            </div>
          )}
        </div>
      )}
      {/* LOG */}
      {screen === "log" && (
        <div
          style={{
            maxWidth: 500,
            margin: "0 auto",
            background: "#16161f",
            padding: 25,
            borderRadius: 20,
          }}
        >
          {!currentUser ? (
            <p>Join dulu ya 🔥</p>
          ) : (
            <>
              <h2>⚡ Log Aktivitas</h2>
              <textarea
                rows={4}
                placeholder="Contoh: Bawa tumbler ke kampus"
                value={actionInput}
                onChange={(e) =>
                  setActionInput(e.target.value)
                }
                style={{
                  width: "100%",
                  marginTop: 20,
                  padding: 14,
                  borderRadius: 12,
                  border: "none",
                  background: "#0a0a0f",
                  color: "white",
                  resize: "none",
                }}
              />
              <button
                onClick={logAction}
                style={{
                  width: "100%",
                  marginTop: 15,
                  padding: 14,
                  borderRadius: 12,
                  border: "none",
                  background:
                    "linear-gradient(135deg,#ff6b35,#ff4757)",
                  color: "white",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                🔥 Tambah Streak
              </button>
              <div style={{ marginTop: 25 }}>
                <h3>Riwayat Aksi</h3>
                {currentUser.actions.map(
                  (a, i) => (
                    <div
                      key={i}
                      style={{
                        background: "#0f0f16",
                        padding: 12,
                        borderRadius: 12,
                        marginTop: 10,
                      }}
                    >
                      {a}
                    </div>
                  )
                )}
              </div>
            </>
          )}
        </div>
      )}
      {/* LEADERBOARD */}
      {screen === "leaderboard" && (
        <div
          style={{
            maxWidth: 700,
            margin: "0 auto",
          }}
        >
          <h2 style={{ marginBottom: 20 }}>
            🏆 Leaderboard
          </h2>
          {sortedUsers.map((u, i) => (
            <div
              key={u.id}
              style={{
                background: "#16161f",
                padding: 18,
                borderRadius: 18,
                marginBottom: 12,
                display: "flex",
                justifyContent:
                  "space-between",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: 14,
                  alignItems: "center",
                }}
              >
                <Avatar name={u.name} />
                <div>
                  <h3>
                    #{i + 1} {u.name}
                  </h3>
                  <p
                    style={{
                      color: "#999",
                      fontSize: 14,
                    }}
                  >
                    {u.actions?.[0]}
                  </p>
                </div>
              </div>
              <div
                style={{ textAlign: "right" }}
              >
                <h2>
                  <FlameIcon /> {u.streak}
                </h2>
                {adminMode && (
                  <button
                    onClick={() =>
                      deleteUser(u.id)
                    }
                    style={{
                      marginTop: 10,
                      background: "red",
                      border: "none",
                      color: "white",
                      padding: "8px 12px",
                      borderRadius: 10,
                      cursor: "pointer",
                    }}
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {/* ADMIN */}
      {screen === "admin" && (
        <div
          style={{
            maxWidth: 500,
            margin: "0 auto",
            background: "#16161f",
            padding: 25,
            borderRadius: 20,
          }}
        >
          {!adminMode ? (
            <>
              <h2>🔐 Admin Login</h2>
              <input
                type="password"
                placeholder="Password admin"
                value={adminInput}
                onChange={(e) =>
                  setAdminInput(e.target.value)
                }
                style={{
                  width: "100%",
                  padding: 14,
                  marginTop: 20,
                  borderRadius: 12,
                  border: "none",
                  background: "#0a0a0f",
                  color: "white",
                }}
              />
              <button
                onClick={loginAdmin}
                style={{
                  width: "100%",
                  marginTop: 15,
                  padding: 14,
                  borderRadius: 12,
                  border: "none",
                  background:
                    "linear-gradient(135deg,#ff6b35,#ff4757)",
                  color: "white",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                Login Admin
              </button>
            </>
          ) : (
            <>
              <h2>🔥 ADMIN MODE</h2>
              <button
                onClick={resetAllUsers}
                style={{
                  width: "100%",
                  marginTop: 20,
                  padding: 14,
                  borderRadius: 12,
                  border: "none",
                  background: "red",
                  color: "white",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                RESET SEMUA USER
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}