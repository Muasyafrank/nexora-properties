import Property from '../models/Property.js'
import Enquiry from '../models/Enquiry.js'

const createSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const allowedFields = [
  'title',
  'description',
  'category',
  'propertyType',
  'listingType',
  'price',
  'currency',
  'location',
  'county',
  'bedrooms',
  'bathrooms',
  'area',
  'areaUnit',
  'images',
  'features',
  'status',
  'featured',
  'published',
]

// GET /api/v1/admin/properties
export const getAdminProperties = async (req, res) => {
  try {
    const {
      search,
      category,
      status,
      page = 1,
      limit = 10,
    } = req.query

    const filter = {}

    if (category) filter.category = category
    if (status) filter.status = status

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { county: { $regex: search, $options: 'i' } },
      ]
    }

    const currentPage = Math.max(1, Number(page) || 1)
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 10))
    const skip = (currentPage - 1) * pageSize

    const [properties, total] = await Promise.all([
      Property.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),
      Property.countDocuments(filter),
    ])

    res.status(200).json({
      success: true,
      count: properties.length,
      pagination: {
        total,
        page: currentPage,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
      data: properties,
    })
  } catch (error) {
    console.error('Admin property retrieval error:', error.message)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve properties.',
    })
  }
}

// GET /api/v1/admin/properties/:id
export const getAdminPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).lean()

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found.',
      })
    }

    res.status(200).json({
      success: true,
      data: property,
    })
  } catch (error) {
    const isInvalidId = error.name === 'CastError'

    res.status(isInvalidId ? 400 : 500).json({
      success: false,
      message: isInvalidId
        ? 'Invalid property ID.'
        : 'Unable to retrieve property.',
    })
  }
}

// POST /api/v1/admin/properties
export const createProperty = async (req, res) => {
  try {
    const propertyData = {}

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        propertyData[field] = req.body[field]
      }
    })

    if (!propertyData.title) {
      return res.status(400).json({
        success: false,
        message: 'Property title is required.',
      })
    }

    propertyData.slug = createSlug(propertyData.title)

    const existingProperty = await Property.findOne({
      slug: propertyData.slug,
    })

    if (existingProperty) {
      return res.status(409).json({
        success: false,
        message: 'A property with a similar title already exists.',
      })
    }

    const property = await Property.create(propertyData)

    res.status(201).json({
      success: true,
      message: 'Property created successfully.',
      data: property,
    })
  } catch (error) {
    console.error('Property creation error:', error.message)

    res.status(error.name === 'ValidationError' ? 400 : 500).json({
      success: false,
      message:
        error.name === 'ValidationError'
          ? error.message
          : 'Unable to create property.',
    })
  }
}

// PUT /api/v1/admin/properties/:id
export const updateProperty = async (req, res) => {
  try {
    const updates = {}

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field]
      }
    })

    if (updates.title) {
      updates.slug = createSlug(updates.title)
    }

    const property = await Property.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    )

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found.',
      })
    }

    res.status(200).json({
      success: true,
      message: 'Property updated successfully.',
      data: property,
    })
  } catch (error) {
    console.error('Property update error:', error.message)

    let statusCode = 500
    let message = 'Unable to update property.'

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      statusCode = 400
      message = error.message
    } else if (error.code === 11000) {
      statusCode = 409
      message = 'A property with a similar title already exists.'
    }

    res.status(statusCode).json({
      success: false,
      message,
    })
  }
}

// DELETE /api/v1/admin/properties/:id
export const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id)

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found.',
      })
    }

    const enquiryCount = await Enquiry.countDocuments({
      property: property._id,
    })

    if (enquiryCount > 0) {
      return res.status(409).json({
        success: false,
        message:
          'This property has associated enquiries and cannot be deleted. Unpublish it or change its status instead.',
      })
    }

    await property.deleteOne()

    res.status(200).json({
      success: true,
      message: 'Property deleted successfully.',
    })
  } catch (error) {
    console.error('Property deletion error:', error.message)

    res.status(error.name === 'CastError' ? 400 : 500).json({
      success: false,
      message:
        error.name === 'CastError'
          ? 'Invalid property ID.'
          : 'Unable to delete property.',
    })
  }
}