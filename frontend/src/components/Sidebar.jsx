import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FiMenu,
  FiHome,
  FiCheckSquare,
  FiFolder,
  FiUsers,
  FiBarChart2,
  FiSettings,
  FiLogOut,
  FiShield,

} from "react-icons/fi";
import { logout, isManager, isAdmin } from "../services/auth";

export default function Sidebar({ sidebar, setSidebar }) {
  const navigate = useNavigate();
  const manager = isManager();
    const admin = isAdmin();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <aside className={`sidebar ${sidebar ? "" : "collapsed"}`}>

      <button
        className="menu-btn"
        onClick={() => setSidebar(!sidebar)}
      >
        <FiMenu />
      </button>

      {sidebar && (
        <h2 className="logo">
          JIRA<span style={{ color: "#818cf8" }}>.</span>
        </h2>
      )}

      <div className="menu-links">

        <NavLink to="/dashboard" className="menu-item">
          <FiHome />
          Dashboard
        </NavLink>

        <NavLink to="/tasks" className="menu-item">
          <FiCheckSquare />
          {manager ? "All Tasks" : "My Tasks"}
        </NavLink>

        <NavLink to="/projects" className="menu-item">
          <FiFolder />
          Projects
        </NavLink>

        {/* Only managers can open the Team page and assign tasks */}
        {manager && (
          <NavLink to="/users" className="menu-item">
            <FiUsers />
            Team
          </NavLink>
        )}

        {/* Only the admin sees this link */}
        {admin && (
          <NavLink to="/admin" className="menu-item">
            <FiShield />
            Admin Panel
          </NavLink>
        )}

        <NavLink to="/analytics" className="menu-item">
          <FiBarChart2 />
          {manager ? "Team Progress" : "My Progress"}
        </NavLink>

      </div>

      <div className="bottom-links">

        <NavLink to="/settings" className="menu-item">
          <FiSettings />
          Settings
        </NavLink>

        <button
          className="menu-item"
          style={{ background: "none", border: "none", width: "100%", textAlign: "left" }}
          onClick={handleLogout}
        >
          <FiLogOut />
          Logout
        </button>

      </div>

    </aside>
  );
}
