import express from 'express'
import { protectAdmin } from '../middleware/authMiddleware.js'

import {
  getAdminEnquiries,
  getAdminEnquiryById,
  updateEnquiryStatus,
} from '../controllers/adminEnquiryController.js'

const router = express.Router()

router.use(protectAdmin)

router.get('/', getAdminEnquiries)
router.get('/:id', getAdminEnquiryById)
router.patch('/:id/status', updateEnquiryStatus)

export default router
