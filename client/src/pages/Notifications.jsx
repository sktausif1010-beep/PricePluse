import { useEffect, useState } from "react";
import api from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import PageHeader from "../components/PageHeader";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");

  const load = () => {
    api.get("/notifications")
      .then((response) => setNotifications(response.data.data.notifications))
      .catch((err) => setError(err.response?.data?.message || "Unable to load notifications"));
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    load();
  };

  const markAll = async () => {
    await api.patch("/notifications/read-all");
    load();
  };

  return (
    <div className="app-shell">
      <Navbar title="Notifications" /><Sidebar />
      <main className="main-content">
        <PageHeader eyebrow="Updates" title="Notifications" description="Price drops and account updates, all in one place." actions={notifications.some((item) => !item.isRead) && <button className="button secondary" onClick={markAll}>Mark all read</button>} />
        {error && <div className="alert error">{error}</div>}
        <section className="panel">
          {notifications.length ? notifications.map((item) => (
            <article className={item.isRead ? "alert-row" : "alert-row notification-unread"} key={item._id}>
              <div>
                <h3>{item.product?.name || "PricePulse update"}</h3>
                <p>{item.message}</p>
                <p>{new Date(item.createdAt).toLocaleString("en-IN")}</p>
              </div>
              {!item.isRead && <button className="button secondary" onClick={() => markRead(item._id)}>Mark read</button>}
            </article>
          )) : <div className="empty-state"><p>No notifications yet.</p></div>}
        </section>
      </main>
    </div>
  );
}
