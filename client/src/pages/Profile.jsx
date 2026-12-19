import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { setName(user?.name || ""); }, [user]);

  return (
    <div className="app-shell">
      <Navbar title="Profile" /><Sidebar />
      <main className="main-content">
        <PageHeader eyebrow="Your account" title="Profile settings" description="Keep your PricePulse account details up to date." />
        <form className="panel form-panel" onSubmit={async (event) => {
          event.preventDefault();
          setError("");
          setMessage("");
          try {
            const response = await updateProfile(name);
            setName(response.data.user.name);
            setMessage("Profile updated");
          } catch (err) {
            setError(err.response?.data?.message || "Unable to update profile");
          }
        }}>
          {error && <div className="alert error">{error}</div>}
          {message && <div className="alert success">{message}</div>}
          <label>Name<input required value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label>Email<input value={user?.email || ""} disabled /></label>
          <button className="button primary">Save changes</button>
        </form>
      </main>
    </div>
  );
}
