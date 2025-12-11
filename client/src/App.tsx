import { useEffect, useState } from 'react';
import './App.css';

type Message = {
  id: string;
  from: string;
  body: string;
  date: string;
};

function App() {
  const [messages, setMessages] = useState<Message[]>([]);

  const fetchMessages = async () => {
    try {
      const response = await fetch('http://localhost:3000/messages');
      const data = await response.json();
      setMessages(data);
    } catch (error) {
      console.error("Erreur connexion serveur:", error);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="dashboard-container">
      
      {/* 1. Sidebar (Menu de Gauche) */}
      <div className="sidebar">
        <div className="logo">⚡ ProBot</div>
        <div className="menu-item active">💬 Messages Reçus</div>
        <div className="menu-item">📊 Statistiques</div>
        <div className="menu-item">⚙️ Paramètres</div>
      </div>

      {/* 2. Zone Principale (Droite) */}
      <div className="main-content">
        
        <div className="header">
          <h2>Dashboard WhatsApp</h2>
          <div className="status">
            <span className="status-dot"></span> Bot connecté et en ligne
          </div>
        </div>

        <div className="messages-grid">
          {messages.length === 0 ? (
            <div style={{ color: '#94a1b2', fontStyle: 'italic' }}>
              En attente de nouveaux messages... (Envoie un message WhatsApp à ton bot !)
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className="message-card">
                <div className="msg-header">
                  <strong>📞 {msg.from}</strong>
                  <span>{msg.date}</span>
                </div>
                <div className="msg-body">
                  {msg.body}
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}

export default App;