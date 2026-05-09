import { formatDate } from '../utils/formatDate'

const TaskItem = ({ task, onToggleComplete, onEdit, onDelete }) => {
  const priorityColors = {
    low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    high: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
  }

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 transition-all ${task.completed ? 'opacity-75' : ''}`}>
      <div className="flex items-start gap-4">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggleComplete(task)}
          className="mt-1 w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
        />
        
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <h4 className={`text-lg font-semibold text-gray-800 dark:text-white ${task.completed ? 'line-through' : ''}`}>
              {task.title}
            </h4>
            <span className={`px-2 py-1 rounded text-xs font-medium ${priorityColors[task.priority]}`}>
              {task.priority}
            </span>
          </div>
          
          {task.description && (
            <p className="text-gray-600 dark:text-gray-300 text-sm mb-2">
              {task.description}
            </p>
          )}
          
          {task.deadline && (
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Deadline: {formatDate(task.deadline)}
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onEdit(task)}
            className="text-blue-600 hover:text-blue-800 p-2 rounded hover:bg-blue-50 dark:hover:bg-blue-900"
            title="Edit"
          >
            ✏️
          </button>
          <button
            onClick={() => onDelete(task._id)}
            className="text-red-600 hover:text-red-800 p-2 rounded hover:bg-red-50 dark:hover:bg-red-900"
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  )
}

export default TaskItem