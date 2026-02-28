# CAMPUSSHIELD - AI-Based Women Safety System

A comprehensive women safety web application with emergency SOS alerts, live location tracking, video recording, and AI-based threat detection.

## 🌟 Features

### User Features
- **User Authentication**: Secure signup/login with password hashing
- **Emergency SOS Button**: One-tap alert with automatic geolocation
- **Siren System**: Audio alert to attract attention during emergencies
- **Video Recording**: Record and upload evidence with MediaRecorder API
- **Live Location Tracking**: Real-time GPS location with Leaflet.js maps
- **SOS History**: View all past emergency alerts
- **Connected Devices**: Simulated smartwatch and headphone connectivity
- **AI Threat Detection**: Real-time threat status monitoring
- **Emergency Contacts**: Store up to 5 emergency contacts

### Admin Features
- **Admin Dashboard**: Real-time statistics and monitoring
- **Active Alerts Management**: View and resolve SOS alerts
- **Video Library**: Access all recorded videos
- **Device Monitoring**: Track all connected devices
- **User Management**: View registered users
- **Alert Notifications**: Dashboard alerts with audio notifications

## 🎨 Design

- **Theme**: Light mode with soft pink and rose accents
- **Color Palette**: 
  - Primary: Rose-600 (#E11D48)
  - Secondary: Pink-100 (#FCE7F3)
  - Emergency: Red-600 (#DC2626)
  - Background: White with pink gradient accents
- **Typography**: 
  - Headings: Manrope
  - Body: Inter
- **Mobile-First**: Fully responsive design

## 🚀 Technology Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: MongoDB with Motor (async driver)
- **Authentication**: Passlib + Bcrypt for password hashing
- **Session Management**: Starlette SessionMiddleware
- **File Upload**: Python-multipart
- **API**: RESTful endpoints with /api prefix

### Frontend
- **Framework**: React 19
- **Routing**: React Router DOM v7
- **Styling**: Tailwind CSS + Shadcn UI Components
- **Maps**: Leaflet.js + React-Leaflet
- **Icons**: Lucide React
- **Notifications**: Sonner
- **HTTP Client**: Axios

## 📁 Project Structure

```
/app/
├── backend/
│   ├── server.py           # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   ├── .env                # Environment variables
│   ├── uploads/            # Video storage
│   └── logs/               # Application logs
│
└── frontend/
    ├── src/
    │   ├── pages/          # Route pages
    │   │   ├── UserLogin.js
    │   │   ├── UserSignup.js
    │   │   ├── AdminLogin.js
    │   │   ├── UserDashboard.js
    │   │   ├── AdminDashboard.js
    │   │   ├── MapPage.js
    │   │   ├── SOSHistory.js
    │   │   ├── DevicesPage.js
    │   │   ├── AdminVideos.js
    │   │   ├── AdminAlerts.js
    │   │   └── AdminDevices.js
    │   │
    │   ├── components/     # Reusable components
    │   │   ├── SOSButton.js
    │   │   ├── VideoRecorder.js
    │   │   ├── AIStatus.js
    │   │   └── ui/         # Shadcn components
    │   │
    │   ├── context/        # React Context
    │   │   └── AuthContext.js
    │   │
    │   ├── services/       # API services
    │   │   └── api.js
    │   │
    │   ├── App.js
    │   └── index.js
    │
    └── package.json
```

## 🔧 Installation & Setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- MongoDB
- Yarn

### Backend Setup
```bash
cd /app/backend
pip install -r requirements.txt
```

### Frontend Setup
```bash
cd /app/frontend
yarn install
```

### Environment Variables

**Backend (.env):**
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
CORS_ORIGINS=*
SECRET_KEY=your-secret-key
```

**Frontend (.env):**
```
REACT_APP_BACKEND_URL=https://your-domain.com
```

### Running the Application

Backend and frontend are managed by Supervisor:
```bash
sudo supervisorctl status
sudo supervisorctl restart backend
sudo supervisorctl restart frontend
```

Or manually:
```bash
# Backend
cd /app/backend
uvicorn server:app --host 0.0.0.0 --port 8001

# Frontend  
cd /app/frontend
yarn start
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/admin-login` - Admin login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### SOS System
- `POST /api/sos/trigger` - Trigger SOS alert
- `GET /api/sos/active` - Get active alerts
- `GET /api/sos/history` - Get alert history

### Video
- `POST /api/video/upload` - Upload video
- `GET /api/video/list` - List user videos
- `GET /api/video/download/{filename}` - Download video

### Devices
- `GET /api/devices/list` - Get user devices
- `POST /api/devices/simulate` - Create simulated devices

### AI
- `GET /api/ai/status` - Get threat detection status

### Admin
- `GET /api/admin/sos/active` - Get active alerts
- `GET /api/admin/sos/all` - Get all alerts
- `POST /api/admin/sos/{alert_id}/resolve` - Resolve alert
- `GET /api/admin/video/list` - Get all videos
- `GET /api/admin/devices/all` - Get all devices
- `GET /api/admin/stats` - Get dashboard statistics

## 🔐 Default Admin Credentials

```
Email: admin@campussheild.com
Password: admin123
Secret Key: secret_key_123
```

## 🧪 Testing

The application has been comprehensively tested with:
- ✅ All 8 backend API endpoints working
- ✅ User authentication flow
- ✅ Admin authentication with secret key
- ✅ SOS alert system with geolocation
- ✅ Video recording and upload
- ✅ Map integration with Leaflet
- ✅ Device simulation
- ✅ AI threat detection
- ✅ Admin dashboard and alert management
- ✅ Responsive design and theme compliance

## 🎯 Key Features Implementation

### SOS Button
- Floating action button always visible
- One-tap emergency alert
- Automatic geolocation capture
- Visual feedback with animation
- Vibration support (if available)
- Siren audio playback

### Video Recording
- Browser-based camera access
- WebM format recording
- Real-time preview
- Upload to server
- Admin playback and download

### Live Map
- OpenStreetMap integration
- Real-time location tracking
- 16+ zoom level for accuracy
- Marker with user position
- Admin can view alert locations

### AI Threat Detection
- Simulated threat detection
- Confidence scoring
- Real-time status updates
- Visual indicators (safe/threat)

## 📱 Mobile Support

- Fully responsive design
- Touch-optimized SOS button
- Mobile-first approach
- Works on iOS and Android browsers
- Geolocation API support
- Camera API support

## 🛡️ Security

- Password hashing with bcrypt
- Session-based authentication
- CORS configuration
- Input validation
- Secure file uploads
- Admin secret key protection

## 📊 Database Schema

### Collections

**users**
- id, name, email, password (hashed), phone, age, address
- emergency_contacts: [{ name, phone, relation }]
- created_at

**admins**
- id, email, password (hashed), secret_key, created_at

**sos_alerts**
- id, user_id, user_name, user_phone
- latitude, longitude, timestamp, status
- resolved_at, resolved_by (for resolved alerts)

**videos**
- id, user_id, user_name, filename, timestamp

**connected_devices**
- id, user_id, device_name, device_type, status

## 🚦 Status

- ✅ Backend: Fully operational
- ✅ Frontend: Fully operational
- ✅ Database: Connected and working
- ✅ Authentication: User and Admin working
- ✅ SOS System: Functional
- ✅ Video Recording: Functional
- ✅ Map Integration: Functional
- ✅ Admin Dashboard: Functional

## 📝 Notes

- Preview URL may take 3-5 minutes to warm up on first access
- All functionality tested and working on localhost
- Siren audio requires user interaction to play (browser policy)
- Camera/location permissions required for respective features
- AI threat detection is simulated (can be replaced with YOLOv8 for real detection)

## 🎓 Educational Purpose

This application demonstrates:
- Full-stack development with FastAPI + React
- Real-time location tracking
- Media recording in browsers
- Secure authentication patterns
- RESTful API design
- MongoDB integration
- Responsive UI/UX design
- Women safety technology solutions

---

**Built with ❤️ for women's safety and empowerment**
