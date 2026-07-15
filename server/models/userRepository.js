import { User } from './User.js'
import { isMongoConnected } from '../config/db.js'

// In-memory fallback store, used only while MongoDB is unreachable. Kept
// private to this module so nothing outside the data layer can touch it
// directly — controllers only ever call the functions below.
const memoryUsers = []

export async function findUserByEmail(email) {
  if (isMongoConnected()) return User.findOne({ email })
  return memoryUsers.find((user) => user.email === email) || null
}

export async function createUserRecord({ name, email, passwordHash }) {
  if (isMongoConnected()) return User.create({ name, email, passwordHash, wishlist: [] })

  const user = {
    _id: `${Date.now()}-${memoryUsers.length + 1}`,
    name,
    email,
    passwordHash,
    wishlist: [],
  }
  memoryUsers.push(user)
  return user
}

export async function saveUser(user) {
  if (isMongoConnected()) return user.save()
  return user
}
