import React, { useState, useEffect } from "react";
import Mascot from "../components/Mascot";
import api from "../services/api";
import {
  getFullName,
  getDesignation,
  getDepartment,
  getTeam,
  isManager,
} from "../services/auth";

export default function Dashboard() {

  const manager = isManager();

  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    inProgressTasks: 0,
    overdueTasks: 0,
  });
  const [tasks, setTasks] = useState([]);

  // Real numbers from the backend (manager: all tasks, employee: own tasks)
  useEffect(() => {
    api.get("/dashboard").then((res) => setStats(res.data)).catch(console.log);
    api.get("/tasks").then((res) => setTasks(res.data)).catch(console.log);
  }, []);

  const percentDone =
    stats.totalTasks === 0
      ? 0
      : Math.round((stats.completedTasks * 100) / stats.totalTasks);

  const todoCount = stats.pendingTasks - stats.inProgressTasks;

  // Next 5 deadlines of tasks that are not finished
  const upcoming = tasks
    .filter((t) => t.dueDate && t.status !== "DONE")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  const bar = (value) =>
    stats.totalTasks === 0 ? 0 : Math.round((value * 100) / stats.totalTasks);

  return (
    <div className="dashboard">

      {/* Hero Section */}

      <section className="hero">

        <div className="hero-left">

          <div className="hero-subtitle">
            👋 Welcome Back
          </div>

          <h1>{getFullName() || "User"}</h1>

          <p>
            {manager ? "Manager" : "Employee"}
            {getDesignation() ? ` • ${getDesignation().replaceAll("_", " ")}` : ""}
            {getDepartment() ? ` • ${getDepartment()}` : ""}
            {getTeam() ? ` • ${getTeam()}` : ""}
          </p>

          <br />

          <p>
            {manager
              ? "Here is how your team is doing. "
              : "Finish today's work and keep your sprint moving. "}
            There are currently <b>{stats.pendingTasks} pending tasks</b> and{" "}
            <b>{stats.totalProjects} projects.</b>
          </p>

        </div>

        <div className="hero-right">
          <Mascot />
        </div>

      </section>

      {/* Stats */}

      <section className="stats-grid">

        <div className="stat-card">
          <div className="stat-label">{manager ? "Total Tasks" : "My Tasks"}</div>
          <div className="stat-value">{stats.totalTasks}</div>
          <div className="stat-change">{stats.inProgressTasks} in progress</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Completed</div>
          <div className="stat-value">{stats.completedTasks}</div>
          <div className="stat-change">✔ {percentDone}% done</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Pending</div>
          <div className="stat-value">{stats.pendingTasks}</div>
          <div className="stat-change">{stats.overdueTasks} overdue</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Projects</div>
          <div className="stat-value">{stats.totalProjects}</div>
          <div className="stat-change">Active</div>
        </div>

      </section>

      {/* Bottom */}

      <section className="dashboard-grid">

        <div className="panel">

          <div className="panel-header">
            <h3>Task Status</h3>
          </div>

          <div className="panel-body">

            {[
              ["To Do", todoCount],
              ["In Progress", stats.inProgressTasks],
              ["Done", stats.completedTasks],
              ["Overdue", stats.overdueTasks],
            ].map(([label, value]) => (
              <div key={label} style={{ marginBottom: 20 }}>
                <div className="sf-emp-stats" style={{ marginTop: 0, marginBottom: 6 }}>
                  <span>{label}</span>
                  <span>{value}</span>
                </div>
                <div className="sf-bar">
                  <div
                    className={`sf-bar-fill ${label === "Overdue" ? "sf-bar-red" : ""}`}
                    style={{ width: `${bar(value)}%` }}
                  />
                </div>
              </div>
            ))}

          </div>

        </div>

        <div className="panel">

          <div className="panel-header">
            <h3>Upcoming Deadlines</h3>
          </div>

          <div className="panel-body">

            {upcoming.length === 0 && (
              <p className="sf-muted">No upcoming deadlines.</p>
            )}

            {upcoming.map((t) => (
              <div className="deadline" key={t.id}>

                <div>
                  <div className="deadline-title">{t.title}</div>
                  <div className="deadline-date">
                    {t.dueDate}{manager && t.assignee ? ` • ${t.assignee}` : ""}
                  </div>
                </div>

                <span className={`priority ${(t.priority || "MEDIUM").toLowerCase()}`}>
                  {t.priority}
                </span>

              </div>
            ))}

          </div>

        </div>

      </section>

    </div>
  );
}
