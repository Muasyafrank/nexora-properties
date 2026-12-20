import Property from '../models/Property.js'
import Enquiry from '../models/Enquiry.js'

// GET /api/v1/admin/dashboard
export const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalProperties,
      publishedProperties,
      unpublishedProperties,
      featuredProperties,
      totalEnquiries,
      newEnquiries,
      contactedEnquiries,
      closedEnquiries,
      recentEnquiries,
    ] = await Promise.all([
      Property.countDocuments(),

      Property.countDocuments({ published: true }),

      Property.countDocuments({ published: false }),

      Property.countDocuments({ featured: true }),

      Enquiry.countDocuments(),

      Enquiry.countDocuments({ status: 'New' }),

      Enquiry.countDocuments({ status: 'Contacted' }),

      Enquiry.countDocuments({ status: 'Closed' }),

      Enquiry.find()
        .populate('property', 'title slug location')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ])

    return res.status(200).json({
      success: true,
      data: {
        properties: {
          total: totalProperties,
          published: publishedProperties,
          unpublished: unpublishedProperties,
          featured: featuredProperties,
        },
        enquiries: {
          total: totalEnquiries,
          new: newEnquiries,
          contacted: contactedEnquiries,
          closed: closedEnquiries,
        },
        recentEnquiries,
      },
    })
  } catch (error) {
    console.error('Admin dashboard error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve dashboard statistics.',
    })
  }
}