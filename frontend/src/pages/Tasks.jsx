import React, { useState, useEffect } from "react";
import { DragDropContext } from "react-beautiful-dnd";

import api from "../services/api";
import { isManager } from "../services/auth";
import Column from "../components/Column";
import AssignTaskForm from "../components/AssignTaskForm";

export default function Tasks() {

  const manager = isManager();

  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null); // the task open in the popup
  const [form, setForm] = useState({});           // values typed in the popup

  // The backend decides what we get: manager = all tasks, employee = own tasks
  const loadTasks = async () => {
    try {
      const res = await api.get("/tasks");
      setTasks(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadTasks();

    if (manager) {
      api.get("/auth/employees").then((res) => setEmployees(res.data)).catch(console.log);
    }
    api.get("/projects").then((res) => setProjects(res.data)).catch(console.log);
    // eslint-disable-next-line
  }, []);

  const openTask = (task) => {
    setSelected(task);
    setForm({
      title: task.title || "",
      description: task.description || "",
      priority: task.priority || "MEDIUM",
      storyPoints: task.storyPoints ?? 3,
      assignee: task.assignee || "",
      projectName: task.projectName || "",
      dueDate: task.dueDate || "",
      status: task.status,
      workReport: task.workReport || "",
    });
  };

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  // Drag and drop = change the status of the task
  const dragEnd = async (result) => {

    if (!result.destination) return;

    const id = result.draggableId;
    const status = result.destination.droppableId;
    const task = tasks.find((t) => String(t.id) === id);

    if (!task || task.status === status) return;

    // show the move immediately, then save it
    setTasks(tasks.map((t) => (t.id === task.id ? { ...t, status } : t)));

    try {
      await api.put(`/tasks/${id}`, { ...task, status });
    } catch (err) {
      console.log(err);
    }

    loadTasks();
  };

  const saveTask = async () => {

    const body = manager
      ? { ...selected, ...form, storyPoints: Number(form.storyPoints) }
      : { ...selected, status: form.status, workReport: form.workReport };

    try {
      await api.put(`/tasks/${selected.id}`, body);
      setSelected(null);
      loadTasks();
    } catch (err) {
      console.log(err);
    }
  };

  const deleteTask = async () => {

    if (!window.confirm("Delete this task?")) return;

    try {
      await api.delete(`/tasks/${selected.id}`);
      setSelected(null);
      loadTasks();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <>
      {manager && (
        <div style={{ marginBottom: 24 }}>
          <button
            className="sf-btn sf-btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Close" : "+ Assign New Task"}
          </button>

          {showForm && (
            <div style={{ marginTop: 18 }}>
              <AssignTaskForm
                employees={employees}
                projects={projects}
                onCreated={() => {
                  setShowForm(false);
                  loadTasks();
                }}
              />
            </div>
          )}
        </div>
      )}

      {!manager && tasks.length === 0 && (
        <p className="sf-muted">No tasks assigned to you yet.</p>
      )}

      <DragDropContext onDragEnd={dragEnd}>
        <div className="board">

          <Column status="TODO" label="📝 To Do" tasks={tasks} onSelect={openTask} showAssignee={manager} />
          <Column status="IN_PROGRESS" label="🚀 In Progress" tasks={tasks} onSelect={openTask} showAssignee={manager} />
          <Column status="DONE" label="✅ Done" tasks={tasks} onSelect={openTask} showAssignee={manager} />

        </div>
      </DragDropContext>

      {selected && manager && (
        <div className="modal">
          <div className="modal-content">

            <h3>Edit Task</h3>

            <label className="sf-label">Title</label>
            <input value={form.title} onChange={change("title")} />

            <label className="sf-label">Description</label>
            <textarea value={form.description} onChange={change("description")} />

            <label className="sf-label">Assigned to</label>
            <select value={form.assignee} onChange={change("assignee")}>
              <option value="">Unassigned</option>
              {employees.map((e) => (
                <option key={e.username} value={e.username}>
                  {e.fullName || e.username}
                </option>
              ))}
            </select>

            <label className="sf-label">Project</label>
            <select value={form.projectName} onChange={change("projectName")}>
              <option value="">No project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.name}>{p.name}</option>
              ))}
            </select>

            <label className="sf-label">Deadline</label>
            <input type="date" value={form.dueDate} onChange={change("dueDate")} />

            <label className="sf-label">Priority</label>
            <select value={form.priority} onChange={change("priority")}>
              <option>LOW</option>
              <option>MEDIUM</option>
              <option>HIGH</option>
            </select>

            <label className="sf-label">Story points</label>
            <input type="number" value={form.storyPoints} onChange={change("storyPoints")} />

            {selected.workReport && (
              <>
                <label className="sf-label">Work report from employee</label>
                <div className="sf-report">{selected.workReport}</div>
              </>
            )}

            <div className="modal-actions">
              <button onClick={saveTask}>Save Changes</button>
              <button onClick={() => setSelected(null)}>Cancel</button>
              <button className="sf-delete" onClick={deleteTask}>Delete</button>
            </div>

          </div>
        </div>
      )}

      {selected && !manager && (
        <div className="modal">
          <div className="modal-content">

            <h3>{selected.title}</h3>

            <p className="sf-muted" style={{ marginBottom: 16 }}>
              {selected.description || "No description"}
            </p>

            <div className="sf-details">
              <span>📁 {selected.projectName || "No project"}</span>
              <span>📅 {selected.dueDate || "No deadline"}</span>
              <span>Priority: {selected.priority}</span>
              <span>SP {selected.storyPoints}</span>
            </div>

            <label className="sf-label">Status</label>
            <select value={form.status} onChange={change("status")}>
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="DONE">Done</option>
            </select>

            <label className="sf-label">Work report (what did you do?)</label>
            <textarea
              value={form.workReport}
              onChange={change("workReport")}
              placeholder="Write a short update for your manager"
            />

            <div className="modal-actions">
              <button onClick={saveTask}>Save</button>
              <button onClick={() => setSelected(null)}>Cancel</button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
