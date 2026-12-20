import mongoose from 'mongoose'

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: [true, 'Property description is required'],
    },

    category: {
      type: String,
      required: true,
      enum: ['Residential', 'Commercial', 'Land', 'Industrial'],
    },

    propertyType: {
      type: String,
      required: true,
      trim: true,
    },

    listingType: {
      type: String,
      required: true,
      enum: ['Sale', 'Rent', 'Lease'],
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      default: 'KES',
      enum: ['KES', 'USD', 'EUR', 'GBP'],
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    county: {
      type: String,
      required: true,
      trim: true,
    },

    bedrooms: {
      type: Number,
      min: 0,
      default: null,
    },

    bathrooms: {
      type: Number,
      min: 0,
      default: null,
    },

    area: {
      type: Number,
      min: 0,
      default: null,
    },

    areaUnit: {
      type: String,
      enum: ['sqm', 'acres', 'hectares'],
      default: 'sqm',
    },

    images: [
      {
        url: {
          type: String,
          required: true,
        },
        publicId: String,
        isPrimary: {
          type: Boolean,
          default: false,
        },
      },
    ],

    features: [{
      type: String,
      trim: true,
    }],

    status: {
      type: String,
      enum: ['Available', 'Under Offer', 'Sold', 'Rented'],
      default: 'Available',
    },

    featured: {
      type: Boolean,
      default: false,
    },

    published: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes for common catalogue queries
propertySchema.index({ category: 1, listingType: 1, status: 1 })
propertySchema.index({ county: 1, location: 1 })
propertySchema.index({ featured: 1, published: 1 })
propertySchema.index({ price: 1 })

const Property = mongoose.model('Property', propertySchema)

export default Property