import Property from '../models/Property.js'

// GET /api/v1/properties
// Retrieve all published properties
export const getProperties = async (req, res) => {
  try {
    const {
      category,
      listingType,
      location,
      minPrice,
      maxPrice,
      bedrooms,
      featured,
      page = 1,
      limit = 12,
    } = req.query

    const filter = {
      published: true,
      status: 'Available',
    }

    if (category) filter.category = category
    if (listingType) filter.listingType = listingType
    if (bedrooms) filter.bedrooms = { $gte: Number(bedrooms) }
    if (featured !== undefined) filter.featured = featured === 'true'

    if (location) {
      filter.$or = [
        { location: { $regex: location, $options: 'i' } },
        { county: { $regex: location, $options: 'i' } },
      ]
    }

    if (minPrice || maxPrice) {
      filter.price = {}

      if (minPrice) filter.price.$gte = Number(minPrice)
      if (maxPrice) filter.price.$lte = Number(maxPrice)
    }

    const currentPage = Math.max(1, Number(page))
    const pageSize = Math.min(50, Math.max(1, Number(limit)))
    const skip = (currentPage - 1) * pageSize

    const [properties, total] = await Promise.all([
      Property.find(filter)
        .sort({ featured: -1, createdAt: -1 })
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
    res.status(500).json({
      success: false,
      message: 'Unable to retrieve properties.',
    })
  }
}

// GET /api/v1/properties/:slug
// Retrieve a single property
export const getPropertyBySlug = async (req, res) => {
  try {
    const property = await Property.findOne({
      slug: req.params.slug,
      published: true,
      status: 'Available',
    }).lean()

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
    res.status(500).json({
      success: false,
      message: 'Unable to retrieve property.',
    })
  }
}

// GET /api/v1/properties/featured
// Retrieve featured properties
export const getFeaturedProperties = async (req, res) => {
  try {
    const properties = await Property.find({
      featured: true,
      published: true,
      status: 'Available',
    })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean()

    res.status(200).json({
      success: true,
      count: properties.length,
      data: properties,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Unable to retrieve featured properties.',
    })
  }
}