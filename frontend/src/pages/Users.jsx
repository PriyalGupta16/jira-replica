import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";

import api from "../services/api";
import { isManager } from "../services/auth";
import { isOverdue } from "../services/taskUtils";
import AssignTaskForm from "../components/AssignTaskForm";

export default function Users() {
  // Employees must not see this page (the backend also blocks the actions)
  if (!isManager()) {
    return <Navigate to="/dashboard" replace />;
  }
  return <TeamView />;
}

function TeamView() {

  const [team, setTeam] = useState([]);          // employees with their progress
  const [projects, setProjects] = useState([]);
  const [selected, setSelected] = useState(null); // username of the clicked employee
  const [tasks, setTasks] = useState([]);         // tasks of the clicked employee

  const loadTeam = async () => {
    try {
      const res = await api.get("/progress");
      setTeam(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const loadTasks = async (username) => {
    try {
      const res = await api.get("/tasks", { params: { assignee: username } });
      setTasks(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadTeam();
    api.get("/projects").then((res) => setProjects(res.data)).catch(console.log);
  }, []);

  const pick = (username) => {
    setSelected(username);
    loadTasks(username);
  };

  const refresh = () => {
    loadTeam();
    loadTasks(selected);
  };

  const person = team.find((p) => p.username === selected);

  return (
    <div>

      <p className="sf-muted" style={{ marginBottom: 18 }}>
        Click an employee to see their tasks and assign new work.
      </p>

      {team.length === 0 && (
        <p className="sf-muted">No employees registered yet.</p>
      )}

      <div className="sf-emp-grid">
        {team.map((p) => (
          <div
            key={p.username}
            className={`sf-emp-card ${selected === p.username ? "active" : ""}`}
            onClick={() => pick(p.username)}
          >
            <div className="sf-emp-name">{p.fullName || p.username}</div>
            <div className="sf-muted">{p.designation ? p.designation.replaceAll("_", " ") : "Employee"}</div>

            <div className="sf-bar">
              <div className="sf-bar-fill" style={{ width: `${p.percent}%` }} />
            </div>

            <div className="sf-emp-stats">
              <span>{p.done}/{p.total} done</span>
              <span>{p.percent}%</span>
            </div>
          </div>
        ))}
      </div>

      {person && (
        <div style={{ marginTop: 30 }}>

          <h3 className="sf-section">Tasks of {person.fullName || person.username}</h3>

          <div className="sf-card" style={{ marginBottom: 24, overflowX: "auto" }}>
            {tasks.length === 0 ? (
              <p className="sf-muted">No tasks yet.</p>
            ) : (
              <table className="sf-table">
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Project</th>
                    <th>Deadline</th>
                    <th>Priority</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((t) => (
                    <tr key={t.id}>
                      <td>{t.title}</td>
                      <td>{t.projectName || "-"}</td>
                      <td className={isOverdue(t) ? "sf-overdue" : ""}>
                        {t.dueDate || "-"}{isOverdue(t) ? " (overdue)" : ""}
                      </td>
                      <td><span className={`sf-pill ${t.priority}`}>{t.priority}</span></td>
                      <td>{t.status.replaceAll("_", " ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <AssignTaskForm
            fixedAssignee={person.username}
            projects={projects}
            onCreated={refresh}
          />

        </div>
      )}

    </div>
  );
}
