import { SparkleIcon } from "../../../components/Icons/AppIcons";

function ChatMessage({ message, type }) {
  const isUser = type === "user";

  return (
    <div className={`chat-message ${isUser ? "user" : "ai"}`}>
      <div className={`chat-message-avatar ${isUser ? "user" : "ai"}`}>
        {isUser ? "U" : <SparkleIcon size={16} />}
      </div>

      <div className="chat-message-content">
        <span className="chat-message-name">
          {isUser ? "You" : "Gemini AI Architect"}
        </span>

        <div className="chat-message-text">{message}</div>
      </div>
    </div>
  );
}

export default ChatMessage;
