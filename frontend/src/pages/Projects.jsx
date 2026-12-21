import React, { useEffect, useState } from "react";
import api from "../services/api";
import { isManager } from "../services/auth";

export default function Projects() {

  const manager = isManager();
  const emptyProject = { name: "", description: "" };

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);   // used to calculate progress of each project
  const [project, setProject] = useState(emptyProject);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  const loadProjects = async () => {
    try {
      const res = await api.get("/projects");
      setProjects(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const loadTasks = async () => {
    try {
      const res = await api.get("/tasks");
      setTasks(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadProjects();
    loadTasks();
  }, []);

  const saveProject = async () => {

    if (!project.name.trim()) {
      alert("Project name is required");
      return;
    }

    try {
      if (editingId) {
        await api.put(`/projects/${editingId}`, project);
      } else {
        await api.post("/projects", project);
      }

      setProject(emptyProject);
      setEditingId(null);
      loadProjects();

    } catch (err) {
      console.log(err);
    }
  };

  const editProject = (p) => {
    setProject({ name: p.name, description: p.description || "" });
    setEditingId(p.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setProject(emptyProject);
    setEditingId(null);
  };

  const deleteProject = async (id) => {

    if (!window.confirm("Delete this project?")) return;

    try {
      await api.delete(`/projects/${id}`);
      loadProjects();
    } catch (err) {
      console.log(err);
    }
  };

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  // Progress of a project = done tasks / all tasks of that project
  const progressOf = (p) => {
    const list = tasks.filter((t) => t.projectName === p.name);
    const done = list.filter((t) => t.status === "DONE").length;
    const percent = list.length === 0 ? 0 : Math.round((done * 100) / list.length);
    return { total: list.length, done, percent };
  };

  return (
    <div>

      {manager && (
        <div className="sf-card" style={{ marginBottom: 28 }}>

          <h3 className="sf-card-title">
            {editingId ? "✏️ Update Project" : "➕ Create Project"}
          </h3>

          <div className="sf-form">
            <div className="sf-field sf-wide">
              <label className="sf-label">Project name *</label>
              <input
                className="sf-input"
                placeholder="e.g. Website Redesign"
                value={project.name}
                onChange={(e) => setProject({ ...project, name: e.target.value })}
              />
            </div>

            <div className="sf-field sf-wide">
              <label className="sf-label">Description</label>
              <textarea
                rows="3"
                className="sf-input"
                placeholder="What is this project about?"
                value={project.description}
                onChange={(e) => setProject({ ...project, description: e.target.value })}
              />
            </div>
          </div>

          <button className="sf-btn sf-btn-primary" onClick={saveProject}>
            {editingId ? "Update Project" : "Create Project"}
          </button>

          {editingId && (
            <button
              className="sf-btn sf-btn-ghost"
              style={{ marginLeft: 10 }}
              onClick={cancelEdit}
            >
              Cancel
            </button>
          )}

        </div>
      )}

      <input
        className="sf-input sf-search"
        placeholder="🔍 Search project"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {filtered.length === 0 && (
        <p className="sf-muted">No projects found.</p>
      )}

      <div className="sf-projects-grid">

        {filtered.map((p) => {
          const prog = progressOf(p);

          return (
            <div className="sf-card sf-project" key={p.id}>

              <h3 className="sf-card-title">{p.name}</h3>

              <p className="sf-muted" style={{ minHeight: 44 }}>
                {p.description || "No description"}
              </p>

              <div className="sf-muted" style={{ marginTop: 12 }}>
                👤 Manager: {p.manager || "-"}
              </div>

              <div className="sf-bar" style={{ marginTop: 14 }}>
                <div className="sf-bar-fill" style={{ width: `${prog.percent}%` }} />
              </div>

              <div className="sf-emp-stats">
                <span>
                  {prog.done}/{prog.total} {manager ? "tasks" : "of your tasks"} done
                </span>
                <span>{prog.percent}%</span>
              </div>

              {manager && (
                <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
                  <button className="sf-btn sf-btn-ghost" onClick={() => editProject(p)}>
                    Edit
                  </button>
                  <button className="sf-btn sf-btn-danger" onClick={() => deleteProject(p.id)}>
                    Delete
                  </button>
                </div>
              )}

            </div>
          );
        })}

      </div>
    </div>
  );
}
