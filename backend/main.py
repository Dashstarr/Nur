from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
import uuid
import os
import shutil

import cloudinary
import cloudinary.uploader
import cloudinary.api
from dotenv import load_dotenv

import models
import schemas
from database import engine, get_db

load_dotenv()

cloudinary.config(
  cloud_name = os.getenv('CLOUDINARY_CLOUD_NAME'),
  api_key = os.getenv('CLOUDINARY_API_KEY'),
  api_secret = os.getenv('CLOUDINARY_API_SECRET'),
  secure = True
)

# Create uploads directory (kept as fallback for the static mount)
os.makedirs("uploads", exist_ok=True)

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Nur MVP API")

# Mount uploads directory to serve files via URL
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "*"  # Fallback for dynamic Vercel / Netlify domains in MVP. Note: In production, explicitly list allowed frontend domains.
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to Nur API"}

@app.post("/users/", response_model=schemas.User)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = models.User(name=user.name, email=user.email)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.get("/users/{user_id}/rooms", response_model=list[schemas.Room])
def get_user_rooms(user_id: int, db: Session = Depends(get_db)):
    memberships = db.query(models.RoomMember).filter(models.RoomMember.user_id == user_id).all()
    room_ids = [m.room_id for m in memberships]
    rooms = db.query(models.Room).filter(models.Room.id.in_(room_ids)).all()
    return rooms

@app.post("/rooms/", response_model=schemas.Room)
def create_room(room: schemas.RoomCreate, db: Session = Depends(get_db)):
    join_code = str(uuid.uuid4())[:8] # Simple 8-char join code
    db_room = models.Room(
        name=room.name,
        created_by=room.created_by,
        join_code=join_code,
        meeting_link=f"https://meet.jit.si/Nur_{join_code}"
    )
    db.add(db_room)
    db.commit()
    db.refresh(db_room)
    
    # Auto-join creator to room
    db_member = models.RoomMember(user_id=room.created_by, room_id=db_room.id)
    db.add(db_member)
    db.commit()
    
    return db_room

@app.post("/rooms/join/", response_model=schemas.Room)
def join_room(join: schemas.RoomJoin, db: Session = Depends(get_db)):
    db_room = db.query(models.Room).filter(models.Room.join_code == join.join_code).first()
    if not db_room:
        raise HTTPException(status_code=404, detail="Room not found")
        
    existing_member = db.query(models.RoomMember).filter(
        models.RoomMember.user_id == join.user_id,
        models.RoomMember.room_id == db_room.id
    ).first()
    
    if not existing_member:
        db_member = models.RoomMember(user_id=join.user_id, room_id=db_room.id)
        db.add(db_member)
        db.commit()
        
    return db_room

@app.get("/rooms/{room_id}/members", response_model=list[schemas.User])
def get_room_members(room_id: int, db: Session = Depends(get_db)):
    members = db.query(models.RoomMember).filter(models.RoomMember.room_id == room_id).all()
    user_ids = [m.user_id for m in members]
    users = db.query(models.User).filter(models.User.id.in_(user_ids)).all()
    return users

@app.post("/rooms/{room_id}/posts", response_model=schemas.Post)
def create_post(room_id: int, post: schemas.PostCreate, db: Session = Depends(get_db)):
    db_post = models.Post(
        room_id=room_id,
        user_id=post.user_id,
        content=post.content
    )
    db.add(db_post)
    db.commit()
    db.refresh(db_post)
    return db_post

@app.get("/rooms/{room_id}/posts", response_model=list[schemas.Post])
def get_posts(room_id: int, db: Session = Depends(get_db)):
    return db.query(models.Post).filter(models.Post.room_id == room_id).order_by(models.Post.timestamp.desc()).all()

@app.post("/posts/{post_id}/comments", response_model=schemas.Comment)
def create_comment(post_id: int, comment: schemas.CommentCreate, db: Session = Depends(get_db)):
    db_comment = models.Comment(
        post_id=post_id,
        user_id=comment.user_id,
        content=comment.content
    )
    db.add(db_comment)
    db.commit()
    db.refresh(db_comment)
    return db_comment

@app.post("/posts/{post_id}/upvote", response_model=schemas.Post)
def upvote_post(post_id: int, db: Session = Depends(get_db)):
    db_post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if not db_post:
        raise HTTPException(status_code=404, detail="Post not found")
    db_post.upvotes += 1
    db.commit()
    db.refresh(db_post)
    return db_post

@app.post("/rooms/{room_id}/resources", response_model=schemas.Resource)
def upload_resource(room_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    db_room = db.query(models.Room).filter(models.Room.id == room_id).first()
    if not db_room:
        raise HTTPException(status_code=404, detail="Room not found")
        
    try:
        # Uploading directly to Cloudinary
        result = cloudinary.uploader.upload(file.file, resource_type="auto", folder=f"nur_resources/room_{room_id}")
        file_url = result.get("secure_url")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Cloudinary upload failed: {str(e)}")
        
    db_resource = models.Resource(
        room_id=room_id,
        filename=file.filename,
        file_url=file_url
    )
    db.add(db_resource)
    db.commit()
    db.refresh(db_resource)
    return db_resource

@app.get("/rooms/{room_id}/resources", response_model=list[schemas.Resource])
def get_resources(room_id: int, db: Session = Depends(get_db)):
    return db.query(models.Resource).filter(models.Resource.room_id == room_id).all()
