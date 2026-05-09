import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import api from '../services/api'
import { formatDate } from '../utils/formatDate'
import toast from 'react-hot-toast'
import TaskForm from '../components/TaskForm'
import TaskItem from '../components/TaskItem'

const Dashboard = () => {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const { user, logout } = useAuth()
  const { darkMode, toggleDarkMode } = useTheme()

  const fetchTasks = async () => {
    try {
      let url = '/api/tasks'
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (filter !== 'all') params.append('completed', filter === 'completed')
      if (params.toString()) url += `?${params.toString()}`
      
      const response = await api.get(url)
      setTasks(response.data)
    } catch (error) {
      toast.error('Failed to fetch tasks')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [filter])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTasks()
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  const handleCreateTask = async (taskData) => {
    try {
      await api.post('/api/tasks', taskData)
      toast.success('Task created successfully!')
      setShowForm(false)
      fetchTasks()
    } catch (error) {
      toast.error('Failed to create task')
    }
  }

  const handleUpdateTask = async (taskData) => {
    try {
      await api.put(`/api/tasks/${editingTask._id}`, taskData)
      toast.success('Task updated successfully!')
      setEditingTask(null)
      fetchTasks()
    } catch (error) {
      toast.error('Failed to update task')
    }
  }

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return
    try {
      await api.delete(`/api/tasks/${taskId}`)
      toast.success('Task deleted successfully!')
      fetchTasks()
    } catch (error) {
      toast.error('Failed to delete task')
    }
  }

  const handleToggleComplete = async (task) => {
    try {
      await api.put(`/api/tasks/${task._id}`, { completed: !task.completed })
      fetchTasks()
    } catch (error) {
      toast.error('Failed to update task')
    }
  }

  const handleEdit = (task) => {
    setEditingTask(task)
    setShowForm(true)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
              Task Manager
            </h1>
            <div className="flex items-center gap-4">
              <span className="text-gray-600 dark:text-gray-300 hidden sm:block">
                Hello, {user?.name}
              </span>
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white"
              >
                {darkMode ? '☀️' : '🌙'}
              </button>
              <button
                onClick={logout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white w-full sm:w-64"
            />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
            >
              <option value="all">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <button
            onClick={() => {
              setEditingTask(null)
              setShowForm(true)
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            + Add Task
          </button>
        </div>

        {showForm && (
          <TaskForm
            task={editingTask}
            onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
            onCancel={() => {
              setShowForm(false)
              setEditingTask(null)
            }}
          />
        )}

        {loading ? (
          <div className="text-center py-8 text-gray-600 dark:text-gray-400">
            Loading tasks...
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-8 text-gray-600 dark:text-gray-400">
            No tasks found. Create your first task!
          </div>
        ) : (
          <div className="space-y-4">
            {tasks.map((task) => (
              <TaskItem
                key={task._id}
                task={task}
                onToggleComplete={handleToggleComplete}
                onEdit={handleEdit}
                onDelete={handleDeleteTask}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard