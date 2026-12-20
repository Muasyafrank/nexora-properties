import mongoose from 'mongoose'
import Enquiry from '../models/Enquiry.js'
import Property from '../models/Property.js'

// POST /api/v1/enquiries
// Submit a property enquiry
export const createEnquiry = async (req, res) => {
  try {
    const {
      propertySlug,
      name,
      email,
      phone,
      enquiryType,
      message,
    } = req.body

    // Validate required fields
    if (
      !propertySlug ||
      !name ||
      !email ||
      !phone ||
      !enquiryType ||
      !message
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required enquiry details.',
      })
    }

    // Validate input lengths
    if (
      name.trim().length < 2 ||
      name.trim().length > 100 ||
      message.trim().length < 10 ||
      message.trim().length > 2000 ||
      phone.trim().length > 25
    ) {
      return res.status(400).json({
        success: false,
        message: 'Some enquiry details are outside the allowed limits.',
      })
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      })
    }

    // Validate enquiry type
    const allowedTypes = [
      'Buying',
      'Renting',
      'Leasing',
      'Investment',
      'Site Visit',
    ]

    if (!allowedTypes.includes(enquiryType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid enquiry type.',
      })
    }

    // Find the property
    const property = await Property.findOne({
      slug: propertySlug,
      published: true,
      status: 'Available',
    }).select('_id title slug')

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'This property is no longer available.',
      })
    }

    // Save enquiry
    const enquiry = await Enquiry.create({
      property: property._id,
      name,
      email,
      phone,
      enquiryType,
      message,
    })

    res.status(201).json({
      success: true,
      message: 'Your enquiry has been submitted successfully.',
      data: {
        enquiryId: enquiry._id,
        property: {
          title: property.title,
          slug: property.slug,
        },
        submittedAt: enquiry.createdAt,
      },
    })
  } catch (error) {
    console.error('Create enquiry error:', error)

    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({
        success: false,
        message: 'Please check your enquiry details.',
      })
    }

    res.status(500).json({
      success: false,
      message: 'Unable to submit your enquiry. Please try again.',
    })
  }
}