import express from 'express'
import { rateLimit } from 'express-rate-limit'

import {
  loginAdmin,
  logoutAdmin,
} from '../controllers/authController.js'

import { protectAdmin } from '../middleware/authMiddleware.js'

const router = express.Router()

// Limit repeated login attempts
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again later.',
  },
})

router.post('/login', loginLimiter, loginAdmin)

router.post('/logout', protectAdmin, logoutAdmin)

router.get('/me', protectAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      admin: {
        id: req.admin._id,
        name: req.admin.name,
        email: req.admin.email,
        role: req.admin.role,
      },
    },
  })
})

export default router