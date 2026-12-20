import dotenv from 'dotenv'

dotenv.config()

const { default: connectDB } = await import('../config/database.js')
const { default: Admin } = await import('../models/Admin.js')

const createAdmin = async () => {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('Missing administrator configuration in .env')
    }

    if (ADMIN_PASSWORD.length < 12) {
      throw new Error('Administrator password must be at least 12 characters.')
    }

    await connectDB()

    const existingAdmin = await Admin.findOne({
      email: ADMIN_EMAIL.trim().toLowerCase(),
    })

    if (existingAdmin) {
      console.log('An administrator with this email already exists.')
      return
    }

    const admin = await Admin.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: 'admin',
    })

    console.log('Administrator account created successfully.')
    console.log(`Name: ${admin.name}`)
    console.log(`Email: ${admin.email}`)
    console.log(`Admin ID: ${admin._id}`)
  } catch (error) {
    console.error('Administrator setup failed:', error.message)
    process.exitCode = 1
  } finally {
    const mongoose = await import('mongoose')
    await mongoose.default.disconnect()
  }
}

createAdmin()