from sqlalchemy import String, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models import Base
from app.models.conversation_members import ConversationMember

class Conversation(Base):
    """
    this table holds the conversation details of users such as converssation_type, participants, last_message, title, description (if group conversation)
    """
    __tablename__ = "conversations"
    
    id: Mapped[int] =           mapped_column(Integer, primary_key=True, autoincrement=True)
    type: Mapped[str] =     mapped_column(String(16), nullable=False)      # IMP
    
    members: Mapped[list["ConversationMember"]] = relationship(
    "ConversationMember",
    back_populates="conversation",
    cascade="all, delete-orphan",
)
    last_msg_id: Mapped[int] =           mapped_column(Integer, ForeignKey("messages.id"))
    