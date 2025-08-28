
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      alert('Login failed');
    }
  };

return (
  <div className='login'>
  <form onSubmit={handleSubmit} className="login-form">
    <h2>Login</h2>
    <input 
      value={email} 
      onChange={e => setEmail(e.target.value)} 
      placeholder="Email" 
    />
    <input 
      type="password" 
      value={password} 
      onChange={e => setPassword(e.target.value)} 
      placeholder="Password" 
    />
    <button type="submit">Login</button>
  </form>
  </div>
);
}


