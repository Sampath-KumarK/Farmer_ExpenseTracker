import express from 'express';
import {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import passport from 'passport';
import jwt from 'jsonwebtoken';

const router = express.Router();

// Google Auth
router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

router.get(
  '/google/callback',
  (req, res, next) => {
    passport.authenticate('google', { session: false }, (err, user, info) => {
      if (err) {
        return next(err);
      }
      if (!user) {
        // Redirect with an error message if the user is not found or not registered
        return res.redirect(`${process.env.CLIENT_URL}/login?error=not-registered`);
      }
      // If authentication is successful, create a token and redirect
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
      });
      res.redirect(`${process.env.CLIENT_URL}/?token=${token}`);
    })(req, res, next);
  }
);

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

router
  .route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

export default router;
