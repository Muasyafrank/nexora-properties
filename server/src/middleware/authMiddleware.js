import jwt from 'jsonwebtoken'
import Admin from '../models/Admin.js'

export const protectAdmin = async (req, res, next) => {
  try {
    const token = req.cookies?.nexora_admin_token

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    if (decoded.role !== 'admin' || !decoded.sub) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      })
    }

    const admin = await Admin.findById(decoded.sub)

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Administrator account is unavailable.',
      })
    }

    req.admin = admin

    next()
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication session.',
    })
  }
}