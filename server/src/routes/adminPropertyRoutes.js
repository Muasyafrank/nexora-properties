import express from 'express'

import { protectAdmin } from '../middleware/authMiddleware.js'

import {
  getAdminProperties,
  getAdminPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
} from '../controllers/adminPropertyController.js'

const router = express.Router()

// All routes below require administrator authentication
router.use(protectAdmin)

router.get('/', getAdminProperties)
router.get('/:id', getAdminPropertyById)
router.post('/', createProperty)
router.put('/:id', updateProperty)
router.delete('/:id', deleteProperty)

export default router
