import { IoIosArrowBack } from "react-icons/io";
import { useState } from "react";

export default function ConversationsBar () {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div id="conversations-bar" className={isCollapsed ? "is-collapsed" : ""}>
      <Header
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed((collapsed) => !collapsed)}
      />
      {!isCollapsed ? <div id="conversations">
        
      </div>
      : <h2 id="collapsed-msg">Chats</h2>
      }
    </div>
  )
}

function Header({ isCollapsed, onToggle }) {
  return (
    <div id="conversations-bar-header">
      <h2 id="title">CHATS</h2>
      <button
        id="conversations-bar-toggle"
        aria-label="Toggle conversations bar"
        aria-expanded={!isCollapsed}
        onClick={onToggle}
      >
        <IoIosArrowBack />
      </button>
    </div>
  )
}

function Conversation({ title, lastMessageInfo}) {
    return (
      <div className="conversation">
          <h3 id="title">{title}</h3>
          <p id="last-message">{lastMessageInfo.text}</p>
          <p id="last-message-time">{lastMessageInfo.time}</p>
      </div>
    )
}
