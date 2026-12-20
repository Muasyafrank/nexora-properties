import express from 'express'

import {
  getProperties,
  getPropertyBySlug,
  getFeaturedProperties,
} from '../controllers/propertyController.js'

const router = express.Router()

router.get('/', getProperties)
router.get('/featured', getFeaturedProperties)
router.get('/:slug', getPropertyBySlug)

export default router