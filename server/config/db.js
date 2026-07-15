import mongoose from 'mongoose'

let usingMongo = false

// Every model/repository checks this instead of touching mongoose directly,
// so the in-memory fallback logic lives in exactly one place.
export function isMongoConnected() {
  return usingMongo && mongoose.connection.readyState === 1
}

export async function connectToDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tixspot'
  if (mongoose.connection.readyState === 1) {
    usingMongo = true
    return
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    })
    usingMongo = true
    console.log('Connected to MongoDB for TixSpot')
  } catch (error) {
    usingMongo = false
    console.warn('MongoDB unavailable, using in-memory user store:', error.message)
  }
}
