import React, { useState } from "react";
import api from "../services/api";

// Form used by the manager to create a task and assign it to an employee.
// If fixedAssignee is given (Team page), the employee is already chosen.
export default function AssignTaskForm({ employees = [], projects = [], fixedAssignee, onCreated }) {

  const empty = {
    title: "",
    description: "",
    projectName: "",
    assignee: "",
    priority: "MEDIUM",
    dueDate: "",
    storyPoints: 3,
  };

  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async () => {

    const assignee = fixedAssignee || form.assignee;

    if (!form.title.trim()) {
      alert("Please enter a task title");
      return;
    }
    if (!assignee) {
      alert("Please choose an employee");
      return;
    }

    try {
      setSaving(true);

      await api.post("/tasks", {
        ...form,
        assignee,
        storyPoints: Number(form.storyPoints),
        status: "TODO",
      });

      setForm(empty);
      if (onCreated) onCreated();

    } catch (err) {
      console.log(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="sf-card">

      <h3 className="sf-card-title">
        {fixedAssignee ? `Assign a task to ${fixedAssignee}` : "Assign a new task"}
      </h3>

      <div className="sf-form">

        <div className="sf-field sf-wide">
          <label className="sf-label">Task title *</label>
          <input
            className="sf-input"
            value={form.title}
            onChange={change("title")}
            placeholder="e.g. Build login page"
          />
        </div>

        <div className="sf-field sf-wide">
          <label className="sf-label">Description</label>
          <textarea
            className="sf-input"
            rows="2"
            value={form.description}
            onChange={change("description")}
            placeholder="What exactly should be done?"
          />
        </div>

        {!fixedAssignee && (
          <div className="sf-field">
            <label className="sf-label">Assign to *</label>
            <select className="sf-input" value={form.assignee} onChange={change("assignee")}>
              <option value="">Choose employee</option>
              {employees.map((e) => (
                <option key={e.username} value={e.username}>
                  {e.fullName || e.username}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="sf-field">
          <label className="sf-label">Project</label>
          <select className="sf-input" value={form.projectName} onChange={change("projectName")}>
            <option value="">No project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.name}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="sf-field">
          <label className="sf-label">Deadline</label>
          <input
            type="date"
            className="sf-input"
            value={form.dueDate}
            onChange={change("dueDate")}
          />
        </div>

        <div className="sf-field">
          <label className="sf-label">Priority</label>
          <select className="sf-input" value={form.priority} onChange={change("priority")}>
            <option>LOW</option>
            <option>MEDIUM</option>
            <option>HIGH</option>
          </select>
        </div>

        <div className="sf-field">
          <label className="sf-label">Story points</label>
          <input
            type="number"
            min="1"
            className="sf-input"
            value={form.storyPoints}
            onChange={change("storyPoints")}
          />
        </div>

      </div>

      <button className="sf-btn sf-btn-primary" onClick={submit} disabled={saving}>
        {saving ? "Saving..." : "+ Assign Task"}
      </button>

    </div>
  );
}
