from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Depends, Response, Request
from fastapi.responses import FileResponse, JSONResponse
from starlette.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
from datetime import datetime, timezone
from pathlib import Path
from passlib.hash import bcrypt
import os
import logging
import uuid
import shutil
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create uploads directory
UPLOADS_DIR = ROOT_DIR / 'uploads'
VIDEOS_DIR = UPLOADS_DIR / 'videos'
VIDEOS_DIR.mkdir(parents=True, exist_ok=True)

# Logging setup
LOGS_DIR = ROOT_DIR / 'logs'
LOGS_DIR.mkdir(exist_ok=True)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler(LOGS_DIR / 'system_logs.txt'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Session secret
SECRET_KEY = os.environ.get('SECRET_KEY', 'campusshield-secret-key-change-in-production')

# ============ MODELS ============

class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: str
    age: int
    address: str
    emergency_contacts: List[dict] = Field(default_factory=list)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class AdminLogin(BaseModel):
    email: EmailStr
    password: str
    secret_key: str

class SOSTrigger(BaseModel):
    latitude: float
    longitude: float

class SOSAlert(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    user_name: str
    user_phone: str
    latitude: float
    longitude: float
    timestamp: str
    status: str

class VideoRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    user_name: str
    filename: str
    timestamp: str

class Device(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    device_name: str
    device_type: str
    status: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    email: str
    phone: str
    age: int
    address: str
    emergency_contacts: List[dict]

# ============ AUTH DEPENDENCIES ============

async def get_current_user(request: Request):
    user_id = request.session.get('user_id')
    if not user_id:
        raise HTTPException(status_code=401, detail="Not authenticated")
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

async def get_current_admin(request: Request):
    admin_id = request.session.get('admin_id')
    if not admin_id:
        raise HTTPException(status_code=401, detail="Not authenticated as admin")
    admin = await db.admins.find_one({"id": admin_id}, {"_id": 0})
    if not admin:
        raise HTTPException(status_code=401, detail="Admin not found")
    return admin

# ============ ROUTES ============

@api_router.get("/")
async def root():
    return {"message": "CampusShield API"}

# User Authentication
@api_router.post("/auth/signup")
async def signup(user_data: UserSignup):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Hash password
    hashed_password = bcrypt.hash(user_data.password)
    
    # Create user
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "name": user_data.name,
        "email": user_data.email,
        "password": hashed_password,
        "phone": user_data.phone,
        "age": user_data.age,
        "address": user_data.address,
        "emergency_contacts": user_data.emergency_contacts,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    logger.info(f"New user registered: {user_data.email}")
    
    return {"success": True, "message": "User registered successfully"}

@api_router.post("/auth/login")
async def login(credentials: UserLogin, request: Request):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not bcrypt.verify(credentials.password, user['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    request.session['user_id'] = user['id']
    logger.info(f"User logged in: {credentials.email}")
    
    return {"success": True, "user": {"id": user['id'], "name": user['name'], "email": user['email']}}

@api_router.post("/auth/admin-login")
async def admin_login(credentials: AdminLogin, request: Request):
    admin = await db.admins.find_one({"email": credentials.email}, {"_id": 0})
    if not admin:
        raise HTTPException(status_code=401, detail="Invalid admin credentials")
    
    if not bcrypt.verify(credentials.password, admin['password']):
        raise HTTPException(status_code=401, detail="Invalid admin credentials")
    
    if credentials.secret_key != admin['secret_key']:
        raise HTTPException(status_code=401, detail="Invalid secret key")
    
    request.session['admin_id'] = admin['id']
    logger.info(f"Admin logged in: {credentials.email}")
    
    return {"success": True, "admin": {"id": admin['id'], "email": admin['email']}}

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    return {"user": {"id": user['id'], "name": user['name'], "email": user['email']}}

@api_router.post("/auth/logout")
async def logout(request: Request):
    request.session.clear()
    return {"success": True}

# SOS System
@api_router.post("/sos/trigger")
async def trigger_sos(sos_data: SOSTrigger, user: dict = Depends(get_current_user)):
    alert_id = str(uuid.uuid4())
    alert_doc = {
        "id": alert_id,
        "user_id": user['id'],
        "user_name": user['name'],
        "user_phone": user['phone'],
        "latitude": sos_data.latitude,
        "longitude": sos_data.longitude,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "status": "ACTIVE"
    }
    
    await db.sos_alerts.insert_one(alert_doc)
    
    # Log to file
    with open(LOGS_DIR / 'sos_logs.txt', 'a') as f:
        f.write(f"[{alert_doc['timestamp']}] SOS Alert - User: {user['name']}, Location: ({sos_data.latitude}, {sos_data.longitude})\n")
    
    logger.info(f"SOS triggered by {user['name']} at ({sos_data.latitude}, {sos_data.longitude})")
    
    return {"success": True, "alert_id": alert_id}

@api_router.get("/sos/active", response_model=List[SOSAlert])
async def get_active_sos(user: dict = Depends(get_current_user)):
    alerts = await db.sos_alerts.find({"user_id": user['id'], "status": "ACTIVE"}, {"_id": 0}).to_list(100)
    return alerts

@api_router.get("/sos/history", response_model=List[SOSAlert])
async def get_sos_history(user: dict = Depends(get_current_user)):
    alerts = await db.sos_alerts.find({"user_id": user['id']}, {"_id": 0}).sort("timestamp", -1).to_list(100)
    return alerts

# Admin SOS Management
@api_router.get("/admin/sos/active", response_model=List[SOSAlert])
async def admin_get_active_sos(admin: dict = Depends(get_current_admin)):
    alerts = await db.sos_alerts.find({"status": "ACTIVE"}, {"_id": 0}).sort("timestamp", -1).to_list(100)
    return alerts

@api_router.get("/admin/sos/all", response_model=List[SOSAlert])
async def admin_get_all_sos(admin: dict = Depends(get_current_admin)):
    alerts = await db.sos_alerts.find({}, {"_id": 0}).sort("timestamp", -1).to_list(1000)
    return alerts

@api_router.post("/admin/sos/{alert_id}/resolve")
async def resolve_sos(alert_id: str, admin: dict = Depends(get_current_admin)):
    result = await db.sos_alerts.update_one(
        {"id": alert_id},
        {"$set": {"status": "RESOLVED", "resolved_at": datetime.now(timezone.utc).isoformat(), "resolved_by": admin['id']}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    logger.info(f"SOS alert {alert_id} resolved by admin {admin['email']}")
    
    return {"success": True}

# Video System
@api_router.post("/video/upload")
async def upload_video(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    video_id = str(uuid.uuid4())
    filename = f"{video_id}_{file.filename}"
    file_path = VIDEOS_DIR / filename
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    video_doc = {
        "id": video_id,
        "user_id": user['id'],
        "user_name": user['name'],
        "filename": filename,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    
    await db.videos.insert_one(video_doc)
    logger.info(f"Video uploaded by {user['name']}: {filename}")
    
    return {"success": True, "video_id": video_id}

@api_router.get("/video/list", response_model=List[VideoRecord])
async def get_videos(user: dict = Depends(get_current_user)):
    videos = await db.videos.find({"user_id": user['id']}, {"_id": 0}).sort("timestamp", -1).to_list(100)
    return videos

@api_router.get("/admin/video/list", response_model=List[VideoRecord])
async def admin_get_videos(admin: dict = Depends(get_current_admin)):
    videos = await db.videos.find({}, {"_id": 0}).sort("timestamp", -1).to_list(1000)
    return videos

@api_router.get("/video/download/{filename}")
async def download_video(filename: str):
    file_path = VIDEOS_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Video not found")
    return FileResponse(file_path, media_type="video/webm", filename=filename)

# Device Management
@api_router.get("/devices/list", response_model=List[Device])
async def get_devices(user: dict = Depends(get_current_user)):
    devices = await db.connected_devices.find({"user_id": user['id']}, {"_id": 0}).to_list(100)
    return devices

@api_router.post("/devices/simulate")
async def simulate_devices(user: dict = Depends(get_current_user)):
    # Create simulated devices if they don't exist
    existing = await db.connected_devices.find_one({"user_id": user['id']}, {"_id": 0})
    if not existing:
        devices = [
            {
                "id": str(uuid.uuid4()),
                "user_id": user['id'],
                "device_name": "Smart Watch",
                "device_type": "wearable",
                "status": "connected"
            },
            {
                "id": str(uuid.uuid4()),
                "user_id": user['id'],
                "device_name": "Bluetooth Headphones",
                "device_type": "audio",
                "status": "connected"
            }
        ]
        await db.connected_devices.insert_many(devices)
        logger.info(f"Simulated devices created for {user['name']}")
    
    devices = await db.connected_devices.find({"user_id": user['id']}, {"_id": 0}).to_list(100)
    return devices

@api_router.get("/admin/devices/all", response_model=List[Device])
async def admin_get_all_devices(admin: dict = Depends(get_current_admin)):
    devices = await db.connected_devices.find({}, {"_id": 0}).to_list(1000)
    return devices

# Admin Stats
@api_router.get("/admin/stats")
async def get_admin_stats(admin: dict = Depends(get_current_admin)):
    total_users = await db.users.count_documents({})
    active_alerts = await db.sos_alerts.count_documents({"status": "ACTIVE"})
    total_alerts = await db.sos_alerts.count_documents({})
    total_videos = await db.videos.count_documents({})
    total_devices = await db.connected_devices.count_documents({})
    
    return {
        "total_users": total_users,
        "active_alerts": active_alerts,
        "total_alerts": total_alerts,
        "total_videos": total_videos,
        "total_devices": total_devices
    }

# AI Threat Detection (Simulated)
@api_router.get("/ai/status")
async def get_ai_status(user: dict = Depends(get_current_user)):
    # Simulated AI detection
    import random
    threat_detected = random.choice([True, False])
    confidence = random.uniform(0.7, 0.99) if threat_detected else random.uniform(0.1, 0.3)
    
    return {
        "threat_detected": threat_detected,
        "confidence": round(confidence, 2),
        "last_scan": datetime.now(timezone.utc).isoformat(),
        "status": "THREAT" if threat_detected else "SAFE"
    }

# Include router
app.include_router(api_router)

# Add middleware
app.add_middleware(
    SessionMiddleware,
    secret_key=SECRET_KEY,
    max_age=86400  # 24 hours
)

cors_origins = os.environ.get('CORS_ORIGINS', '*')
if cors_origins == '*':
    # For development, allow common localhost ports
    cors_origins = ['http://localhost:3000', 'http://localhost:8001', 'https://campus-shield.preview.emergentagent.com']
else:
    cors_origins = cors_origins.split(',')

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize admin on startup
@app.on_event("startup")
async def startup_event():
    # Create admin if not exists
    admin_exists = await db.admins.find_one({"email": "admin@campussheild.com"}, {"_id": 0})
    if not admin_exists:
        admin_doc = {
            "id": str(uuid.uuid4()),
            "email": "admin@campussheild.com",
            "password": bcrypt.hash("admin123"),
            "secret_key": "secret_key_123",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.admins.insert_one(admin_doc)
        logger.info("Admin account created")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
