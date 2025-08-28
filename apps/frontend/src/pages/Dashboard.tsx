import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion'; 
import './Dashboard.css';
import Messaging from './messaging';

interface Board {
  id: string;
  name: string;
  ownerId: string;
}

export default function Dashboard() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [boardName, setBoardName] = useState('');
  const [showMessaging, setShowMessaging] = useState(false);
  const navigate = useNavigate();

  const fetchBoards = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (!user.id) return;
      const res = await axios.get(`http://localhost:4000/boards/user/${user.id}`);
      setBoards(res.data);
    } catch (err) {
      console.error('Failed to fetch boards', err);
    }
  };

  const createBoard = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (!user.id) return;

      const res = await axios.post('http://localhost:4000/boards', {
        name: boardName,
        ownerId: user.id,
      });

      setBoards((prev) => [...prev, res.data]);
      setBoardName('');
    } catch (err) {
      console.error('Failed to create board', err);
    }
  };

  useEffect(() => {
    fetchBoards();
  }, []);

  return (

  <div className="dashboard-wrapper">
    <div className="dashboard-container">
      <h1>My Boards</h1>

      <form onSubmit={createBoard} className="board-form">
        <input
          type="text"
          value={boardName}
          onChange={(e) => setBoardName(e.target.value)}
          placeholder="Enter board name"
          required
        />
        <button type="submit">Create</button>
      </form>

      {boards.length === 0 ? (
        <p>No boards yet. Create one above!</p>
      ) : (
        <ul className="boards-list">
          {boards.map((board) => (
            <motion.li
              key={board.id}
              className="board-card"
              onClick={() => navigate(`/board/${board.id}`)}
              whileHover={{ scale: 1.05, boxShadow: '0px 5px 15px rgba(0,0,0,0.3)' }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {board.name}
            </motion.li>
          ))}
        </ul>
      )}

      {/* Messaging toggle button */}
      <button 
        className="messaging-toggle-btn" 
        onClick={() => setShowMessaging(!showMessaging)}
      >
        {showMessaging ? 'Close Messages' : 'Open Messages'}
      </button>

      {/* Messaging panel with animation */}
      <AnimatePresence>
        {showMessaging && <Messaging key="messaging" />}
      </AnimatePresence>
    </div>
    </div>
  );
}
