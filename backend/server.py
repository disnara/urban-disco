from fastapi import FastAPI, APIRouter, HTTPException, Depends, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, EmailStr
import os
import uuid
import logging
import hashlib
import json
from pathlib import Path
from enum import Enum

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(
    title="SignFi API",
    description="Enhanced Digital Terms of Service signing platform with Web3, payments, and NFT features",
    version="2.0.0"
)

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Enums
class VerificationMethod(str, Enum):
    DISCORD = "discord"
    TWITTER = "twitter"
    WALLET = "wallet"

class PaymentStatus(str, Enum):
    NONE = "none"
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"

class NotificationType(str, Enum):
    SIGNATURE_CREATED = "signature_created"
    PAYMENT_RECEIVED = "payment_received"
    NFT_MINTED = "nft_minted"

# Models
class TOSDocumentCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=500)
    content: str = Field(..., min_length=10)
    is_public: bool = Field(True)
    allow_comments: bool = Field(False)
    verification_options: List[VerificationMethod] = Field(default=[VerificationMethod.WALLET])
    require_payment: bool = Field(False)
    payment_amount: Optional[float] = Field(None)
    payment_currency: Optional[str] = Field("ETH")
    enable_nft_certificate: bool = Field(False)
    token_gate_contract: Optional[str] = Field(None)
    token_gate_amount: Optional[int] = Field(None)

class TOSDocumentUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=500)
    content: Optional[str] = Field(None, min_length=10)
    is_public: Optional[bool] = None
    allow_comments: Optional[bool] = None
    verification_options: Optional[List[VerificationMethod]] = None
    require_payment: Optional[bool] = None
    payment_amount: Optional[float] = None
    payment_currency: Optional[str] = None
    enable_nft_certificate: Optional[bool] = None
    token_gate_contract: Optional[str] = None
    token_gate_amount: Optional[int] = None

class TOSDocument(BaseModel):
    id: str
    title: str
    description: Optional[str]
    content: str
    creator_id: str
    creator_email: Optional[str]
    is_public: bool
    allow_comments: bool
    verification_options: List[VerificationMethod]
    require_payment: bool
    payment_amount: Optional[float]
    payment_currency: Optional[str]
    enable_nft_certificate: bool
    token_gate_contract: Optional[str]
    token_gate_amount: Optional[int]
    created_at: datetime
    updated_at: datetime
    signatures_count: int = 0
    total_revenue: float = 0.0
    status: str = "published"

class IdentityConnection(BaseModel):
    platform: VerificationMethod
    username: Optional[str] = None
    address: Optional[str] = None  # for wallet
    user_id: Optional[str] = None  # for social platforms
    verified: bool = False
    connected_at: datetime

class PaymentInfo(BaseModel):
    amount: float
    currency: str
    transaction_hash: Optional[str] = None
    status: PaymentStatus
    paid_at: Optional[datetime] = None

class NFTCertificate(BaseModel):
    contract_address: Optional[str] = None
    token_id: Optional[str] = None
    transaction_hash: Optional[str] = None
    metadata_uri: Optional[str] = None
    minted_at: Optional[datetime] = None

class SignatureCreate(BaseModel):
    tos_id: str
    signer_email: Optional[EmailStr] = None
    identity_connections: List[IdentityConnection]
    verification_hash: str
    message_signed: str
    payment_info: Optional[PaymentInfo] = None

class Signature(BaseModel):
    id: str
    tos_id: str
    signer_id: str
    signer_email: Optional[str]
    identity_connections: List[IdentityConnection]
    signed_at: datetime
    verification_hash: str
    message_signed: str
    payment_info: Optional[PaymentInfo]
    nft_certificate: Optional[NFTCertificate]
    ip_address: Optional[str] = None

class UserSettings(BaseModel):
    user_id: str
    notifications_enabled: bool = True
    email_notifications: bool = True
    discord_notifications: bool = False
    notification_types: List[NotificationType] = Field(default_factory=lambda: [NotificationType.SIGNATURE_CREATED])

class AuthUser(BaseModel):
    id: str
    email: Optional[str]
    wallet_address: Optional[str]
    discord_id: Optional[str]
    twitter_id: Optional[str]
    google_id: Optional[str]
    username: Optional[str]
    created_at: datetime
    last_login: datetime

