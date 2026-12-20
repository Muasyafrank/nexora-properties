import dotenv from 'dotenv'

dotenv.config()

import connectDB from './src/config/database.js'

const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    const { default: app } = await import('./src/app.js')

    await connectDB()

    app.listen(PORT, () => {
      console.log(`NEXORA API running on port ${PORT}`)
      console.log(`Environment: ${process.env.NODE_ENV}`)
      console.log(`Frontend URL: ${process.env.CLIENT_URL}`)
    })
  } catch (error) {
    console.error('Server startup failed:', error.message)
    process.exit(1)
  }
}

startServer()