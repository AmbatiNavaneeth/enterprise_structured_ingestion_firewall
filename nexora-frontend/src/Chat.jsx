
import { useEffect, useState } from "react";
import "./Chat.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function Chat() {
  const [conversations, setConversations] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [tokenData, setTokenData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadConversations() {
    try {
      const response = await fetch(`${API_URL}/conversations`);
      if (!response.ok) throw new Error("Could not load conversations");
      const data = await response.json();
      setConversations(data);
    } catch (err) {
      setError("Unable to connect to the backend.");
    }
  }

  useEffect(() => {
    loadConversations();
  }, []);

  async function openConversation(id) {
    setConversationId(id);
    setAnalysis(null);
    setTokenData(null);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/conversations/${id}/messages`
      );
      if (!response.ok) throw new Error("Could not load messages");

      const data = await response.json();
      setMessages(data);

      // Insights are refreshed when a new message is sent.
      setAnalysis(null);
      setTokenData(null);
    } catch (err) {
      setError("Could not load this conversation.");
    }
  }

  function newConversation() {
    setConversationId(null);
    setMessages([]);
    setAnalysis(null);
    setTokenData(null);
    setError("");
  }

  async function sendMessage(event) {
    event.preventDefault();

    const text = message.trim();
    if (!text || loading) return;

    setMessage("");
    setError("");
    setLoading(true);

    setMessages((previous) => [
      ...previous,
      { role: "user", content: text }
    ]);

    try {
      const response = await fetch(`${API_URL}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          conversation_id: conversationId
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Something went wrong.");
      }

      setConversationId(data.conversation_id);
      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: data.answer }
      ]);

      setAnalysis(data.analysis);
      setTokenData(data.token_metadata);
      await loadConversations();
    } catch (err) {
      setError(err.message || "Unable to get a response.");
    } finally {
      setLoading(false);
    }
  }

  const latestMessage = messages[messages.length - 1];

  return (
    <div className="nexora-app">
      <aside className="chat-sidebar">
        <div className="brand">
          <div className="brand-mark">N</div>
          <div>
            <h2>Nexora<span> AI</span></h2>
            <p>Intelligent Support</p>
          </div>
        </div>

        <button className="new-chat-button" onClick={newConversation}>
          <span>＋</span> New conversation
        </button>

        <div className="sidebar-section">
          <p className="sidebar-heading">YOUR CONVERSATIONS</p>

          <div className="conversation-list">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                className={`conversation-item ${
                  conversationId === conversation.id ? "active" : ""
                }`}
                onClick={() => openConversation(conversation.id)}
                title={conversation.title}
              >
                <span className="conversation-icon">◷</span>
                <span className="conversation-title">
                  {conversation.title || "New conversation"}
                </span>
              </button>
            ))}

            {conversations.length === 0 && (
              <p className="empty-history">
                Your conversations will appear here.
              </p>
            )}
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">N</div>
          <div>
            <strong>My Workspace</strong>
            <span>Customer Support</span>
          </div>
          <span className="profile-menu">•••</span>
        </div>
      </aside>

      <main className="chat-main">
        <header className="chat-header">
          <div>
            <p className="eyebrow">CUSTOMER SUPPORT</p>
            <h1>How can we help today?</h1>
          </div>
          <div className="connection-status">
            <span className="status-dot"></span>
            AI assistant
          </div>
        </header>

        <section className="messages-area">
          {messages.length === 0 ? (
            <div className="welcome-state">
              <div className="welcome-icon">✦</div>
              <h2>Welcome to Nexora AI</h2>
              <p>
                Tell us what you need help with. I'll understand your
                request and guide you through it.
              </p>

              <div className="suggestion-list">
                <button onClick={() => setMessage("I need help with a transaction.")}>
                  <span>↗</span>
                  I have a transaction issue
                </button>
                <button onClick={() => setMessage("I'm having trouble accessing my account.")}>
                  <span>♧</span>
                  I can't access my account
                </button>
                <button onClick={() => setMessage("I want to report a suspicious transaction.")}>
                  <span>◇</span>
                  I want to report fraud
                </button>
              </div>
            </div>
          ) : (
            <div className="message-list">
              {messages.map((item, index) => (
                <div
                  key={item.id || index}
                  className={`message-row ${item.role === "user" ? "user-row" : ""}`}
                >
                  {item.role !== "user" && (
                    <div className="message-avatar assistant-avatar">N</div>
                  )}
                  <div className={`message-bubble ${item.role}`}>
                    <span className="message-author">
                      {item.role === "user" ? "You" : "Nexora AI"}
                    </span>
                    <p>{item.content}</p>
                  </div>
                  {item.role === "user" && (
                    <div className="message-avatar user-avatar">Y</div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="message-row">
                  <div className="message-avatar assistant-avatar">N</div>
                  <div className="typing-indicator">
                    <span></span><span></span><span></span>
                    <small>Nexora is thinking</small>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {error && <div className="error-message">{error}</div>}

        <div className="composer-area">
          <form className="message-composer" onSubmit={sendMessage}>
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Message Nexora AI..."
              disabled={loading}
            />
            <button
              type="submit"
              disabled={!message.trim() || loading}
              aria-label="Send message"
            >
              ↑
            </button>
          </form>
          <p className="composer-note">
            Nexora AI can make mistakes. Please verify important information.
          </p>
        </div>
      </main>

      <aside className="insights-panel">
        <div className="insights-header">
          <div>
            <p className="eyebrow">LIVE ANALYSIS</p>
            <h2>AI Insights</h2>
          </div>
          <span className="insights-sparkle">✦</span>
        </div>

        <div className="insight-card">
          <div className="insight-card-heading">
            <span className="insight-icon purple">◎</span>
            <span>Intent detection</span>
          </div>
          <strong className="insight-value">
            {analysis?.intent?.replaceAll("_", " ") || "Waiting for message"}
          </strong>
          <p>Detected customer intent</p>
        </div>

        <div className="insight-card">
          <div className="insight-card-heading">
            <span className="insight-icon orange">⚑</span>
            <span>Risk level</span>
          </div>
          <strong className="insight-value">
            {analysis?.risk || "Not analysed"}
          </strong>
          <p>Based on message classification</p>
        </div>

        <div className="insight-card">
          <div className="insight-card-heading">
            <span className="insight-icon blue">◷</span>
            <span>Priority</span>
          </div>
          <strong className="insight-value">
            {analysis?.priority || "Not assigned"}
          </strong>
          <p>Recommended handling priority</p>
        </div>

        <div className="insight-card token-card">
          <div className="insight-card-heading">
            <span className="insight-icon green">⌁</span>
            <span>Token usage</span>
          </div>
          <div className="token-number">
            {tokenData?.total_tokens ?? "—"}
          </div>
          <p>Total estimated tokens for latest request</p>
          <div className="token-breakdown">
            <div>
              <span>Input</span>
              <strong>{tokenData?.input_tokens ?? "—"}</strong>
            </div>
            <div>
              <span>Output</span>
              <strong>{tokenData?.output_tokens ?? "—"}</strong>
            </div>
          </div>
        </div>

        <div className="validation-card">
          <div className="validation-icon">✓</div>
          <div>
            <strong>Structured validation</strong>
            <p>{analysis ? "Response passed schema validation" : "Waiting for analysis"}</p>
          </div>
        </div>

        <div className="insights-footer">
          <span className="footer-pulse"></span>
          Powered by Nexora Intelligence
        </div>
      </aside>
    </div>
  );
}
