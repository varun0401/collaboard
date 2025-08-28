import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import NewBoard from './pages/NewBoard';
import BoardDetails from './pages/BoardDetails';

function App() {
  return (
    <Router>
    <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/boards/new" element={<NewBoard />} />
          <Route path="/board/:boardId" element={<BoardDetails />} />
        </Routes>
    </AuthProvider>
    </Router>
  );
}

export default App;
