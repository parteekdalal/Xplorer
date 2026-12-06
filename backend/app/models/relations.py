from sqlalchemy import String, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from app.models import Base

class Relation(Base):
    """
    this table store the relations (friends) of users.
    """
    __tablename__ = "relations"
    
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    relative_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), primary_key=True)
    status: Mapped[int] = mapped_column(Integer, default=0)
    
# status:
# 0 - friends request not accepted by relative yet
# 1 - friend
# 2 - close friends
# 3 - blocked

