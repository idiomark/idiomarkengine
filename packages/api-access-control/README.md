# PCP Access Control API

> Granular permissions, team management, and enterprise SSO for the Personality Characterization Protocol

## Features

- **Granular Permissions**: Fine-grained control over profile data access with resource-level and action-based permissions
- **Team Management**: Shared profiles, team roles (owner, admin, member, viewer), and member management
- **Selective Disclosure**: Choose which profile data to share with whom (public, shared, private visibility)
- **Enterprise SSO**: Single sign-on integration for corporate users (Okta, Auth0, Azure AD, Google Workspace)
- **Access Control Lists (ACL)**: Profile-specific access control with permission levels (read, write, admin, owner)
- **Audit Logging**: Complete audit trail of all access control decisions
- **RBAC + ABAC**: Role-Based and Attribute-Based Access Control using Casbin

## Tech Stack

- **Framework**: Fastify (Node.js web framework)
- **Database**: PostgreSQL with pg driver
- **Authentication**: JWT (compatible with PCP Cloud API)
- **Authorization**: Casbin for complex permission rules
- **Documentation**: OpenAPI/Swagger
- **Language**: TypeScript
- **Testing**: Vitest

## Installation

```bash
cd packages/api-access-control
npm install
```

## Configuration

Environment variables:

```bash
# Server
PORT=3001
HOST=0.0.0.0
LOG_LEVEL=info

# Database
DATABASE_URL=postgres://postgres:postgres@localhost:5432/pcp_access_control

# JWT
JWT_SECRET=your-secret-key-here
```

## Database Setup

Run migrations to create the database schema:

```bash
npm run db:migrate
```

Seed the database with sample data (optional):

```bash
npm run db:seed
```

To rollback migrations:

```bash
npm run db:migrate down
```

## Running the Server

Development mode with auto-reload:

```bash
npm run dev
```

Production mode:

```bash
npm run build
npm start
```

The API will be available at `http://localhost:3001`

API documentation (Swagger UI) is available at `http://localhost:3001/docs`

## API Endpoints

### Permissions

```
POST   /api/v1/permissions           - Create permission
GET    /api/v1/permissions           - List user permissions
GET    /api/v1/permissions/user      - Get current user's permissions
GET    /api/v1/permissions/:id       - Get permission by ID
PUT    /api/v1/permissions/:id       - Update permission
DELETE /api/v1/permissions/:id       - Delete permission
POST   /api/v1/permissions/check     - Check permission
```

### Teams

```
POST   /api/v1/teams                     - Create team
GET    /api/v1/teams                    - List user teams
GET    /api/v1/teams/:id               - Get team by ID
PUT    /api/v1/teams/:id               - Update team
DELETE /api/v1/teams/:id              - Delete team
POST   /api/v1/teams/:id/members       - Add team member
GET    /api/v1/teams/:id/members       - Get team members
PUT    /api/v1/teams/:id/members/:userId - Update team member
DELETE /api/v1/teams/:id/members/:userId - Remove team member
```

### Profile ACLs

```
POST   /api/v1/profiles/:id/acl              - Set profile ACL
GET    /api/v1/profiles/:id/acl              - Get profile ACL
PUT    /api/v1/profiles/acl/:aclId           - Update ACL entry
DELETE /api/v1/profiles/:id/acl              - Clear profile ACL
DELETE /api/v1/profiles/acl/:aclId           - Delete ACL entry
GET    /api/v1/profiles/:id/check            - Check profile access
POST   /api/v1/profiles/:id/disclosure       - Set selective disclosure
GET    /api/v1/profiles/:id/disclosure       - Get selective disclosures
DELETE /api/v1/profiles/:id/disclosure       - Delete selective disclosure
GET    /api/v1/profiles/:id/fields           - Get visible fields
GET    /api/v1/profiles/:id/fields/:fieldPath/check - Check field visibility
```

### Enterprise SSO

