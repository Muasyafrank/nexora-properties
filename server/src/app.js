import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import { rateLimit } from 'express-rate-limit'

import propertyRoutes from './routes/propertyRouters.js'
import enquiryRoutes from './routes/enquiryRoutes.js'
import authRoutes from './routes/authRoutes.js'
import adminPropertyRoutes from './routes/adminPropertyRoutes.js'
import adminEnquiryRoutes from './routes/adminEnquiryRoutes.js'
import adminDashboardRoutes from './routes/adminDashboardRoutes.js'
const app = express()

// ==========================================
// SECURITY MIDDLEWARE
// ==========================================

app.use(helmet())

// ==========================================
// CORS CONFIGURATION
// ==========================================

const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an origin (e.g. curl/Postman)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      return callback(new Error(`CORS blocked for origin: ${origin}`))
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

// ==========================================
// REQUEST PARSING
// ==========================================

app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

// ==========================================
// HTTP REQUEST LOGGING
// ==========================================

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

// ==========================================
// API RATE LIMITING
// ==========================================

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
})

app.use('/api', apiLimiter)

// ==========================================
// HEALTH CHECK
// ==========================================

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'NEXORA PROPERTIES API is operational.',
    timestamp: new Date().toISOString(),
  })
})

// ==========================================
// PROPERTY ROUTES
// ==========================================

app.use('/api/v1/properties', propertyRoutes)
app.use('/api/v1/enquiries', enquiryRoutes)
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/admin/properties', adminPropertyRoutes)
app.use('/api/v1/admin/enquiries', adminEnquiryRoutes)
app.use('/api/v1/admin/dashboard', adminDashboardRoutes)
// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
})

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {
  console.error('API Error:', error.message)

  if (error.message.startsWith('CORS blocked')) {
    return res.status(403).json({
      success: false,
      message: error.message,
    })
  }

  res.status(error.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === 'development'
        ? error.message
        : 'Internal server error.',
  })
})

export default app