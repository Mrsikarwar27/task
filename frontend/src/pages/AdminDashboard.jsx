import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import api from '../services/api'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const AdminDashboard = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { darkMode, toggleDarkMode } = useTheme()
  const [tasks, setTasks] = useState([])
  const [pendingTasks, setPendingTasks] = useState([])
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState({})
  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    assignedTo: '',
    dueDate: '',
    points: 10
  })

  useEffect(() => {
    fetchTasks()
    fetchPendingTasks()
    fetchUsers()
    fetchStats()
  }, [])

  const fetchTasks = async () => {
    try {
      const res = await api.get('/api/tasks')
      setTasks(res.data)
    } catch (error) {
      console.error(error)
    }
  }

  const fetchPendingTasks = async () => {
    try {
      const res = await api.get('/api/tasks/pending-approval')
      setPendingTasks(res.data)
    } catch (error) {
      console.error(error)
    }
  }

  const fetchUsers = async () => {
    try {
      const res = await api.get('/api/users')
      setUsers(res.data)
    } catch (error) {
      console.error(error)
    }
  }

  const fetchStats = async () => {
    try {
      const res = await api.get('/api/tasks/stats')
      setStats(res.data)
    } catch (error) {
      console.error(error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingTask) {
        await api.put(`/api/tasks/${editingTask._id}`, newTask)
        toast.success('Task updated')
      } else {
        await api.post('/api/tasks', newTask)
        toast.success('Task created')
      }
      setShowModal(false)
      setEditingTask(null)
      setNewTask({ title: '', description: '', priority: 'medium', assignedTo: '', dueDate: '' })
      fetchTasks()
      fetchStats()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Delete this task?')) {
      try {
        await api.delete(`/api/tasks/${id}`)
        toast.success('Task deleted')
        fetchTasks()
        fetchStats()
      } catch (error) {
        toast.error('Error deleting task')
      }
    }
  }

  const handleEdit = (task) => {
    setEditingTask(task)
    setNewTask({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      assignedTo: task.assignedTo?._id || '',
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : ''
    })
    setShowModal(true)
  }

  const handleApprove = async (taskId) => {
    try {
      await api.put(`/api/tasks/${taskId}`, { status: 'approved' })
      toast.success('Task approved!')
      fetchTasks()
      fetchPendingTasks()
      fetchStats()
    } catch (error) {
      toast.error('Error approving task')
    }
  }

  const handleReject = async (taskId) => {
    try {
      await api.put(`/api/tasks/${taskId}`, { status: 'rejected' })
      toast.success('Task sent back to member!')
      fetchTasks()
      fetchPendingTasks()
      fetchStats()
    } catch (error) {
      toast.error('Error rejecting task')
    }
  }

  const statusColors = {
    pending: 'bg-yellow-500',
    in_progress: 'bg-blue-500',
    review: 'bg-purple-500',
    approved: 'bg-green-500',
    rejected: 'bg-red-500',
    cancelled: 'bg-gray-500'
  }

  const priorityColors = {
    low: 'bg-gray-500',
    medium: 'bg-yellow-500',
    high: 'bg-orange-500',
    urgent: 'bg-red-500'
  }

  const bg = darkMode ? 'bg-gray-900' : 'bg-gray-100'
  const cardBg = darkMode ? 'bg-gray-800/90' : 'bg-white'
  const textColor = darkMode ? 'text-white' : 'text-gray-800'
  const textColorSub = darkMode ? 'text-gray-300' : 'text-gray-600'
  const inputBg = darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-800'

  return (
    <div className={`min-h-screen ${bg} p-6`}>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className={`text-4xl font-bold ${textColor}`}>Admin Dashboard</h1>
            <p className={`${textColorSub} mt-1`}>Welcome back, {user?.name}</p>
          </div>
          <div className="flex gap-4">
            <button
              onClick={toggleDarkMode}
              className={`p-3 rounded-xl ${darkMode ? 'bg-gray-700 text-white' : 'bg-white text-gray-800'} shadow`}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
            <button
              onClick={() => { logout(); navigate('/login') }}
              className="px-4 py-3 rounded-xl bg-red-500 text-white hover:bg-red-600 shadow"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-6 mb-8">
          <div className={`${cardBg} rounded-2xl p-6 shadow-lg`}>
            <div className={`text-3xl font-bold ${textColor}`}>{stats.totalTasks || 0}</div>
            <div className={textColorSub}>Total</div>
          </div>
          <div className={`${cardBg} rounded-2xl p-6 shadow-lg`}>
            <div className={`text-3xl font-bold text-yellow-500`}>{stats.pendingTasks || 0}</div>
            <div className={textColorSub}>Pending</div>
          </div>
          <div className={`${cardBg} rounded-2xl p-6 shadow-lg`}>
            <div className={`text-3xl font-bold text-blue-500`}>{stats.inProgressTasks || 0}</div>
            <div className={textColorSub}>In Progress</div>
          </div>
          <div className={`${cardBg} rounded-2xl p-6 shadow-lg`}>
            <div className={`text-3xl font-bold text-purple-500`}>{stats.reviewTasks || 0}</div>
            <div className={textColorSub}>For Approval</div>
          </div>
          <div className={`${cardBg} rounded-2xl p-6 shadow-lg`}>
            <div className={`text-3xl font-bold text-green-500`}>{stats.approvedTasks || 0}</div>
            <div className={textColorSub}>Approved</div>
          </div>
          <div className={`${cardBg} rounded-2xl p-6 shadow-lg`}>
            <div className={`text-3xl font-bold text-red-500`}>{stats.rejectedTasks || 0}</div>
            <div className={textColorSub}>Rejected</div>
          </div>
        </div>

        {pendingTasks.length > 0 && (
          <div className={`${cardBg} rounded-2xl shadow-lg overflow-hidden mb-8 border-2 border-purple-500`}>
            <div className="p-4 bg-purple-500 text-white flex justify-between items-center">
              <h2 className="text-xl font-bold">Pending Approvals ({pendingTasks.length})</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-700/50">
                  <tr>
                    <th className={`px-4 py-3 text-left ${textColorSub}`}>Task</th>
                    <th className={`px-4 py-3 text-left ${textColorSub}`}>Completed By</th>
                    <th className={`px-4 py-3 text-left ${textColorSub}`}>Completed At</th>
                    <th className={`px-4 py-3 text-left ${textColorSub}`}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {pendingTasks.map((task) => (
                    <tr key={task._id} className="hover:bg-gray-700/30">
                      <td className="px-4 py-4">
                        <div className={`${textColor} font-medium`}>{task.title}</div>
                        <div className={textColorSub}>{task.description}</div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-purple-500 font-medium">{task.completedBy?.name || 'Unknown'}</span>
                      </td>
                      <td className={`px-4 py-4 ${textColorSub}`}>
                        {task.completedAt ? new Date(task.completedAt).toLocaleString() : '-'}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApprove(task._id)}
                            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium"
                          >
                            Approve ✓
                          </button>
                          <button
                            onClick={() => handleReject(task._id)}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 font-medium"
                          >
                            Reject ✗
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className={`${cardBg} rounded-2xl shadow-lg overflow-hidden mb-8`}>
          <div className="p-4 border-b border-gray-700 flex justify-between items-center">
            <h2 className={`text-xl font-bold ${textColor}`}>Team Members</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-700/50">
                <tr>
                  <th className={`px-4 py-3 text-left ${textColorSub}`}>Avatar</th>
                  <th className={`px-4 py-3 text-left ${textColorSub}`}>Name</th>
                  <th className={`px-4 py-3 text-left ${textColorSub}`}>Email</th>
                  <th className={`px-4 py-3 text-left ${textColorSub}`}>Points</th>
                  <th className={`px-4 py-3 text-left ${textColorSub}`}>Tasks</th>
                  <th className={`px-4 py-3 text-left ${textColorSub}`}>Role</th>
                  <th className={`px-4 py-3 text-left ${textColorSub}`}>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-700/30">
                    <td className="px-4 py-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                        {u.avatar ? (
                          <img src={u.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                        ) : (
                          u.name?.charAt(0).toUpperCase()
                        )}
                      </div>
                    </td>
                    <td className={`px-4 py-3 ${textColor}`}>{u.name}</td>
                    <td className={`px-4 py-3 ${textColorSub}`}>{u.email}</td>
                    <td className="px-4 py-3">
                      <span className="text-yellow-500 font-bold">⭐ {u.points || 0}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-green-500">✓ {u.tasksCompleted || 0}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-sm ${u.role === 'admin' ? 'bg-purple-500 text-white' : 'bg-blue-500 text-white'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-sm ${u.isActive ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className={`${cardBg} rounded-2xl shadow-lg overflow-hidden`}>
          <div className="p-4 border-b border-gray-700 flex justify-between items-center">
            <h2 className={`text-xl font-bold ${textColor}`}>All Tasks</h2>
            <button
              onClick={() => { setEditingTask(null); setShowModal(true) }}
              className="px-6 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600"
            >
              + New Task
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-700/50">
                <tr>
                  <th className={`px-4 py-3 text-left ${textColorSub}`}>Task</th>
                  <th className={`px-4 py-3 text-left ${textColorSub}`}>Assigned To</th>
                  <th className={`px-4 py-3 text-left ${textColorSub}`}>Status</th>
                  <th className={`px-4 py-3 text-left ${textColorSub}`}>Priority</th>
                  <th className={`px-4 py-3 text-left ${textColorSub}`}>Due</th>
                  <th className={`px-4 py-3 text-left ${textColorSub}`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {tasks.map((task) => (
                  <tr key={task._id} className="hover:bg-gray-700/30">
                    <td className="px-4 py-3">
                      <div className={`${textColor} font-medium`}>{task.title}</div>
                      <div className={`${textColorSub} text-sm`}>{task.description}</div>
                    </td>
                    <td className={`px-4 py-3 ${textColorSub}`}>
                      {task.assignedTo?.name || 'Unassigned'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs text-white ${statusColors[task.status]}`}>
                        {task.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs text-white ${priorityColors[task.priority]}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className={`px-4 py-3 ${textColorSub}`}>
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(task)}
                          className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(task._id)}
                          className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={() => setShowModal(false)} />
            <div className={`relative ${cardBg} rounded-2xl p-8 w-full max-w-lg shadow-2xl`}>
              <h3 className={`text-2xl font-bold ${textColor} mb-6`}>
                {editingTask ? 'Edit Task' : 'Create New Task'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className={`block ${textColorSub} mb-2`}>Title</label>
                  <input
                    type="text"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border ${inputBg}`}
                    required
                  />
                </div>
                <div>
                  <label className={`block ${textColorSub} mb-2`}>Description</label>
                  <textarea
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border ${inputBg}`}
                    rows={3}
                  />
                </div>
<div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={`block ${textColorSub} mb-2`}>Priority</label>
                    <select
                      value={newTask.priority}
                      onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                      className={`w-full px-4 py-3 rounded-xl border ${inputBg}`}
                    >
                      <option value="low">Low (5 pts)</option>
                      <option value="medium">Medium (10 pts)</option>
                      <option value="high">High (20 pts)</option>
                      <option value="urgent">Urgent (30 pts)</option>
                    </select>
                  </div>
                  <div>
                    <label className={`block ${textColorSub} mb-2`}>Points</label>
                    <input
                      type="number"
                      value={newTask.points}
                      onChange={(e) => setNewTask({ ...newTask, points: parseInt(e.target.value) })}
                      className={`w-full px-4 py-3 rounded-xl border ${inputBg}`}
                      placeholder="10"
                    />
                  </div>
                </div>

                <div>
                  <label className={`block ${textColorSub} mb-2`}>Assign To</label>
                  <select
                    value={newTask.assignedTo}
                    onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border ${inputBg}`}
                  >
                    <option value="">Select User</option>
                    {users.map((u) => (
                      <option key={u._id} value={u._id}>{u.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={`block ${textColorSub} mb-2`}>Due Date</label>
                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border ${inputBg}`}
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600"
                  >
                    {editingTask ? 'Update' : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className={`flex-1 py-3 rounded-xl ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-200 text-gray-800'}`}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard