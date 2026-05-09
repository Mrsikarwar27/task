const express = require('express');
const router = express.Router();
const { 
  createTask, 
  getTasks, 
  getMyTasks, 
  getPendingApprovalTasks,
  updateTask, 
  deleteTask, 
  addComment,
  getTaskStats 
} = require('../controllers/taskController');
const protect = require('../middleware/authMiddleware');

router.post('/', protect, createTask);
router.get('/', protect, getTasks);
router.get('/my-tasks', protect, getMyTasks);
router.get('/pending-approval', protect, getPendingApprovalTasks);
router.get('/stats', protect, getTaskStats);
router.put('/:id', protect, updateTask);
router.delete('/:id', protect, deleteTask);
router.post('/:id/comments', protect, addComment);

module.exports = router;