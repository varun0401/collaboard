import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import axios from 'axios';
import { motion } from 'framer-motion';
import './Messaging.css';

interface User { id: string; name: string; email: string; }
interface Message { id: string; content: string; createdAt: string; author: User; }
interface ConversationFile { id: string; filename: string; path: string; uploader: User; }
interface Conversation { id: string; messages: Message[]; files: ConversationFile[]; }

const token = localStorage.getItem('token');

const socket: Socket = io('http://localhost:4000', {
  auth: { token },
  transports: ['websocket'],
});

export default function Messaging() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [fileInput, setFileInput] = useState<File | null>(null);
  const messageEndRef = useRef<HTMLDivElement>(null);

  const userId = localStorage.getItem('userId');

  useEffect(() => { fetchUsers(); }, []);

  useEffect(() => {
    if (!conversation) return;

    socket.emit('joinConversation', conversation.id);

    const newMessageHandler = (msg: Message) => {
      console.log('Received newMessage:', msg);
      setConversation(prev => prev ? { ...prev, messages: [...prev.messages, msg] } : prev);
    };

    const newFileHandler = (file: ConversationFile) => {
      console.log('Received newFile:', file);
      setConversation(prev => prev ? { ...prev, files: [...prev.files, file] } : prev);
    };

    socket.on('newMessage', newMessageHandler);
    socket.on('newFile', newFileHandler);

    return () => {
      socket.off('newMessage', newMessageHandler);
      socket.off('newFile', newFileHandler);
    };
  }, [conversation]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.messages, conversation?.files]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:4000/conversations/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data.filter((u: User) => u.id !== userId));
    } catch (err) {
      console.error('Fetch Users Error:', err);
    }
  };

  const startConversation = async (user: User) => {
    try {
      setSelectedUser(user);
      const res = await axios.post(
        'http://localhost:4000/conversations/start',
        { email: user.email },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setConversation(res.data);
    } catch (err) {
      console.error('Start Conversation Error:', err);
    }
  };

  const sendMessage = () => {
    if (!messageInput || !conversation) return;
    socket.emit('sendMessage', { conversationId: conversation.id, content: messageInput });
    setMessageInput('');
  };

  const uploadFile = async () => {
    if (!fileInput || !conversation) return;

    const formData = new FormData();
    formData.append('file', fileInput);
    formData.append('conversationId', conversation.id);

    try {
      const res = await axios.post('http://localhost:4000/files/upload', formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
      });

      // Emit the uploaded file via socket
      socket.emit('uploadFile', { conversationId: conversation.id, file: res.data });
      setFileInput(null);
    } catch (err) {
      console.error('Upload File Error:', err);
    }
  };

  return (
    <div className="messaging-container">
      <div className="users-panel">
        <h3>Users</h3>
        {users.map(user => (
          <motion.div
            key={user.id}
            className="user-card"
            onClick={() => startConversation(user)}
            whileHover={{ scale: 1.05 }}
          >
            {user.name} ({user.email})
          </motion.div>
        ))}
      </div>

      {selectedUser && conversation && (
        <div className="conversation-panel">
          <h3>Conversation with {selectedUser.name}</h3>
          <div className="messages-list">
            {conversation.messages.map(msg => (
              <motion.div
                key={msg.id}
                className={`message ${msg.author.id === userId ? 'self' : ''}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <strong>{msg.author.name}:</strong> {msg.content}
              </motion.div>
            ))}
            {conversation.files.map(file => (
              <div key={file.id} className="file-item">
                <strong>{file.uploader.name}:</strong>{' '}
                <a href={`http://localhost:4000/${file.path}`} target="_blank" rel="noreferrer">{file.filename}</a>
              </div>
            ))}
            <div ref={messageEndRef} />
          </div>

          <div className="message-input">
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Type a message..."
            />
            <button onClick={sendMessage}>Send</button>
          </div>

          <div className="file-upload">
            <input type="file" onChange={(e) => setFileInput(e.target.files?.[0] || null)} />
            <button onClick={uploadFile}>Upload</button>
          </div>
        </div>
      )}
    </div>
  );
}
