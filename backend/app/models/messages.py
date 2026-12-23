from sqlalchemy import String, Integer, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from datetime import datetime, timezone


from app.models import Base

class Message(Base):
    """
    this table holds the conversation details of users such as converssation_type, participants, last_message, title, description (if group conversation)
    """
    __tablename__ = "messages"
    
    id: Mapped[int] =           mapped_column(Integer, primary_key=True, autoincrement=True)
    conversation_id: Mapped[int] =           mapped_column(Integer, ForeignKey("conversations.id"))
    sender_id: Mapped[int] =           mapped_column(Integer, ForeignKey("users.id"))
    
    sent_at: Mapped[datetime] =     mapped_column(
        DateTime(timezone=True),
        default= lambda:datetime.now(timezone.utc)
        )

    text: Mapped[str] = mapped_column(String(2048), nullable=False)
    reply_to = mapped_column(Integer)
    # attachment_id: Mapped[int] = mapped_column(Integer, ForeignKey("media.id"))