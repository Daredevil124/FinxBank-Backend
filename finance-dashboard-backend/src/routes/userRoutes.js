const express = require('express');
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser
} = require('../controllers/userController');
const auth = require('../middlewares/auth');
const roleGuard = require('../middlewares/roleGuard');

const router = express.Router();

// Apply auth and admin-only role guard to all user routes
router.use(auth);
router.use(roleGuard(['Admin']));

router
  .route('/')
  .get(getUsers);

router
  .route('/:id')
  .get(getUser)
  .put(updateUser)
  .delete(deleteUser);

module.exports = router;
