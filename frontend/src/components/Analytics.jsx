import React, { useState, useEffect } from "react";
import api from "../services/api";
import { isManager } from "../services/auth";

export default function Analytics() {

  const manager = isManager();
  const [rows, setRows] = useState([]);

  useEffect(() => {
    api.get("/progress").then((res) => setRows(res.data)).catch(console.log);
  }, []);

  const sum = (field) => rows.reduce((total, r) => total + r[field], 0);

  const totalTasks = sum("total");
  const totalDone = sum("done");
  const overall = totalTasks === 0 ? 0 : Math.round((totalDone * 100) / totalTasks);

  return (
    <div>

      <div className="sf-summary">
        <div className="sf-card">
          <div className="sf-muted">{manager ? "Employees" : "You"}</div>
          <div className="sf-big">{rows.length}</div>
        </div>
        <div className="sf-card">
          <div className="sf-muted">Total tasks</div>
          <div className="sf-big">{totalTasks}</div>
        </div>
        <div className="sf-card">
          <div className="sf-muted">Completed</div>
          <div className="sf-big">{totalDone}</div>
        </div>
        <div className="sf-card">
          <div className="sf-muted">Overall progress</div>
          <div className="sf-big">{overall}%</div>
        </div>
      </div>

      <div className="sf-card" style={{ marginTop: 24, overflowX: "auto" }}>

        <h3 className="sf-card-title">
          {manager ? "Progress of each employee" : "Your progress"}
        </h3>

        {rows.length === 0 ? (
          <p className="sf-muted">Nothing to show yet.</p>
        ) : (
          <table className="sf-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>To Do</th>
                <th>In Progress</th>
                <th>Done</th>
                <th>Overdue</th>
                <th style={{ width: "28%" }}>Progress</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.username}>
                  <td>
                    <b>{r.fullName || r.username}</b>
                    <div className="sf-muted">{r.total} tasks</div>
                  </td>
                  <td>{r.todo}</td>
                  <td>{r.inProgress}</td>
                  <td>{r.done}</td>
                  <td className={r.overdue > 0 ? "sf-overdue" : ""}>{r.overdue}</td>
                  <td>
                    <div className="sf-bar">
                      <div className="sf-bar-fill" style={{ width: `${r.percent}%` }} />
                    </div>
                    <div className="sf-muted">{r.percent}%</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

      </div>
    </div>
  );
}