```
GET    /api/v1/enterprise/sso/config           - Get SSO configurations
POST   /api/v1/enterprise/sso/config           - Create SSO configuration
GET    /api/v1/enterprise/sso/config/:id        - Get SSO configuration by ID
PUT    /api/v1/enterprise/sso/config/:id        - Update SSO configuration
DELETE /api/v1/enterprise/sso/config/:id       - Delete SSO configuration
GET    /api/v1/enterprise/sso/:id/login        - Get SSO authorization URL
GET    /api/v1/enterprise/sso/:id/callback     - SSO callback handler
GET    /api/v1/enterprise/sso/config/:id/users - Get SSO user mappings
GET    /api/v1/enterprise/sso/user             - Get current user's SSO info
POST   /api/v1/enterprise/sso/config/:id/disconnect/:externalUserId - Disconnect SSO user
```

## Usage Examples

### Creating a Permission

```bash
curl -X POST http://localhost:3001/api/v1/permissions \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-uuid",
    "resource": "profile",
    "action": "read",
    "conditions": {
      "type": "time_based",
      "days": ["monday", "tuesday", "wednesday", "thursday", "friday"],
      "start_hour": 9,
      "end_hour": 17
    }
  }'
```

### Creating a Team

```bash
curl -X POST http://localhost:3001/api/v1/teams \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Engineering Team",
    "description": "Platform engineering team",
    "settings": {
      "maxMembers": 50
    }
  }'
```

### Setting Profile ACL

```bash
curl -X POST http://localhost:3001/api/v1/profiles/PROFILE_ID/acl \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "grantedTo": "TEAM_ID",
    "granteeType": "team",
    "permissionLevel": "read",
    "expiresAt": "2025-12-31T23:59:59Z"
  }'
```

### Selective Disclosure

```bash
curl -X POST http://localhost:3001/api/v1/profiles/PROFILE_ID/disclosure \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "fieldPath": "personality.traits.openness",
    "visibility": "shared",
    "allowedGrantees": ["user-uuid-1", "user-uuid-2"]
  }'
```

### Enterprise SSO Configuration

```bash
curl -X POST http://localhost:3001/api/v1/enterprise/sso/config \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "okta",
    "organizationId": "org-uuid",
    "config": {
      "clientId": "your-client-id",
      "clientSecret": "your-client-secret",
      "redirectUri": "http://localhost:3000/callback",
      "oktaDomain": "example.okta.com"
    }
  }'
```

## Permission Levels

- **read**: Can view the resource
- **write**: Can modify the resource
- **admin**: Can manage permissions on the resource
- **owner**: Full control including deletion

## Team Roles

- **owner**: Full control, can delete team
- **admin**: Can manage members and settings
- **member**: Can access team resources
- **viewer**: Read-only access to team resources

## Visibility Levels

- **public**: Visible to everyone
- **shared**: Visible to specific grantees
- **private**: Visible only to owner

## Audit Logging

All access control decisions are logged to the `audit_logs` table with:
- User ID
- Action performed
- Resource type and ID
- Result (allowed/denied/error)
- Reason for the decision
- IP address and user agent
- Timestamp

## Architecture

```
packages/api-access-control/
├── src/
│   ├── routes/           # API route handlers
│   ├── services/         # Business logic layer
│   ├── middleware/       # Auth and RBAC middleware
│   ├── casbin/          # Authorization models and policies
│   ├── database/        # Schema and migrations
│   └── index.ts         # Main server entry point
├── test/                # Test suite
└── package.json
```

## Testing

Run the test suite:

```bash
npm test
```

Run with coverage:

```bash
npm run test:coverage
```

## SSO Providers Supported

- **Okta**: Enterprise identity provider
- **Auth0**: Identity and access management
- **Azure AD**: Microsoft's cloud identity service
- **Google Workspace**: Google's enterprise suite

## License

MIT

## Contributing

See the main PCP repository contributing guidelines.
