import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

// gets the latest messages from the server
// (put this outside the component so useEffect doesn't give a warning)
async function fetchMessages() {
  const response = await axios.get('/messages');
  return response.data.messages;
}

function Dashboard({ name, email, onLogout }) {
  // messages = list from the server, newMessage = whats typed in the box
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [error, setError] = useState('');

  // load the messages when the dashboard first shows up
  // empty [] = only run once
  useEffect(() => {
    fetchMessages()
      .then(setMessages)
      .catch((err) =>
        setError('Could not load messages: ' + (err.response?.data?.message || err.message))
      );
  }, []);

  const handlePost = async (e) => {
    e.preventDefault();

    if (!newMessage.trim()) {
      setError('Message cannot be empty.');
      return;
    }

    try {
      await axios.post('/messages', { name, text: newMessage });
      setNewMessage(''); // clear the input
      setError('');
      setMessages(await fetchMessages()); // reload the list so my new message shows up
    } catch (err) {
      setError('Could not post message: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="dashboard">
      <h2>Welcome to Your Dashboard</h2>
      <div className="user-greeting">
        <h3>Hello, {name}! </h3>
        <p>You've successfully logged in with: {email}</p>
      </div>

      <div className="dashboard-content">
        <h3>Message Board</h3>
        <form onSubmit={handlePost}>
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Write a message..."
          />
          <button type="submit">Post</button>
        </form>
        {error && <p className="error">{error}</p>}

        <ul className="message-list">
          {messages.map((m) => (
            <li key={m.id}>
              <strong>{m.name}</strong>: {m.text}
              <div className="message-time">
                {new Date(m.created_at).toLocaleString()}
              </div>
            </li>
          ))}
        </ul>
        {messages.length === 0 && <p>No messages yet. Be the first!</p>}
      </div>

      <button className="logout-btn" onClick={onLogout}>
        Log Out
      </button>
    </div>
  );
}

export default Dashboard;
