# Database and environment setup

## 1. Start MongoDB

Choose one:

- **Installed on Windows:** open PowerShell and run `Get-Service MongoDB`. The status should be `Running`.
- **Docker:** `docker run -d --name todo-mongo -p 27017:27017 mongo:8`
- **MongoDB Atlas:** create a free cluster and a database user, allow your IP address, and copy the connection string.

You do not need to create the database or its collections. MongoDB creates them when the first account is saved.

## 2. Create the environment file

From the project folder:

```
npm run setup
```

This installs the packages and creates `backend/.env`. The file is in `.gitignore`, so the keys never reach GitHub.

| Variable | Purpose | Default |
| --- | --- | --- |
| `PORT` | Port for the API | `4000` |
| `MONGODB_URI` | Database address. Replace it if you use Atlas. | `mongodb://127.0.0.1:27017/todo_fullstack` |
| `JWT_ACCESS_SECRET` | Signs and checks the access tokens | random, made by setup |
| `JWT_REFRESH_SECRET` | Signs and checks the refresh cookie. Must be different from the first key. | random, made by setup |
| `JWT_ACCESS_EXPIRES` | Life of an access token | `15m` |
| `JWT_REFRESH_DAYS` | Life of the refresh cookie in days | `7` |
| `NODE_ENV` | `production` sends the cookie over HTTPS only | `development` |

To create a key by hand:

```
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

The server will not start if a key is missing, shorter than 32 characters, or the same as the other one. Changing the keys logs everyone out.

## 3. Start and check the connection

```
npm run dev
```

The database is connected when the terminal shows:

```
[api] [db] Connected to MongoDB database "todo_fullstack"
[api] [server] API listening on http://localhost:4000
```

Create an account at http://localhost:5173 and add a task. To see the saved records, open MongoDB Compass, connect to `mongodb://127.0.0.1:27017`, and open `todo_fullstack`. It has a `users` collection, where passwords appear only as bcrypt hashes, and a `tasks` collection.

## Common problems

| Message | Fix |
| --- | --- |
| `connect ECONNREFUSED 127.0.0.1:27017` | MongoDB is not running. Go back to step 1. |
| `JWT_ACCESS_SECRET is missing or too short` | Run `npm run env --prefix backend`, or add a key to `backend/.env`. |
| `Port 5173 is already in use` or `EADDRINUSE` | Close the other program using that port, or an older copy of this app. |
