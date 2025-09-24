import express from 'express';
import{
  registerUser,
  loginUser,
  forgotPasswordWithLink,
  forgotPassword,
  getAllUsers,
  getSingleUser,
  updateUser,
  deleteUser
} from '../controller/userController.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/forgot-password', forgotPasswordWithLink);
router.post('/reset-password', forgotPassword);
router.get('/', getAllUsers);
router.get('/:id', getSingleUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
