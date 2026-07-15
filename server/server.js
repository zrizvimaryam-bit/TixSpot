import dotenv from 'dotenv'
dotenv.config()

import { createApp } from './app.js'
import { connectToDatabase } from './config/db.js'

function startServer() {
  const port = Number(process.env.PORT || 5000)
  const app = createApp()
  app.listen(port, () => {
    console.log(`TixSpot API listening on http://localhost:${port}`)
  })
}

if (process.env.NODE_ENV !== 'test') {
  connectToDatabase().then(startServer)
}

// Kept as a default export for anything importing the server module
// directly (e.g. serverless wrappers); tests import createApp from
// ./app.js instead, since that's the piece with no side effects.
export default createApp()
