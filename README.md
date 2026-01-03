# Real Estate Multi-Tenancy Application

A full-stack MERN application for real estate management with multi-tenancy support, featuring a React Native mobile app for users/agents/landlords and a React admin dashboard.

## 🏗️ Architecture

### Backend (Node.js + Express + MongoDB)
- RESTful API with JWT authentication
- Role-based authorization (Admin, Agent, Landlord, User)
- Property management with geolocation
- Agent approval workflow
- File upload for property images

### Mobile App (React Native + Expo)
- Cross-platform iOS/Android support
- Property browsing and search
- Map integration for property locations
- User authentication
- Agent/Landlord property management
- User engagement system

### Admin Dashboard (React + Vite)
- Agent approval management
- User management
- Property moderation
- Analytics dashboard
- Material-UI components

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn
- Expo CLI (for mobile app)
- Android Studio / Xcode (optional, for emulators)

## 🚀 Getting Started

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment variables
# Edit .env file with your MongoDB connection string and JWT secret

# Start MongoDB (if running locally)
mongod

# Run the server
npm run dev
```

The backend will run on `http://localhost:5000`

### 2. Mobile App Setup

```bash
cd mobile

# Install dependencies
npm install

# Update API URL in src/services/api.js if needed
# Change API_URL to your backend URL (use your local IP for physical devices)

# Start the app
npm start

# Run on specific platform
npm run android    # For Android
npm run ios        # For iOS (macOS only)
```

### 3. Admin Dashboard Setup

```bash
cd admin-dashboard

# Install dependencies
npm install

# Update API URL in .env if needed

# Run the development server
npm run dev
```

The admin dashboard will run on `http://localhost:3000`

## 👥 User Roles

### Regular User
- Browse properties
- Search properties by location, price, type
- View property details with map
- Engage with agents/landlords
- Request to become an agent

### Landlord
- All user permissions
- Post and manage properties
- Receive engagement requests

### Agent
- All landlord permissions
- Must be approved by admin first
- Professional property listing

### Admin
- Approve/reject agent requests
- Manage all users
- Moderate properties
- View system analytics

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/request-agent` - Request agent approval
- `GET /api/auth/me` - Get current user

### Properties
- `GET /api/properties` - Get all properties (with filters)
- `GET /api/properties/:id` - Get property details
- `POST /api/properties` - Create property (agent/landlord)
- `PUT /api/properties/:id` - Update property
- `DELETE /api/properties/:id` - Delete property
- `GET /api/properties/nearby` - Get nearby properties

### Agents
- `GET /api/agents` - Get all approved agents
- `GET /api/agents/:id` - Get agent details
- `GET /api/agents/:id/properties` - Get agent's properties
- `POST /api/agents/engage` - Engage with agent

### Admin
- `GET /api/admin/stats` - Get dashboard statistics
- `GET /api/admin/agent-requests` - Get pending agent requests
- `PUT /api/admin/agent-requests/:id/approve` - Approve agent
- `PUT /api/admin/agent-requests/:id/reject` - Reject agent
- `GET /api/admin/users` - Get all users
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/properties` - Get all properties
- `DELETE /api/admin/properties/:id` - Delete property

## 🗄️ Database Schema

### User
- email, password (hashed)
- role: user | agent | landlord | admin
- fullName, phone, avatar
- isApproved (for agents)

### Property
- title, description, price
- propertyType: sale | rent
- category: house | apartment | land | commercial
- bedrooms, bathrooms, area
- images[]
- location: { address, city, coordinates }
- owner (ref: User)
- status: active | pending | sold | rented

### AgentRequest
- userId (ref: User)
- businessName, licenseNumber
- documents[]
- status: pending | approved | rejected
- reviewedBy, reviewedAt

### Engagement
- user (ref: User)
- targetUser (ref: User)
- property (ref: Property)
- message
- status: pending | responded | closed

## 📱 Mobile App Features

- **Authentication**: Login, Register with role selection
- **Home**: Property feed with cards
- **Property Details**: Images, map, owner info, contact button
- **Search**: Filter by price, location, type
- **Profile**: Role-based menu, property management
- **Navigation**: Bottom tabs + stack navigation

## 💻 Admin Dashboard Features

- **Dashboard**: Statistics cards (users, agents, properties)
- **Agent Requests**: Table with approve/reject actions
- **Users Management**: Filter by role, delete users
- **Properties**: View all properties, moderation
- **Responsive**: Material-UI components

## 🔧 Configuration

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/real-estate-db
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

### Mobile App (src/services/api.js)
```javascript
const API_URL = 'http://YOUR_LOCAL_IP:5000/api';
```

### Admin Dashboard (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 📦 Tech Stack

**Backend:**
- Express.js - Web framework
- MongoDB + Mongoose - Database
- JWT - Authentication
- Multer - File uploads
- Bcrypt - Password hashing

**Mobile:**
- React Native + Expo
- React Navigation - Routing
- React Native Maps - Map integration
- Axios - HTTP client
- AsyncStorage - Local storage

**Admin:**
- React + Vite
- Material-UI - UI components
- React Router DOM - Routing
- Chart.js - Analytics
- React Toastify - Notifications

## 🚦 Testing

### Create Admin User
Run this in MongoDB or through a script:
```javascript
// In MongoDB shell or Compass
db.users.insertOne({
  email: "admin@example.com",
  password: "$2a$10$...", // Use bcrypt to hash "admin123"
  fullName: "Admin User",
  role: "admin",
  isApproved: true
})
```

### Test Flow
1. **Backend**: Start server, verify API at http://localhost:5000
2. **Mobile**: Register as user/landlord, browse properties
3. **Admin**: Login, approve agent requests
4. **Agent**: Post properties after approval

## 📝 Notes

- For production deployment, update environment variables
- Configure proper MongoDB connection string
- Set up cloud storage (AWS S3/Cloudinary) for images
- Add SSL certificates
- Configure push notifications
- Set up proper error logging
- Add rate limiting
- Implement data validation

## 🤝 Development Workflow

1. Start MongoDB
2. Run backend: `cd backend && npm run dev`
3. Run mobile: `cd mobile && npm start`
4. Run admin: `cd admin-dashboard && npm run dev`

## 📄 License

MIT

## 👨‍💻 Support

For issues or questions, please check the documentation or create an issue.