# Helper functions
def prepare_for_mongo(data):
    """Convert Python objects to MongoDB-compatible format"""
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, datetime):
                data[key] = value.isoformat()
            elif isinstance(value, list):
                data[key] = [prepare_for_mongo(item) if isinstance(item, dict) else item for item in value]
        return data
    return data

def parse_from_mongo(item):
    """Convert MongoDB document to Python objects"""
    if item and '_id' in item:
        item.pop('_id')  # Remove MongoDB _id field
    
    # Parse datetime fields
    datetime_fields = ['created_at', 'updated_at', 'signed_at', 'connected_at', 'paid_at', 'minted_at', 'last_login']
    for field in datetime_fields:
        if item and field in item and isinstance(item[field], str):
            item[field] = datetime.fromisoformat(item[field])
    
    # Parse identity connections
    if item and 'identity_connections' in item:
        for conn in item['identity_connections']:
            if 'connected_at' in conn and isinstance(conn['connected_at'], str):
                conn['connected_at'] = datetime.fromisoformat(conn['connected_at'])
    
    # Parse payment info
    if item and 'payment_info' in item and item['payment_info']:
        if 'paid_at' in item['payment_info'] and isinstance(item['payment_info']['paid_at'], str):
            item['payment_info']['paid_at'] = datetime.fromisoformat(item['payment_info']['paid_at'])
    
    # Parse NFT certificate
    if item and 'nft_certificate' in item and item['nft_certificate']:
        if 'minted_at' in item['nft_certificate'] and isinstance(item['nft_certificate']['minted_at'], str):
            item['nft_certificate']['minted_at'] = datetime.fromisoformat(item['nft_certificate']['minted_at'])
    
    return item

async def send_notification(user_id: str, notification_type: NotificationType, data: Dict[str, Any]):
    """Send notification to user based on their settings"""
    try:
        settings = await db.user_settings.find_one({"user_id": user_id})
        if not settings or not settings.get('notifications_enabled', True):
            return
        
        if notification_type not in settings.get('notification_types', []):
            return
        
        # Create notification record
        notification = {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "type": notification_type,
            "data": data,
            "created_at": datetime.now(timezone.utc),
            "read": False
        }
        
        await db.notifications.insert_one(prepare_for_mongo(notification))
        
        # Here you would implement actual notification delivery
        # (email, Discord webhook, push notification, etc.)
        logging.info(f"Notification sent to {user_id}: {notification_type}")
        
    except Exception as e:
        logging.error(f"Failed to send notification: {str(e)}")

def generate_verification_hash(signature_data: dict) -> str:
    """Generate a unique verification hash for a signature"""
    hash_data = f"{signature_data['tos_id']}{signature_data['signer_id']}{signature_data['signed_at']}"
    return hashlib.sha256(hash_data.encode()).hexdigest()

# Authentication endpoints
@api_router.post("/auth/connect", response_model=AuthUser)
async def connect_auth(
    wallet_address: Optional[str] = None,
    discord_id: Optional[str] = None,
    twitter_id: Optional[str] = None,
    google_id: Optional[str] = None,
    username: Optional[str] = None,
    email: Optional[str] = None
):
    """Connect user authentication method"""
    try:
        # Check if user already exists
        query = {}
        if wallet_address:
            query["wallet_address"] = wallet_address
        elif discord_id:
            query["discord_id"] = discord_id
        elif twitter_id:
            query["twitter_id"] = twitter_id
        elif google_id:
            query["google_id"] = google_id
        
        existing_user = await db.auth_users.find_one(query)
        
        if existing_user:
            # Update last login
            await db.auth_users.update_one(
                {"id": existing_user["id"]},
                {"$set": {"last_login": datetime.now(timezone.utc).isoformat()}}
            )
            parsed_user = parse_from_mongo(existing_user)
            return AuthUser(**parsed_user)
        
        # Create new user
        user_data = {
            "id": str(uuid.uuid4()),
            "email": email,
            "wallet_address": wallet_address,
            "discord_id": discord_id,
            "twitter_id": twitter_id,
            "google_id": google_id,
            "username": username,
            "created_at": datetime.now(timezone.utc),
            "last_login": datetime.now(timezone.utc)
        }
        
        await db.auth_users.insert_one(prepare_for_mongo(user_data.copy()))
        
        # Create default user settings
        settings_data = {
            "user_id": user_data["id"],
            "notifications_enabled": True,
            "email_notifications": True,
            "discord_notifications": False,
            "notification_types": [NotificationType.SIGNATURE_CREATED]
        }
        await db.user_settings.insert_one(settings_data)
        
        return AuthUser(**user_data)
        
    except Exception as e:
        logging.error(f"Error in auth connect: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to authenticate user")

