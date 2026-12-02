const express = require('express');
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserStatus,
  deleteUser,
} = require('../controllers/userController');
const { handleProfilePictureUpload } = require('../middleware/upload');

const router = express.Router();

router.get('/', getUsers);
router.get('/:id', getUserById);
router.post('/', handleProfilePictureUpload, createUser);
router.put('/:id', handleProfilePictureUpload, updateUser);
router.patch('/:id/status', updateUserStatus);
router.delete('/:id', deleteUser);

module.exports = router;
