# PCP Cloud API - Server Setup Guide

## Quick Start

### Test Server (No Dependencies Required)

The fastest way to test the API is using the minimal test server:

```bash
cd packages/api
node test-minimal.js
```

This runs a fully functional API server with:
- Mock OAuth authentication
- In-memory profile storage
- All CRUD operations
- Profile sharing

The server runs on `http://127.0.0.1:3001`

### Production Server (With PostgreSQL + Redis)

For production deployment:

1. **Install dependencies:**
```bash
cd packages/api
pnpm install
```

2. **Configure environment:**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Set up database:**
```bash
# Create PostgreSQL database
createdb pcp_cloud

# Tables are created automatically on server start
```

4. **Build and run:**
```bash
pnpm run build
pnpm start
```

The production server runs on `http://localhost:3000` (configurable via PORT env var)

## API Endpoints

### Authentication
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/auth/oauth` | POST | OAuth token exchange |
| `/api/v1/auth/refresh` | POST | Refresh access token |
| `/api/v1/auth/verify` | GET | Verify token validity |

### Profiles
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/profiles` | GET | List user profiles |
| `/api/v1/profiles` | POST | Create new profile |
| `/api/v1/profiles/:id` | GET | Get specific profile |
| `/api/v1/profiles/:id` | PUT | Update profile |
| `/api/v1/profiles/:id` | DELETE | Delete profile |
| `/api/v1/profiles/:id/share` | POST | Generate share token |
| `/api/v1/profiles/import/:token` | GET | Import shared profile |

### System
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | API information |
| `/health` | GET | Health check |

## Testing

### Quick Test

```bash
# Start test server
cd packages/api && node test-minimal.js

# In another terminal, run tests
curl http://127.0.0.1:3001/health
```

### Automated Test Script

```bash
# Requires jq for JSON formatting
bash packages/api/test-api.sh
```

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | Server port |
| `HOST` | 0.0.0.0 | Server host |
| `JWT_SECRET` | (dev value) | JWT signing secret |
| `DATABASE_URL` | (see .env) | PostgreSQL connection string |
| `REDIS_HOST` | localhost | Redis host |
| `REDIS_PORT` | 6379 | Redis port |
| `ENCRYPTION_KEY` | (dev value) | Libsodium encryption key |

### OAuth Providers

Currently supports mock OAuth for:
- GitHub
- Google
- Discord

To use real OAuth, configure:
- `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`
- `DISCORD_CLIENT_ID` / `DISCORD_CLIENT_SECRET`

## Development

### Project Structure

```
packages/api/
├── src/
│   ├── index.ts          # Main server (production)
│   ├── test-server.ts    # Test server with mock DB
│   ├── routes/          # API route handlers
│   ├── services/         # Business logic
│   ├── middleware/       # Auth middleware
│   ├── utils/           # Utilities (encryption, DB)
│   └── types/           # TypeScript types
├── test-minimal.js       # Standalone test server (no deps)
├── package.json
├── tsconfig.json
└── .env.example
```

### Running in Development Mode

```bash
pnpm run dev        # Production server with hot reload
pnpm run dev:test   # Test server with hot reload
```

## Browser Extension Integration

The browser extension expects the API at:
- Production: `https://api.pcp.cloud`
- Development: `http://localhost:3000` or `http://127.0.0.1:3001`

For local development with browser extension:
1. Start the test server
2. Update extension config to point to localhost
3. Enable CORS (already enabled by default)

## Production Deployment

### Security Checklist

- [ ] Change `JWT_SECRET` to strong random value
- [ ] Generate secure `ENCRYPTION_KEY`:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- [ ] Configure real OAuth provider credentials
- [ ] Enable HTTPS/TLS
- [ ] Set up PostgreSQL with proper backups
- [ ] Configure Redis with persistence
- [ ] Set up monitoring and logging
- [ ] Enable rate limiting
- [ ] Configure firewall rules

### Example Deployment (Docker)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Example Deployment (PM2)

```bash
pnpm run build
pm2 start dist/index.js --name pcp-api
pm2 save
pm2 startup
```

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000
# Kill process
kill -9 <PID>
```

### Database Connection Issues
- Check PostgreSQL is running
- Verify DATABASE_URL is correct
- Ensure database exists

### Redis Connection Issues
- Check Redis is running: `redis-cli ping`
- Verify host and port settings

## License

MIT