# User settings endpoints
@api_router.get("/user/{user_id}/settings", response_model=UserSettings)
async def get_user_settings(user_id: str):
    """Get user notification settings"""
    try:
        settings = await db.user_settings.find_one({"user_id": user_id})
        if not settings:
            # Create default settings
            settings = {
                "user_id": user_id,
                "notifications_enabled": True,
                "email_notifications": True,
                "discord_notifications": False,
                "notification_types": [NotificationType.SIGNATURE_CREATED]
            }
            await db.user_settings.insert_one(settings)
        
        return UserSettings(**settings)
        
    except Exception as e:
        logging.error(f"Error fetching user settings: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch user settings")

@api_router.put("/user/{user_id}/settings", response_model=UserSettings)
async def update_user_settings(user_id: str, settings: UserSettings):
    """Update user notification settings"""
    try:
        settings_dict = settings.dict()
        settings_dict.pop('user_id', None)  # Don't update user_id
        
        await db.user_settings.update_one(
            {"user_id": user_id},
            {"$set": settings_dict},
            upsert=True
        )
        
        updated_settings = await db.user_settings.find_one({"user_id": user_id})
        return UserSettings(**updated_settings)
        
    except Exception as e:
        logging.error(f"Error updating user settings: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update user settings")

# Enhanced TOS Document endpoints
@api_router.post("/tos", response_model=TOSDocument)
async def create_tos_document(tos_data: TOSDocumentCreate, background_tasks: BackgroundTasks):
    """Create a new enhanced TOS document"""
    try:
        # Create document with enhanced features
        document = {
            "id": str(uuid.uuid4()),
            "title": tos_data.title,
            "description": tos_data.description,
            "content": tos_data.content,  # Only user content, no auto-generation
            "creator_id": "anonymous",  # In real app, get from auth
            "creator_email": "creator@example.com",  # In real app, get from auth
            "is_public": tos_data.is_public,
            "allow_comments": tos_data.allow_comments,
            "verification_options": tos_data.verification_options,
            "require_payment": tos_data.require_payment,
            "payment_amount": tos_data.payment_amount,
            "payment_currency": tos_data.payment_currency,
            "enable_nft_certificate": tos_data.enable_nft_certificate,
            "token_gate_contract": tos_data.token_gate_contract,
            "token_gate_amount": tos_data.token_gate_amount,
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc),
            "signatures_count": 0,
            "total_revenue": 0.0,
            "status": "published"
        }
        
        # Prepare for MongoDB
        mongo_doc = prepare_for_mongo(document.copy())
        
        # Insert into database
        await db.tos_documents.insert_one(mongo_doc)
        
        # Return the created document
        return TOSDocument(**document)
        
    except Exception as e:
        logging.error(f"Error creating TOS document: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create TOS document")

@api_router.get("/tos", response_model=List[TOSDocument])
async def get_tos_documents(
    skip: int = 0, 
    limit: int = 20, 
    public_only: bool = False,
    creator_id: Optional[str] = None
):
    """Get TOS documents with enhanced filtering"""
    try:
        # Build query
        query = {}
        if public_only:
            query["is_public"] = True
        if creator_id:
            query["creator_id"] = creator_id
        
        # Get documents
        cursor = db.tos_documents.find(query).skip(skip).limit(limit).sort("created_at", -1)
        documents = await cursor.to_list(length=limit)
        
        # Parse and return
        parsed_docs = []
        for doc in documents:
            # Update signature count and revenue
            signatures = await db.signatures.find({"tos_id": doc["id"]}).to_list(length=None)
            doc["signatures_count"] = len(signatures)
            
            total_revenue = sum(
                sig.get("payment_info", {}).get("amount", 0) 
                for sig in signatures 
                if sig.get("payment_info", {}).get("status") == PaymentStatus.COMPLETED
            )
            doc["total_revenue"] = total_revenue
            
            parsed_doc = parse_from_mongo(doc)
            parsed_docs.append(TOSDocument(**parsed_doc))
        
        return parsed_docs
        
    except Exception as e:
        logging.error(f"Error fetching TOS documents: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch TOS documents")

