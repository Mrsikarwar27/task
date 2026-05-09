import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import api from '../services/api'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const TeamMemberDashboard = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { darkMode, toggleDarkMode } = useTheme()
  const [tasks, setTasks] = useState([])
  const [stats, setStats] = useState({})
  const [selectedTask, setSelectedTask] = useState(null)
  const [showProfile, setShowProfile] = useState(false)
  const [profileData, setProfileData] = useState({ name: '', avatar: '' })

  useEffect(() => {
    fetchMyTasks()
    fetchStats()
    setProfileData({ name: user?.name || '', avatar: user?.avatar || '' })
  }, [user])

  const fetchMyTasks = async () => {
    try {
      const res = await api.get('/api/tasks/my-tasks')
      setTasks(res.data)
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

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const progress = newStatus === 'approved' ? 100 : newStatus === 'review' ? 100 : newStatus === 'in_progress' ? 50 : 0
      await api.put(`/api/tasks/${taskId}`, { status: newStatus, progress })
      
      if (newStatus === 'review') {
        toast.success('Task submitted for approval!')
      } else if (newStatus === 'approved') {
        toast.success('Task approved!')
      } else {
        toast.success('Status updated')
      }
      
      fetchMyTasks()
      fetchStats()
    } catch (error) {
      toast.error('Error updating status')
    }
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    try {
      const res = await api.put('/api/auth/profile', profileData)
      localStorage.setItem('user', JSON.stringify(res.data))
      toast.success('Profile updated!')
      setShowProfile(false)
    } catch (error) {
      toast.error('Error updating profile')
    }
  }

  const priorityConfig = {
    low: { label: 'Low', bg: 'bg-gray-500' },
    medium: { label: 'Medium', bg: 'bg-yellow-500' },
    high: { label: 'High', bg: 'bg-orange-500' },
    urgent: { label: 'Urgent', bg: 'bg-red-500' }
  }

  const statusConfig = {
    pending: { label: 'Pending', bg: 'bg-yellow-500' },
    in_progress: { label: 'In Progress', bg: 'bg-blue-500' },
    review: { label: 'For Approval', bg: 'bg-purple-500' },
    approved: { label: 'Approved', bg: 'bg-green-500' },
    rejected: { label: 'Rejected', bg: 'bg-red-500' }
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
          <div className="flex items-center gap-4">
            <div 
              className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-2xl font-bold text-white cursor-pointer"
              onClick={() => setShowProfile(true)}
            >
              {user?.avatar ? (
                <img src={user.avatar} alt="Avatar" className="w-full h-full rounded-full object-cover" />
              ) : (
                user?.name?.charAt(0).toUpperCase() || 'U'
              )}
            </div>
            <div>
              <h1 className={`text-4xl font-bold ${textColor}`}>{user?.name}</h1>
              <div className="flex items-center gap-3 mt-1">
                <span className={`${textColorSub}`}>⭐ {user?.points || 0} Points</span>
                <span className={`${textColorSub}`}>✓ {user?.tasksCompleted || 0} Tasks</span>
              </div>
            </div>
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

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className={`${cardBg} rounded-2xl p-6 shadow-lg`}>
            <div className={`text-3xl font-bold ${textColor}`}>{stats.totalTasks || 0}</div>
            <div className={textColorSub}>Total Tasks</div>
          </div>
          <div className={`${cardBg} rounded-2xl p-6 shadow-lg`}>
            <div className={`text-3xl font-bold text-yellow-500`}>{stats.pendingTasks || 0}</div>
            <div className={textColorSub}>Pending</div>
          </div>
          <div className={`${cardBg} rounded-2xl p-6 shadow-lg`}>
            <div className={`text-3xl font-bold text-purple-500`}>{stats.reviewTasks || 0}</div>
            <div className={textColorSub}>For Approval</div>
          </div>
          <div className={`${cardBg} rounded-2xl p-6 shadow-lg`}>
            <div className={`text-3xl font-bold text-green-500`}>{stats.approvedTasks || 0}</div>
            <div className={textColorSub}>Approved</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map((task) => (
            <div 
              key={task._id}
              className={`${cardBg} rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all cursor-pointer`}
              onClick={() => setSelectedTask(task)}
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className={`text-xl font-bold ${textColor} flex-1`}>{task.title}</h3>
                <div className="flex flex-col items-end gap-1">
                  <span className={`px-3 py-1 rounded-full text-xs text-white ${priorityConfig[task.priority]?.bg}`}>
                    {priorityConfig[task.priority]?.label}
                  </span>
                  <span className={`text-xs ${textColorSub}`}>+{task.points || 10} pts</span>
                </div>
              </div>
              <p className={`${textColorSub} text-sm mb-4`}>{task.description || 'No description'}</p>
              
              <div className="mb-4">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Progress</span>
                  <span>{task.progress || 0}%</span>
                </div>
                <div className="h-2 bg-gray-300 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all"
                    style={{ width: `${task.progress || 0}%` }}
                  />
                </div>
              </div>

              <div className={`flex justify-between items-center text-sm ${textColorSub}`}>
                <span>Status: {statusConfig[task.status]?.label}</span>
                {task.points && <span>+{task.points} pts</span>}
              </div>
              
              {(task.completedBy || task.approvedBy) && (
                <div className={`mt-2 text-xs ${textColorSub}`}>
                  {task.completedBy && <span>Completed by: {task.completedBy.name}</span>}
                  {task.approvedBy && <span><br/>Approved by: {task.approvedBy.name}</span>}
                </div>
              )}

              <div className="mt-4">
                <select
                  value={task.status}
                  onChange={(e) => {
                    e.stopPropagation()
                    handleStatusChange(task._id, e.target.value)
                  }}
                  onClick={(e) => e.stopPropagation()}
                  disabled={task.status === 'approved'}
                  className={`w-full rounded-lg px-3 py-2 text-sm font-medium ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-800'} ${task.status === 'approved' ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">Submit for Approval</option>
                  {task.status === 'approved' && <option value="approved">Approved ✓</option>}
                </select>
              </div>
            </div>
          ))}
          
          {tasks.length === 0 && (
            <div className="col-span-full text-center py-12">
              <div className="text-6xl mb-4">📋</div>
              <p className={`${textColorSub} text-xl`}>No tasks assigned yet</p>
            </div>
          )}
        </div>

        {selectedTask && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={() => setSelectedTask(null)} />
            <div className={`relative ${cardBg} rounded-2xl p-8 w-full max-w-lg shadow-2xl`}>
              <h3 className={`text-2xl font-bold ${textColor} mb-4`}>{selectedTask.title}</h3>
              <p className={`${textColorSub} mb-6`}>{selectedTask.description || 'No description'}</p>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className={textColorSub}>Status</span>
                  <span className={`px-2 py-1 rounded text-white text-sm ${statusConfig[selectedTask.status]?.bg}`}>
                    {statusConfig[selectedTask.status]?.label}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className={textColorSub}>Priority</span>
                  <span className={textColor}>{selectedTask.priority}</span>
                </div>
                <div className="flex justify-between">
                  <span className={textColorSub}>Points</span>
                  <span className="text-yellow-500 font-bold">+{selectedTask.points || 10}</span>
                </div>
                <div className="flex justify-between">
                  <span className={textColorSub}>Assigned By</span>
                  <span className={textColor}>{selectedTask.assignedBy?.name || 'Unknown'}</span>
                </div>
                {selectedTask.completedBy && (
                  <div className="flex justify-between">
                    <span className={textColorSub}>Completed By</span>
                    <span className="text-purple-500">{selectedTask.completedBy.name}</span>
                  </div>
                )}
                {selectedTask.approvedBy && (
                  <div className="flex justify-between">
                    <span className={textColorSub}>Approved By</span>
                    <span className="text-green-500">{selectedTask.approvedBy.name}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className={textColorSub}>Due Date</span>
                  <span className={textColor}>
                    {selectedTask.dueDate ? new Date(selectedTask.dueDate).toLocaleDateString() : 'Not set'}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedTask(null)}
                className="w-full py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {showProfile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={() => setShowProfile(false)} />
            <div className={`relative ${cardBg} rounded-2xl p-8 w-full max-w-md shadow-2xl`}>
              <h3 className={`text-2xl font-bold ${textColor} mb-6`}>My Profile</h3>
              
              <div className="text-center mb-6">
                <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-4xl font-bold text-white">
                  {profileData.avatar ? (
                    <img src={profileData.avatar} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    user?.name?.charAt(0).toUpperCase() || 'U'
                  )}
                </div>
              </div>

              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div>
                  <label className={`block ${textColorSub} mb-2`}>Profile Image URL</label>
                  <input
                    type="text"
                    value={profileData.avatar}
                    onChange={(e) => setProfileData({ ...profileData, avatar: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border ${inputBg}`}
                    placeholder="https://example.com/avatar.jpg"
                  />
                </div>
                <div>
                  <label className={`block ${textColorSub} mb-2`}>Name</label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border ${inputBg}`}
                  />
                </div>
                
                <div className={`${cardBg} rounded-xl p-4 mt-4`}>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-yellow-500">{user?.points || 0}</div>
                      <div className={textColorSub}>Total Points</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-500">{user?.tasksCompleted || 0}</div>
                      <div className={textColorSub}>Tasks Completed</div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600"
                  >
                    Save Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowProfile(false)}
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

export default TeamMemberDashboard