// A task is overdue when its due date is before today and it is not DONE
export const isOverdue = (task) => {
  if (!task.dueDate || task.status === "DONE") return false;

  const today = new Date().toISOString().slice(0, 10); // yyyy-MM-dd
  return task.dueDate < today;
};