@api_router.get("/tos/{tos_id}", response_model=TOSDocument)
async def get_tos_document(tos_id: str):
    """Get a specific TOS document with enhanced data"""
    try:
        document = await db.tos_documents.find_one({"id": tos_id})
        if not document:
            raise HTTPException(status_code=404, detail="TOS document not found")
        
        # Get signature count and revenue
        signatures = await db.signatures.find({"tos_id": tos_id}).to_list(length=None)
        document["signatures_count"] = len(signatures)
        
        total_revenue = sum(
            sig.get("payment_info", {}).get("amount", 0) 
            for sig in signatures 
            if sig.get("payment_info", {}).get("status") == PaymentStatus.COMPLETED
        )
        document["total_revenue"] = total_revenue
        
        parsed_doc = parse_from_mongo(document)
        return TOSDocument(**parsed_doc)
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error fetching TOS document: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch TOS document")

# Enhanced Signature endpoints
@api_router.post("/signatures", response_model=Signature)
async def create_signature(signature_data: SignatureCreate, background_tasks: BackgroundTasks):
    """Create a new signature with enhanced features"""
    try:
        # Check if TOS document exists
        tos_doc = await db.tos_documents.find_one({"id": signature_data.tos_id})
        if not tos_doc:
            raise HTTPException(status_code=404, detail="TOS document not found")
        
        # Validate payment if required
        if tos_doc.get("require_payment", False) and not signature_data.payment_info:
            raise HTTPException(status_code=400, detail="Payment required for this document")
        
        # Create signature record
        signer_id = str(uuid.uuid4())
        signature = {
            "id": str(uuid.uuid4()),
            "tos_id": signature_data.tos_id,
            "signer_id": signer_id,
            "signer_email": signature_data.signer_email,
            "identity_connections": [conn.dict() for conn in signature_data.identity_connections],
            "signed_at": datetime.now(timezone.utc),
            "verification_hash": generate_verification_hash({
                "tos_id": signature_data.tos_id,
                "signer_id": signer_id,
                "signed_at": datetime.now(timezone.utc).isoformat()
            }),
            "message_signed": signature_data.message_signed,
            "payment_info": signature_data.payment_info.dict() if signature_data.payment_info else None,
            "nft_certificate": None,  # Will be populated if NFT is minted
            "ip_address": None  # Would be populated from request in real app
        }
        
        # Prepare for MongoDB
        mongo_sig = prepare_for_mongo(signature.copy())
        
        # Insert signature
        await db.signatures.insert_one(mongo_sig)
        
        # Update signature count in TOS document
        await db.tos_documents.update_one(
            {"id": signature_data.tos_id},
            {"$inc": {"signatures_count": 1}}
        )
        
        # Update revenue if payment was made
        if signature_data.payment_info and signature_data.payment_info.status == PaymentStatus.COMPLETED:
            await db.tos_documents.update_one(
                {"id": signature_data.tos_id},
                {"$inc": {"total_revenue": signature_data.payment_info.amount}}
            )
        
        # Send notification to TOS creator
        if tos_doc.get("creator_id"):
            background_tasks.add_task(
                send_notification,
                tos_doc["creator_id"],
                NotificationType.SIGNATURE_CREATED,
                {
                    "tos_title": tos_doc["title"],
                    "signer_email": signature_data.signer_email,
                    "signature_id": signature["id"]
                }
            )
        
        # Mint NFT certificate if enabled
        if tos_doc.get("enable_nft_certificate", False):
            background_tasks.add_task(mint_nft_certificate, signature["id"])
        
        return Signature(**signature)
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error creating signature: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create signature")

