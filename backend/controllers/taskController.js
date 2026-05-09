const Task = require('../models/Task');
const User = require('../models/User');

const createTask = async (req, res) => {
  try {
    const { title, description, priority, assignedTo, dueDate, startDate, tags, points } = req.body;
    const task = await Task.create({
      title,
      description,
      priority,
      assignedTo,
      assignedBy: req.user.id,
      dueDate,
      startDate,
      tags,
      points: points || 10
    });
    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('assignedBy', 'name email');
    res.status(201).json(populatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTasks = async (req, res) => {
  try {
    const { status, priority } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    
    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email avatar points tasksCompleted')
      .populate('assignedBy', 'name email')
      .populate('completedBy', 'name email points tasksCompleted')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user.id })
      .populate('assignedBy', 'name email')
      .populate('completedBy', 'name email')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPendingApprovalTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ status: 'review' })
      .populate('assignedTo', 'name email avatar points tasksCompleted')
      .populate('assignedBy', 'name email')
      .populate('completedBy', 'name email points tasksCompleted')
      .sort({ completedAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const { title, description, status, priority, assignedTo, dueDate, progress, tags, points } = req.body;
    const task = await Task.findById(req.params.id);
    const User = require('../models/User');
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    if (title) task.title = title;
    if (description) task.description = description;
    
    if (status === 'review') {
      task.status = 'review';
      task.completedBy = req.user.id;
      task.completedAt = new Date();
    } else if (status === 'approved') {
      task.status = 'approved';
      task.approvedBy = req.user.id;
      task.approvedAt = new Date();
      
      if (task.completedBy) {
        const completedByUser = await User.findById(task.completedBy);
        if (completedByUser) {
          const earnedPoints = task.points || 10;
          completedByUser.points += earnedPoints;
          completedByUser.tasksCompleted += 1;
          await completedByUser.save();
        }
      }
    } else if (status === 'rejected') {
      task.status = 'in_progress';
      task.completedBy = null;
      task.completedAt = null;
      task.approvedBy = null;
      task.approvedAt = null;
    } else if (status) {
      task.status = status;
    }
    
    if (priority) task.priority = priority;
    if (assignedTo) task.assignedTo = assignedTo;
    if (dueDate) task.dueDate = dueDate;
    if (progress !== undefined) task.progress = progress;
    if (tags) task.tags = tags;
    if (points) task.points = points;
    
    await task.save();
    const updatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('assignedBy', 'name email')
      .populate('completedBy', 'name email')
      .populate('approvedBy', 'name email');
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    await task.deleteOne();
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    task.comments.push({ user: req.user.id, text });
    await task.save();
    const updatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('assignedBy', 'name email')
      .populate('comments.user', 'name email avatar');
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTaskStats = async (req, res) => {
  try {
    const totalTasks = await Task.countDocuments();
    const pendingTasks = await Task.countDocuments({ status: 'pending' });
    const inProgressTasks = await Task.countDocuments({ status: 'in_progress' });
    const reviewTasks = await Task.countDocuments({ status: 'review' });
    const completedTasks = await Task.countDocuments({ status: 'completed' });
    const approvedTasks = await Task.countDocuments({ status: 'approved' });
    const rejectedTasks = await Task.countDocuments({ status: 'rejected' });
    
    res.json({
      totalTasks,
      pendingTasks,
      inProgressTasks,
      reviewTasks,
      completedTasks,
      approvedTasks,
      rejectedTasks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { 
  createTask, 
  getTasks, 
  getMyTasks, 
  getPendingApprovalTasks,
  updateTask, 
  deleteTask, 
  addComment,
  getTaskStats 
};