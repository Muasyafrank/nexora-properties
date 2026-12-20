import jwt from 'jsonwebtoken'
import Admin from '../models/Admin.js'

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
})

const generateToken = (admin) => {
  return jwt.sign(
    {
      sub: admin._id.toString(),
      role: admin.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    }
  )
}

// POST /api/v1/auth/login
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your email and password.',
      })
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    }).select('+password')

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const isPasswordValid = await admin.comparePassword(password)

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    admin.lastLogin = new Date()
    await admin.save()

    const token = generateToken(admin)

    res.cookie('nexora_admin_token', token, {
      ...getCookieOptions(),
      maxAge: 24 * 60 * 60 * 1000,
    })

    return res.status(200).json({
      success: true,
      message: 'Administrator login successful.',
      data: {
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
    })
  } catch (error) {
    console.error('Admin login error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to process login. Please try again.',
    })
  }
}

// POST /api/v1/auth/logout
export const logoutAdmin = (req, res) => {
  res.clearCookie('nexora_admin_token', getCookieOptions())

  return res.status(200).json({
    success: true,
    message: 'Administrator logged out successfully.',
  })
}