async def mint_nft_certificate(signature_id: str):
    """Mint NFT certificate for signature"""
    try:
        # Mock NFT minting - in real app, this would call blockchain
        nft_certificate = {
            "contract_address": "0x" + "0" * 40,  # Mock contract address
            "token_id": str(uuid.uuid4()),
            "transaction_hash": "0x" + "0" * 64,  # Mock transaction hash
            "metadata_uri": f"https://signfi.app/nft/{signature_id}",
            "minted_at": datetime.now(timezone.utc)
        }
        
        # Update signature with NFT info
        await db.signatures.update_one(
            {"id": signature_id},
            {"$set": {"nft_certificate": prepare_for_mongo(nft_certificate)}}
        )
        
        logging.info(f"NFT certificate minted for signature {signature_id}")
        
    except Exception as e:
        logging.error(f"Failed to mint NFT certificate: {str(e)}")

# Payment verification endpoint
@api_router.post("/payments/verify")
async def verify_payment(transaction_hash: str, signature_id: str):
    """Verify blockchain payment for signature"""
    try:
        # Mock payment verification - in real app, this would check blockchain
        signature = await db.signatures.find_one({"id": signature_id})
        if not signature:
            raise HTTPException(status_code=404, detail="Signature not found")
        
        # Update payment status
        if signature.get("payment_info"):
            payment_info = signature["payment_info"]
            payment_info["status"] = PaymentStatus.COMPLETED
            payment_info["transaction_hash"] = transaction_hash
            payment_info["paid_at"] = datetime.now(timezone.utc).isoformat()
            
            await db.signatures.update_one(
                {"id": signature_id},
                {"$set": {"payment_info": payment_info}}
            )
        
        return {"status": "verified", "transaction_hash": transaction_hash}
        
    except Exception as e:
        logging.error(f"Error verifying payment: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to verify payment")

# Token gate verification
@api_router.post("/token-gate/verify")
async def verify_token_gate(wallet_address: str, tos_id: str):
    """Verify token gate requirements for TOS access"""
    try:
        tos_doc = await db.tos_documents.find_one({"id": tos_id})
        if not tos_doc:
            raise HTTPException(status_code=404, detail="TOS document not found")
        
        if not tos_doc.get("token_gate_contract"):
            return {"verified": True, "message": "No token gate required"}
        
        # Mock token balance check - in real app, this would check blockchain
        required_amount = tos_doc.get("token_gate_amount", 1)
        mock_balance = 5  # Mock user balance
        
        if mock_balance >= required_amount:
            return {
                "verified": True,
                "balance": mock_balance,
                "required": required_amount,
                "message": "Token gate requirements met"
            }
        else:
            return {
                "verified": False,
                "balance": mock_balance,
                "required": required_amount,
                "message": f"Insufficient token balance. Required: {required_amount}, Current: {mock_balance}"
            }
        
    except Exception as e:
        logging.error(f"Error verifying token gate: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to verify token gate")

# Notification endpoints
@api_router.get("/notifications/{user_id}")
async def get_user_notifications(user_id: str, skip: int = 0, limit: int = 20):
    """Get user notifications"""
    try:
        cursor = db.notifications.find({"user_id": user_id}).skip(skip).limit(limit).sort("created_at", -1)
        notifications = await cursor.to_list(length=limit)
        
        parsed_notifications = []
        for notif in notifications:
            parsed_notif = parse_from_mongo(notif)
            parsed_notifications.append(parsed_notif)
        
        return parsed_notifications
        
    except Exception as e:
        logging.error(f"Error fetching notifications: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch notifications")

