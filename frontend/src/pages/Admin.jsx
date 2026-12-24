import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";

import api from "../services/api";
import { isAdmin, getUsername } from "../services/auth";
import { isOverdue } from "../services/taskUtils";
import "../styles/admin.css";

// DESIGNATION -> Designation
const pretty = (text) => (text ? text.replaceAll("_", " ") : "-");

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
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [openTeam, setOpenTeam] = useState(null); // name of the team that was clicked

  // Load everything in one go
  const loadAll = async () => {
    try {
      const [s, tm, p, t] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/teams"),
        api.get("/projects"),
        api.get("/tasks"),
      ]);
      setStats(s.data);
      setTeams(tm.data);
      setProjects(p.data);
      setTasks(t.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // ---------- actions ----------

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

  const moveUser = async (person, currentTeam) => {
    const team = window.prompt(
      `Move ${person.fullName || person.username} to which team?\n(leave empty for "no team")`,
      currentTeam === "No team" ? "" : currentTeam
    );
    if (team === null) return; // Cancel pressed
    try {
      await api.put(`/admin/users/${person.id}/team`, { team });
      loadAll();
    } catch (err) {
      console.log(err);
    }
  };

  const deleteUser = (person) =>
    remove(
      `/admin/users/${person.id}`,
      `Delete user ${person.username}? Their tasks will become unassigned.`
    );

  // ---------- data prepared for the screen ----------

  // every person of every team in one list
  const people = teams.flatMap((t) => t.members.map((m) => ({ ...m, team: t.name })));

  const has = (...values) =>
    values.join(" ").toLowerCase().includes(search.toLowerCase());

  const shownPeople = people.filter((p) =>
    has(p.fullName, p.username, p.email, p.role, p.team, p.department, p.designation)
  );
  const shownProjects = projects.filter((p) => has(p.name, p.manager));
  const shownTasks = tasks.filter((t) => has(t.title, t.assignee, t.projectName, t.status));

  const selectedTeam = teams.find((t) => t.name === openTeam);

  // how many people work in each department
  const departmentCount = {};
  people.forEach((p) => {
    const d = pretty(p.department);
    departmentCount[d] = (departmentCount[d] || 0) + 1;
  });

  const tabs = [
    ["overview", "Overview"],
    ["teams", `Teams (${teams.length})`],
    ["people", `People (${people.length})`],
    ["projects", `Projects (${projects.length})`],
    ["tasks", `Tasks (${tasks.length})`],
  ];

  const cards = [
    ["Teams", stats.teams],
    ["Total people", stats.totalUsers],
    ["Managers", stats.managers],
    ["Employees", stats.employees],
    ["Projects", stats.projects],
    ["Tasks", stats.tasks],
    ["Completed", stats.done],
    ["Overdue", stats.overdue],
  ];

  const table = { me, onRole: changeRole, onMove: moveUser, onDelete: deleteUser };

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

      {(tab === "people" || tab === "projects" || tab === "tasks") && (
        <input
          className="sf-input sf-search"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      )}

      {/* ---------- OVERVIEW ---------- */}
      {tab === "overview" && (
        <>
          <div className="sf-summary">
            {cards.map(([label, value]) => (
              <div className="sf-card" key={label}>
                <div className="sf-muted">{label}</div>
                <div className="sf-big">{value ?? 0}</div>
              </div>
            ))}
          </div>

          <div className="sf-split" style={{ marginTop: 24 }}>

            <div className="sf-card">
              <h3 className="sf-card-title">Teams at a glance</h3>
              {teams.length === 0 && <p className="sf-muted">No teams yet.</p>}
              {teams.map((t) => (
                <div
                  key={t.name}
                  style={{ marginBottom: 18, cursor: "pointer" }}
                  onClick={() => {
                    setOpenTeam(t.name);
                    setTab("teams");
                  }}
                >
                  <div className="sf-emp-stats" style={{ marginTop: 0 }}>
                    <span><b>{t.name}</b> ({t.memberCount} members)</span>
                    <span>{t.percent}%</span>
                  </div>
                  <div className="sf-bar">
                    <div className="sf-bar-fill" style={{ width: `${t.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="sf-card">
              <h3 className="sf-card-title">People by department</h3>
              {Object.keys(departmentCount).length === 0 && (
                <p className="sf-muted">No data yet.</p>
              )}
              {Object.entries(departmentCount).map(([name, count]) => (
                <div key={name} style={{ marginBottom: 18 }}>
                  <div className="sf-emp-stats" style={{ marginTop: 0 }}>
                    <span>{name}</span>
                    <span>{count}</span>
                  </div>
                  <div className="sf-bar">
                    <div
                      className="sf-bar-fill"
                      style={{ width: `${(count * 100) / people.length}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

          </div>
        </>
      )}

      {/* ---------- TEAMS ---------- */}
      {tab === "teams" && (
        <>
          <p className="sf-muted" style={{ marginBottom: 18 }}>
            Click a team to see its members, their roles and their work.
          </p>

          {teams.length === 0 && <p className="sf-muted">No teams yet.</p>}

          <div className="sf-emp-grid">
            {teams.map((t) => (
              <div
                key={t.name}
                className={`sf-emp-card ${openTeam === t.name ? "active" : ""}`}
                onClick={() => setOpenTeam(t.name)}
              >
                <div className="sf-emp-name">{t.name}</div>

                <div style={{ margin: "10px 0 6px" }}>
                  <span className="sf-chip">{t.memberCount} members</span>
                  <span className="sf-chip">{t.managers} managers</span>
                  <span className="sf-chip">{t.employees} employees</span>
                  {t.overdueTasks > 0 && (
                    <span className="sf-chip sf-chip-red">{t.overdueTasks} overdue</span>
                  )}
                </div>

                <div className="sf-muted">
                  {t.departments.length > 0
                    ? t.departments.map(pretty).join(", ")
                    : "No department"}
                </div>

                <div className="sf-bar">
                  <div className="sf-bar-fill" style={{ width: `${t.percent}%` }} />
                </div>

                <div className="sf-emp-stats">
                  <span>{t.doneTasks}/{t.totalTasks} tasks done</span>
                  <span>{t.percent}%</span>
                </div>
              </div>
            ))}
          </div>

          {selectedTeam && (
            <div style={{ marginTop: 30 }}>
              <h3 className="sf-section">
                {selectedTeam.name}: {selectedTeam.memberCount} members
              </h3>
              <PeopleTable people={selectedTeam.members} team={selectedTeam.name} {...table} />
            </div>
          )}
        </>
      )}

      {/* ---------- PEOPLE ---------- */}
      {tab === "people" && (
        <>
          <PeopleTable people={shownPeople} full {...table} />
          {shownPeople.length === 0 && <p className="sf-muted">No people found.</p>}
        </>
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
                  <td>{pretty(t.status)}</td>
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

// One table used for both "members of a team" and "all people".
// full = true shows the extra columns (team, contact, joining date).
function PeopleTable({ people, team, full, me, onRole, onMove, onDelete }) {
  return (
    <div className="sf-card" style={{ overflowX: "auto" }}>
      <table className="sf-table">
        <thead>
          <tr>
            <th>Name</th>
            {full && <th>Team</th>}
            <th>Role</th>
            <th>Designation</th>
            <th>Department</th>
            <th>Reports to</th>
            {full && <th>Contact</th>}
            {full && <th>Joined</th>}
            <th style={{ minWidth: 150 }}>Task progress</th>
            <th>Overdue</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {people.map((p) => {
            const teamName = full ? p.team : team;
            const itsMe = p.username === me;

            return (
              <tr key={p.id}>
                <td>
                  <b>{p.fullName || "-"}</b>
                  <div className="sf-muted">{p.username}</div>
                </td>

                {full && <td>{p.team}</td>}

                <td>
                  {itsMe ? (
                    <span className={`sf-pill sf-role-${p.role}`}>{p.role} (you)</span>
                  ) : (
                    <select
                      className="sf-input"
                      style={{ padding: "8px 10px", minWidth: 130 }}
                      value={p.role}
                      onChange={(e) => onRole(p.id, e.target.value)}
                    >
                      <option value="EMPLOYEE">EMPLOYEE</option>
                      <option value="MANAGER">MANAGER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  )}
                </td>

                <td>{pretty(p.designation)}</td>
                <td>{pretty(p.department)}</td>
                <td>{p.reportingManager || "-"}</td>

                {full && (
                  <td>
                    {p.email || "-"}
                    <div className="sf-muted">{p.phone || ""}</div>
                  </td>
                )}

                {full && (
                  <td>
                    {p.joiningDate || "-"}
                    {p.experience != null && (
                      <div className="sf-muted">{p.experience} yrs experience</div>
                    )}
                  </td>
                )}

                <td>
                  <div className="sf-emp-stats" style={{ marginTop: 0 }}>
                    <span>{p.done}/{p.total} done</span>
                    <span>{p.percent}%</span>
                  </div>
                  <div className="sf-bar" style={{ marginTop: 6 }}>
                    <div className="sf-bar-fill" style={{ width: `${p.percent}%` }} />
                  </div>
                </td>

                <td className={p.overdue > 0 ? "sf-overdue" : ""}>{p.overdue}</td>

                <td style={{ whiteSpace: "nowrap" }}>
                  {itsMe ? (
                    <span className="sf-muted">(you)</span>
                  ) : (
                    <>
                      <button
                        className="sf-btn sf-btn-ghost"
                        style={{ marginRight: 8 }}
                        onClick={() => onMove(p, teamName)}
                      >
                        Move
                      </button>
                      <button className="sf-btn sf-btn-danger" onClick={() => onDelete(p)}>
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
