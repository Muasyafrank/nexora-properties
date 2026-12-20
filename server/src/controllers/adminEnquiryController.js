import mongoose from 'mongoose'
import Enquiry from '../models/Enquiry.js'
import Property from '../models/Property.js'

const validStatuses = ['New', 'Contacted', 'Closed']

const validEnquiryTypes = [
  'Buying',
  'Renting',
  'Leasing',
  'Investment',
  'Site Visit',
]

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// GET /api/v1/admin/enquiries
export const getAdminEnquiries = async (req, res) => {
  try {
    const {
      search = '',
      status,
      enquiryType,
      page = 1,
      limit = 10,
    } = req.query

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid enquiry status.',
      })
    }

    if (enquiryType && !validEnquiryTypes.includes(enquiryType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid enquiry type.',
      })
    }

    const currentPage = Math.max(1, parseInt(page, 10) || 1)
    const pageSize = Math.min(50, Math.max(1, parseInt(limit, 10) || 10))

    const filter = {}

    if (status) filter.status = status
    if (enquiryType) filter.enquiryType = enquiryType

    const searchTerm = String(search).trim().slice(0, 100)

    if (searchTerm) {
      const regex = new RegExp(escapeRegex(searchTerm), 'i')

      const matchingProperties = await Property.find({
        title: regex,
      }).select('_id').lean()

      filter.$or = [
        { name: regex },
        { email: regex },
        { phone: regex },
        { property: { $in: matchingProperties.map((item) => item._id) } },
      ]
    }

    const [enquiries, total] = await Promise.all([
      Enquiry.find(filter)
        .populate('property', 'title slug location county')
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize)
        .lean(),

      Enquiry.countDocuments(filter),
    ])

    return res.status(200).json({
      success: true,
      count: enquiries.length,
      pagination: {
        total,
        page: currentPage,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
      data: enquiries,
    })
  } catch (error) {
    console.error('Get admin enquiries error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve enquiries.',
    })
  }
}

// GET /api/v1/admin/enquiries/:id
export const getAdminEnquiryById = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid enquiry ID.',
      })
    }

    const enquiry = await Enquiry.findById(id)
      .populate('property', 'title slug location county')
      .lean()

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.',
      })
    }

    return res.status(200).json({
      success: true,
      data: enquiry,
    })
  } catch (error) {
    console.error('Get admin enquiry error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve enquiry.',
    })
  }
}

// PATCH /api/v1/admin/enquiries/:id/status
export const updateEnquiryStatus = async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid enquiry ID.',
      })
    }

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be New, Contacted, or Closed.',
      })
    }

    const enquiry = await Enquiry.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    ).populate('property', 'title slug location county')

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Enquiry status updated successfully.',
      data: enquiry,
    })
  } catch (error) {
    console.error('Update enquiry status error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to update enquiry status.',
    })
  }
}