@api_router.put("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str):
    """Mark notification as read"""
    try:
        await db.notifications.update_one(
            {"id": notification_id},
            {"$set": {"read": True}}
        )
        return {"status": "marked_as_read"}
        
    except Exception as e:
        logging.error(f"Error marking notification as read: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to mark notification as read")

# Existing endpoints with minimal changes
@api_router.get("/tos/{tos_id}/signatures", response_model=List[Signature])
async def get_tos_signatures(tos_id: str, skip: int = 0, limit: int = 50):
    """Get signatures for a specific TOS document"""
    try:
        # Check if TOS document exists
        tos_doc = await db.tos_documents.find_one({"id": tos_id})
        if not tos_doc:
            raise HTTPException(status_code=404, detail="TOS document not found")
        
        # Get signatures
        cursor = db.signatures.find({"tos_id": tos_id}).skip(skip).limit(limit).sort("signed_at", -1)
        signatures = await cursor.to_list(length=limit)
        
        # Parse and return
        parsed_sigs = []
        for sig in signatures:
            parsed_sig = parse_from_mongo(sig)
            parsed_sigs.append(Signature(**parsed_sig))
        
        return parsed_sigs
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error fetching signatures: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch signatures")

# Dashboard endpoints (updated for new auth system)
@api_router.get("/dashboard/my-tos", response_model=List[TOSDocument])
async def get_my_tos_documents(creator_id: str):
    """Get TOS documents created by a specific user"""
    try:
        cursor = db.tos_documents.find({"creator_id": creator_id}).sort("created_at", -1)
        documents = await cursor.to_list(length=None)
        
        # Parse and add signature counts and revenue
        parsed_docs = []
        for doc in documents:
            signatures = await db.signatures.find({"tos_id": doc["id"]}).to_list(length=None)
            doc["signatures_count"] = len(signatures)
            
            total_revenue = sum(
                sig.get("payment_info", {}).get("amount", 0) 
                for sig in signatures 
                if sig.get("payment_info", {}).get("status") == PaymentStatus.COMPLETED
            )
            doc["total_revenue"] = total_revenue
            
            parsed_doc = parse_from_mongo(doc)
            parsed_docs.append(TOSDocument(**parsed_doc))
        
        return parsed_docs
        
    except Exception as e:
        logging.error(f"Error fetching user TOS documents: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch user TOS documents")

# Enhanced statistics endpoint
@api_router.get("/stats")
async def get_platform_stats():
    """Get enhanced platform statistics"""
    try:
        total_documents = await db.tos_documents.count_documents({})
        total_signatures = await db.signatures.count_documents({})
        public_documents = await db.tos_documents.count_documents({"is_public": True})
        total_users = await db.auth_users.count_documents({})
        
        # Calculate total platform revenue
        signatures = await db.signatures.find({}).to_list(length=None)
        total_revenue = sum(
            sig.get("payment_info", {}).get("amount", 0) 
            for sig in signatures 
            if sig.get("payment_info", {}).get("status") == PaymentStatus.COMPLETED
        )
        
        # Get recent activity (last 30 days)
        from datetime import timedelta
        thirty_days_ago = datetime.now(timezone.utc) - timedelta(days=30)
        
        recent_documents = await db.tos_documents.count_documents({
            "created_at": {"$gte": thirty_days_ago.isoformat()}
        })
        
        recent_signatures = await db.signatures.count_documents({
            "signed_at": {"$gte": thirty_days_ago.isoformat()}
        })
        
        # Count NFT certificates minted
        nft_certificates = await db.signatures.count_documents({
            "nft_certificate": {"$ne": None}
        })
        
        return {
            "total_documents": total_documents,
            "total_signatures": total_signatures,
            "public_documents": public_documents,
            "total_users": total_users,
            "total_revenue": total_revenue,
            "nft_certificates": nft_certificates,
            "recent_documents": recent_documents,
            "recent_signatures": recent_signatures,
            "verification_rate": 99.9  # Mock verification rate
        }
        
    except Exception as e:
        logging.error(f"Error fetching platform stats: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch platform statistics")

# Health check endpoint
@api_router.get("/health")
async def health_check():
    """Health check endpoint"""
    try:
        # Test database connection
        await db.list_collection_names()
        return {
            "status": "healthy",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "version": "2.0.0"
        }
    except Exception as e:
        logging.error(f"Health check failed: {str(e)}")
        raise HTTPException(status_code=503, detail="Service unhealthy")

# Include the router in the main app
app.include_router(api_router)

# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "SignFi API - Enhanced Digital Terms of Service Platform",
        "version": "2.0.0",
        "features": [
            "Flexible identity verification",
            "Crypto payments and token gating",
            "NFT certificates",
            "Notification system",
            "Multi-platform authentication"
        ],
        "docs": "/docs"
    }

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

# Error handlers
@app.exception_handler(404)
async def not_found_handler(request, exc):
    return {
        "error": "Not Found",
        "message": "The requested resource was not found",
        "status_code": 404
    }

@app.exception_handler(500)
async def internal_server_error_handler(request, exc):
    return {
        "error": "Internal Server Error", 
        "message": "An internal server error occurred",
        "status_code": 500
    }