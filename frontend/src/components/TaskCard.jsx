import { isOverdue } from "../services/taskUtils";

function TaskCard({ task, provided, onSelect, showAssignee }) {

  const overdue = isOverdue(task);

  return (
    <div
      className="card"
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      onClick={() => onSelect(task)}
    >
      <h5>{task.title}</h5>

      {task.projectName && (
        <div className="sf-card-meta">📁 {task.projectName}</div>
      )}

      {showAssignee && (
        <div className="sf-card-meta">👤 {task.assignee || "Unassigned"}</div>
      )}

      {task.dueDate && (
        <div className={`sf-card-meta ${overdue ? "sf-overdue" : ""}`}>
          📅 {task.dueDate}{overdue ? " (overdue)" : ""}
        </div>
      )}

      <div className="card-footer">

        <span className={`badge ${task.priority}`}>
          {task.priority}
        </span>

        <span className="story-points">
          SP {task.storyPoints}
        </span>

      </div>
    </div>
  );
}

export default TaskCard;
