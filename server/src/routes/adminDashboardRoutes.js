import express from 'express'
import { protectAdmin } from '../middleware/authMiddleware.js'
import { getAdminDashboard } from '../controllers/adminDashboardController.js'

const router = express.Router()

router.use(protectAdmin)

router.get('/', getAdminDashboard)

export default router