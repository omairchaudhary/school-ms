import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { School, Eye, EyeOff, Loader } from 'lucide-react';
import { login } from '../utils/auth';
import './Login.css';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="bg-circle c1" /><div className="bg-circle c2" /><div className="bg-circle c3" />
      </div>
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon"><School size={28} /></div>
          <h1>School MS</h1>
          <p>Sign in to your admin account</p>
        </div>
        <form onSubmit={handleSubmit}>
          {error && <div className="login-error">{error}</div>}
          <div className="form-group">
            <label>Username</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)}
              placeholder="Enter username" required autoFocus />
          </div>
          <div className="form-group">
            <label>Password</label>
            <div className="password-field">
              <input type={showPass ? 'text' : 'password'} value={password}
                onChange={e => setPassword(e.target.value)} placeholder="Enter password" required />
              <button type="button" className="pass-toggle" onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
            {loading ? <Loader size={18} className="spin" /> : 'Sign In'}
          </button>
        </form>
        <p className="login-hint">Demo: <strong>admin</strong> / <strong>admin123</strong></p>
      </div>
    </div>
  );
}
