import React, { useState, useEffect, useRef, useContext, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { CartContext } from "../pages/_CartContext";
import { api } from "../services/api";
import { localConciergeQuery } from "../utils/aiEngine";

const QUICK_PROMPTS = [
  "Find products under $100",
  "Find the highest-rated headphones",
  "Compare wireless headphones",
  "Recommend a gift under $50",
];

const INITIAL_MESSAGE = {
  id: 1,
  type: "bot",
  text: "Hi! I'm ShopBot, your Shopora AI helper. Tell me what you want to buy or your budget, and I'll find the best products for you!",
  timestamp: new Date(),
};

const ChatWindow = () => {
  const navigate = useNavigate();
  const {
    allProducts,
    addToCart,
    toggleCompare,
    backendStatus,
    isChatOpen,
    setIsChatOpen,
    pendingChatPrompt,
    setPendingChatPrompt,
  } = useContext(CartContext);

  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState("auto");

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendMessage = useCallback(
    async (textOverride) => {
      const query = (textOverride ?? inputText).trim();
      if (!query || isLoading) return;

      const userMsg = {
        id: Date.now(),
        type: "user",
        text: query,
        timestamp: new Date(),
      };

      const history = messages.slice(-6).map((m) => ({
        role: m.type === "user" ? "user" : "assistant",
        content: m.text,
      }));

      setMessages((prev) => [...prev, userMsg]);
      if (textOverride === undefined) setInputText("");
      setIsLoading(true);

      try {
        const data = await api.chat({ message: query, history });
        setMode(
          data.mode === "faiss_groq_rag" || data.mode === "groq_rag"
            ? "rag_llm"
            : "rag_api"
        );

        const enrichedProducts = (data.products || []).map((p) => {
          const local = allProducts.find((item) => item.id === p.id);
          return local ? { ...local, ...p, image: p.image || local.image } : p;
        });

        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            type: "bot",
            text: data.response,
            products: enrichedProducts,
            comparison: data.comparison || null,
            timestamp: new Date(),
          },
        ]);
      } catch {
        setMode("local");
        const fallback = localConciergeQuery(query, allProducts);
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            type: "bot",
            text: fallback.response,
            products: fallback.products,
            comparison: fallback.comparison || null,
            timestamp: new Date(),
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [inputText, isLoading, messages, allProducts]
  );

  // Triggered when user clicks an AI prompt from Homepage AI Concierge section
  useEffect(() => {
    if (isChatOpen && pendingChatPrompt) {
      const promptToRun = pendingChatPrompt;
      setPendingChatPrompt("");
      sendMessage(promptToRun);
    }
  }, [isChatOpen, pendingChatPrompt, setPendingChatPrompt, sendMessage]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendMessage();
    }
  };

  const modeLabel =
    mode === "rag_llm"
      ? "FAISS + Groq RAG"
      : mode === "rag_api"
      ? "FastAPI Grounded RAG"
      : mode === "local"
      ? "Smart Local AI Fallback"
      : backendStatus.online
      ? "FastAPI Connected"
      : "AI Shopping Concierge";

  return (
    <div className="chat-wrapper">
      <AnimatePresence>
        {isChatOpen && (
          <Motion.div
            className="chat-panel"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <div className="chat-header">
              <div className="chat-header-left">
                <div className="assistant-avatar">🤖</div>
                <div>
                  <h3>ShopBot AI</h3>
                  <p>
                    <span className="online-dot"></span>
                    {modeLabel}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="chat-clear-btn"
                onClick={() => setMessages([INITIAL_MESSAGE])}
                title="Reset conversation"
              >
                Reset
              </button>
            </div>

            <div className="chat-messages">
              {messages.map((message) => (
                <Motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={
                    message.type === "user"
                      ? "message user-message"
                      : "message bot-message"
                  }
                >
                  <div className="bubble" style={{ whiteSpace: "pre-line" }}>
                    {message.text}
                  </div>

                  {message.comparison?.items?.length >= 2 && (
                    <div className="chat-compare-box">
                      <span className="chat-compare-title">
                        ⚖ Grounded Catalog Comparison
                      </span>
                      {message.comparison.items.map((item) => (
                        <div className="chat-compare-item" key={item.id}>
                          <div className="chat-compare-item-head">
                            <strong>{item.name}</strong>
                            <span>
                              ${Number(item.price).toFixed(2)} • ★{" "}
                              {Number(item.rating).toFixed(1)}
                            </span>
                          </div>
                          <small className="chat-compare-best">
                            Best for: {item.bestFor}
                          </small>
                          <small className="chat-compare-pro">
                            ✓ {item.pros.slice(0, 2).join(" • ")}
                          </small>
                        </div>
                      ))}
                    </div>
                  )}

                  {message.products && message.products.length > 0 && (
                    <div className="recommendations">
                      {message.products.map((product) => (
                        <div
                          key={product.id}
                          className="recommend-card"
                          onClick={() => {
                            navigate(`/product/${product.id}`);
                            setIsChatOpen(false);
                          }}
                        >
                          {product.image && (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="recommend-thumb"
                            />
                          )}
                          <div className="recommend-info">
                            <h4>{product.name}</h4>
                            <div className="recommend-meta">
                              <span className="recommend-price">
                                ${Number(product.price).toFixed(2)}
                              </span>
                              <span>
                                ★ {Number(product.rating).toFixed(1)}
                              </span>
                            </div>
                            {product.features?.[0] && (
                              <small className="recommend-why">
                                ✓ {product.features[0]}
                              </small>
                            )}
                          </div>
                          <div className="recommend-btns">
                            <button
                              type="button"
                              className="recommend-cmp-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCompare(product);
                              }}
                              title="Add to side-by-side compare"
                            >
                              ⚖
                            </button>
                            <button
                              type="button"
                              className="recommend-add-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                addToCart(product, 1);
                              }}
                              title="Add to cart"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Motion.div>
              ))}

              {isLoading && (
                <div className="typing" aria-label="ShopBot is typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="chat-suggestions">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="chat-chip"
                  onClick={() => sendMessage(prompt)}
                  disabled={isLoading}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className="chat-input">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask for picks, budgets, or compare..."
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => sendMessage()}
                disabled={isLoading || !inputText.trim()}
                aria-label="Send message"
              >
                ➜
              </button>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>

      <Motion.button
        type="button"
        className="chat-toggle"
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsChatOpen(!isChatOpen)}
        aria-label={isChatOpen ? "Close AI assistant" : "Open AI assistant"}
      >
        {isChatOpen ? "×" : "✦"}
      </Motion.button>
    </div>
  );
};

export default ChatWindow;
