from sqlalchemy import String, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models import Base

class Profile(Base):
    """
    this table store the profile data of a user that can be shared publicly.
    """
    __tablename__ = "profiles"
    
    user_id: Mapped[int] =        mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    user = relationship("User", back_populates="profile")

    
    display_name: Mapped[str] =   mapped_column(String(50), default="")
    bio: Mapped[str] =            mapped_column(String(255), default="no bio")

    birth_year: Mapped[int] = mapped_column(Integer)
    gender: Mapped[str] = mapped_column(String)
    
    # interests: Mapped[str] = mapped_column(String(100), default="_")
    # languages: Mapped[str] = mapped_column(String(100), default="_")