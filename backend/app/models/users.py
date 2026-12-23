from sqlalchemy import String, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime

from app.models import Base

class User(Base):
    """
    the primary user table that holds the basic info of a user.
    """
    __tablename__ = "users"
    
    id: Mapped[int] =           mapped_column(Integer, primary_key=True, autoincrement=True)
    username: Mapped[str] =     mapped_column(String(50), unique=True, nullable=False)      # IMP
    email: Mapped[str] =        mapped_column(String(100))
    password: Mapped[str] =     mapped_column(String(128), nullable=False)                      # IMP

    created_at: Mapped[str] =   mapped_column(String, default=str(datetime.now()))
    
    profile = relationship("Profile", back_populates="user", uselist=False, cascade="all, delete-orphan")

