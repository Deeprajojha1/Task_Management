import TaskCard from "./TaskCard";
import "./TaskList.css";

function TaskList({
  tasks,
  canDelete,
  canEdit,
  users,
  deletingTaskId,
  onStatusChange,
  onDeleteTask,
  onEditTask,
}) {
  if (!tasks.length) {
    return (
      <div className="empty-task-state">
        <h3>No tasks found</h3>
        <p>Try changing the filter or create a new task.</p>
      </div>
    );
  }

  return (
    <section className="task-list-grid">
      {tasks.map((task) => (
        <TaskCard
          key={task._id || task.id}
          task={task}
          canDelete={canDelete}
          canEdit={canEdit}
          users={users}
          deletingTaskId={deletingTaskId}
          onStatusChange={onStatusChange}
          onDeleteTask={onDeleteTask}
          onEditTask={onEditTask}
        />
      ))}
    </section>
  );
}

export default TaskList;
