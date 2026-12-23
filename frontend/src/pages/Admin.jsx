import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";

import api from "../services/api";
import { isAdmin, getUsername } from "../services/auth";
import { isOverdue } from "../services/taskUtils";

export default function Admin() {
  // Only the admin can open this page (the backend also blocks everyone else)
  if (!isAdmin()) {
    return <Navigate to="/dashboard" replace />;
  }
  return <AdminPanel />;
}

function AdminPanel() {

  const me = getUsername();

  const [tab, setTab] = useState("overview");
  const [search, setSearch] = useState("");
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  // Load everything in one go
  const loadAll = async () => {
    try {
      const [s, u, p, t] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/users"),
        api.get("/projects"),
        api.get("/tasks"),
      ]);
      setStats(s.data);
      setUsers(u.data);
      setProjects(p.data);
      setTasks(t.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // One helper for every delete button
  const remove = async (url, message) => {
    if (!window.confirm(message)) return;
    try {
      await api.delete(url);
      loadAll();
    } catch (err) {
      console.log(err);
    }
  };

  const changeRole = async (id, role) => {
    try {
      await api.put(`/admin/users/${id}/role`, { role });
      loadAll();
    } catch (err) {
      console.log(err);
    }
  };

  // Search: true if the search text is found in any of the given values
  const has = (...values) =>
    values.join(" ").toLowerCase().includes(search.toLowerCase());

  const shownUsers = users.filter((u) => has(u.fullName, u.username, u.email, u.role));
  const shownProjects = projects.filter((p) => has(p.name, p.manager));
  const shownTasks = tasks.filter((t) => has(t.title, t.assignee, t.projectName, t.status));

  const tabs = [
    ["overview", "Overview"],
    ["users", `Users (${users.length})`],
    ["projects", `Projects (${projects.length})`],
    ["tasks", `Tasks (${tasks.length})`],
  ];

  const cards = [
    ["Total users", stats.totalUsers],
    ["Managers", stats.managers],
    ["Employees", stats.employees],
    ["Admins", stats.admins],
    ["Projects", stats.projects],
    ["Tasks", stats.tasks],
    ["Completed", stats.done],
    ["Overdue", stats.overdue],
  ];

  return (
    <div>

      <div className="sf-tabs">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            className={`sf-tab ${tab === key ? "active" : ""}`}
            onClick={() => {
              setTab(key);
              setSearch("");
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab !== "overview" && (
        <input
          className="sf-input sf-search"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      )}

      {/* ---------- OVERVIEW ---------- */}
      {tab === "overview" && (
        <div className="sf-summary">
          {cards.map(([label, value]) => (
            <div className="sf-card" key={label}>
              <div className="sf-muted">{label}</div>
              <div className="sf-big">{value ?? 0}</div>
            </div>
          ))}
        </div>
      )}

      {/* ---------- USERS ---------- */}
      {tab === "users" && (
        <div className="sf-card" style={{ overflowX: "auto" }}>
          <table className="sf-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {shownUsers.map((u) => (
                <tr key={u.id}>
                  <td><b>{u.fullName || "-"}</b></td>
                  <td>{u.username}</td>
                  <td>{u.email}</td>
                  <td>
                    {u.username === me ? (
                      <span className={`sf-pill sf-role-${u.role}`}>{u.role} (you)</span>
                    ) : (
                      <select
                        className="sf-input"
                        style={{ padding: "8px 10px", minWidth: 130 }}
                        value={u.role}
                        onChange={(e) => changeRole(u.id, e.target.value)}
                      >
                        <option value="EMPLOYEE">EMPLOYEE</option>
                        <option value="MANAGER">MANAGER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    )}
                  </td>
                  <td>
                    {u.username !== me && (
                      <button
                        className="sf-btn sf-btn-danger"
                        onClick={() =>
                          remove(
                            `/admin/users/${u.id}`,
                            `Delete user ${u.username}? Their tasks will become unassigned.`
                          )
                        }
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shownUsers.length === 0 && <p className="sf-muted">No users found.</p>}
        </div>
      )}

      {/* ---------- PROJECTS ---------- */}
      {tab === "projects" && (
        <div className="sf-card" style={{ overflowX: "auto" }}>
          <table className="sf-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Manager</th>
                <th>Description</th>
                <th>Tasks</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {shownProjects.map((p) => (
                <tr key={p.id}>
                  <td><b>{p.name}</b></td>
                  <td>{p.manager || "-"}</td>
                  <td>{p.description || "-"}</td>
                  <td>{tasks.filter((t) => t.projectName === p.name).length}</td>
                  <td>
                    <button
                      className="sf-btn sf-btn-danger"
                      onClick={() => remove(`/projects/${p.id}`, `Delete project ${p.name}?`)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shownProjects.length === 0 && <p className="sf-muted">No projects found.</p>}
        </div>
      )}

      {/* ---------- TASKS ---------- */}
      {tab === "tasks" && (
        <div className="sf-card" style={{ overflowX: "auto" }}>
          <table className="sf-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Project</th>
                <th>Assigned to</th>
                <th>Deadline</th>
                <th>Priority</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {shownTasks.map((t) => (
                <tr key={t.id}>
                  <td><b>{t.title}</b></td>
                  <td>{t.projectName || "-"}</td>
                  <td>{t.assignee || "Unassigned"}</td>
                  <td className={isOverdue(t) ? "sf-overdue" : ""}>
                    {t.dueDate || "-"}{isOverdue(t) ? " (overdue)" : ""}
                  </td>
                  <td>{t.priority}</td>
                  <td>{(t.status || "").replaceAll("_", " ")}</td>
                  <td>
                    <button
                      className="sf-btn sf-btn-danger"
                      onClick={() => remove(`/tasks/${t.id}`, `Delete task "${t.title}"?`)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shownTasks.length === 0 && <p className="sf-muted">No tasks found.</p>}
        </div>
      )}

    </div>
  );
}