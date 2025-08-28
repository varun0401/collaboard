import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const NewBoard = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('Board name cannot be empty');

    setLoading(true);
    setError('');

    try {
      await axios.post(
        'http://localhost:4000/boards',
        { name },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate('/dashboard'); // redirect to dashboard after creation
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to create board');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-purple-400 to-pink-500 p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md"
      >
        <h1 className="text-2xl font-bold mb-6 text-center text-purple-600">Create New Board</h1>
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Board Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border-2 border-gray-200 rounded-xl p-3 focus:outline-none focus:border-purple-500 transition"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="bg-purple-600 text-white py-3 rounded-xl font-semibold hover:bg-purple-700 transition"
          >
            {loading ? 'Creating...' : 'Create Board'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default NewBoard;
