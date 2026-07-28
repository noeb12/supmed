import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';

function Messages({ currentUserId, receiverId, receiverName }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    fetchMessages();
  }, [receiverId]);

  const fetchMessages = async () => {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(`and(sender_id.eq.${currentUserId},receiver_id.eq.${receiverId}),and(sender_id.eq.${receiverId},receiver_id.eq.${currentUserId})`)
      .order('created_at', { ascending: true });
    setMessages(data || []);
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    await supabase.from('messages').insert([{
      sender_id: currentUserId,
      receiver_id: receiverId,
      content: newMessage,
    }]);
    setNewMessage('');
    fetchMessages();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <h3 style={{ margin: "0 0 10px 0" }}>💬 {receiverName}</h3>

      <div style={{ flex: 1, overflowY: "auto", marginBottom: "10px" }}>
        {messages.length === 0 && (
          <p style={{ color: "gray", fontSize: "13px" }}>Aucun message pour l'instant</p>
        )}
        {messages.map(msg => (
          <div key={msg.id} style={{
            display: "flex",
            justifyContent: msg.sender_id === currentUserId ? "flex-end" : "flex-start",
            marginBottom: "8px"
          }}>
            <div style={{
              background: msg.sender_id === currentUserId ? "#22c55e" : "#e5e7eb",
              color: msg.sender_id === currentUserId ? "white" : "black",
              padding: "8px 12px",
              borderRadius: "12px",
              maxWidth: "70%",
              fontSize: "14px"
            }}>
              {msg.content}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: "8px" }}>
        <input
          value={newMessage}
          onChange={e => setNewMessage(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder="Écrire un message..."
          style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "1px solid #ddd" }}
        />
        <button
          onClick={sendMessage}
          style={{ padding: "8px 16px", background: "#22c55e", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
        >
          Envoyer
        </button>
      </div>
    </div>
  );
}

export default Messages;