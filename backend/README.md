# Dental Viewer Backend API

RESTful API for the Dental OHIF Viewer with authentication and state persistence.

## Features

- JWT-based authentication
- User registration and login
- Viewer state persistence
- Measurements storage and export
- CORS support
- Health check endpoint

## Quick Start

### Development

```bash
npm install
npm run dev
```

### Production

```bash
npm install --production
npm start
```

### Docker

```bash
docker build -t dental-viewer-backend .
docker run -p 3001:3001 dental-viewer-backend
```

## Environment Variables

Create a `.env` file:

```env
PORT=3001
NODE_ENV=development
JWT_SECRET=your-secret-key
CORS_ORIGIN=http://localhost:3000
SESSION_TIMEOUT=24h
```

## API Endpoints

### Health Check
- `GET /health` - Server health status

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### State Persistence
- `GET /api/state/:studyId` - Get viewer state
- `POST /api/state/:studyId` - Save viewer state
- `DELETE /api/state/:studyId` - Delete viewer state
- `GET /api/state/user/all` - Get all user states

### Measurements
- `GET /api/measurements/:studyId` - Get measurements
- `POST /api/measurements/:studyId` - Save measurement
- `PUT /api/measurements/:studyId/:measurementId` - Update measurement
- `DELETE /api/measurements/:studyId/:measurementId` - Delete measurement
- `POST /api/measurements/:studyId/export` - Export measurements

## Demo Credentials

- Email: `demo@dental.com` / Password: `demo123`
- Email: `admin@dental.com` / Password: `admin123`

## Production Deployment

### Using PM2

```bash
npm install -g pm2
pm2 start src/server.js --name dental-backend
pm2 save
pm2 startup
```

### Using Docker

```bash
docker build -t dental-backend .
docker run -d -p 3001:3001 --name dental-backend dental-backend
```

## Database Integration

To use MySQL instead of in-memory storage:

1. Install MySQL driver: `npm install mysql2`
2. Set `MYSQL_HOST`, `MYSQL_USER`, `MYSQL_PASSWORD`, and `MYSQL_DATABASE` in `.env`
3. Create database schema and tables
4. Update routes to use MySQL queries

## Security

- Change `JWT_SECRET` in production
- Use HTTPS in production
- Implement rate limiting
- Add input validation
- Use environment variables for secrets

## License

MIT

