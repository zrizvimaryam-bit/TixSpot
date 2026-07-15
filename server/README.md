# TixSpot backend

## Structure

```
server/
  server.js               entrypoint — loads .env, connects to Mongo, starts listening
  app.js                  Express app factory (middleware + route mounting), no side effects
  config/
    db.js                 Mongo connection + connection-state helper
  models/
    User.js                Mongoose schema/model
    userRepository.js      data-access layer (Mongo, or in-memory fallback if Mongo is down)
  data/
    fallbackMovies.js      demo catalogue served if TMDB itself is unreachable
  controllers/
    auth.controller.js     signup / login / me
    wishlist.controller.js wishlist read/add/remove
    movies.controller.js   TMDB proxy (now-showing / trending / by id / search)
  routes/
    health.routes.js       GET  /api/health
    auth.routes.js          POST /api/auth/signup, POST /api/auth/login
    me.routes.js             GET  /api/me
    wishlist.routes.js      GET/POST /api/wishlist, DELETE /api/wishlist/:movieId
    movies.routes.js        GET  /api/movies/now-showing, /trending, /search, /:id
  middleware/
    requireUser.js          resolves the request's user (401/404) and attaches req.user
  utils/
    hash.js                 password hashing
```

Controllers never touch mongoose or the in-memory store directly — they only call
into `models/userRepository.js`, so swapping storage layers later doesn't touch
route or controller code.

## Run locally

```bash
node server/server.js
```

The API runs on port 5000 by default and exposes:

- GET /api/health
- POST /api/auth/signup
- POST /api/auth/login
- GET /api/me
- GET /api/wishlist
- POST /api/wishlist
- DELETE /api/wishlist/:movieId
- GET /api/movies/now-showing
- GET /api/movies/trending
- GET /api/movies/search?q=
- GET /api/movies/:id

## Movies / TMDB

The server holds the TMDB key (`TMDB_API_KEY` in `server/.env`) and proxies all
movie requests — the browser never sees the key. If TMDB is unreachable, these
routes fall back to a small bundled demo catalogue (`data/fallbackMovies.js`)
instead of erroring out, matching the resilience the frontend used to implement
on its own.

## Tests

```bash
node --test server/server.test.js
```

## MongoDB

Set MONGODB_URI to a real MongoDB connection string to persist users and wishlists
instead of using the built-in in-memory fallback.
