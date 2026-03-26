import { useState } from 'react';
import { User, ArrowRight } from 'lucide-react';

export default function Login({ onLogin }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showForgotMsg, setShowForgotMsg] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === '4525') {
      onLogin();
    } else {
      setError('The password is incorrect. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden" 
         style={{ background: 'var(--bg-default)' }}>
      {/* Subtle blurred background to mimic Windows abstract backgrounds */}
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none"
           style={{
             background: 'radial-gradient(circle at 50% 50%, var(--accent), transparent 70%)',
             filter: 'blur(100px)',
             transform: 'scale(1.2)'
           }} />
      
      <div className="relative z-10 flex flex-col items-center animate-slide-up" style={{ width: '320px' }}>
        {/* Profile Picture */}
        <div className="w-32 h-32 rounded-full mb-6 flex items-center justify-center shadow-2xl"
             style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <User size={56} style={{ color: 'var(--text-secondary)' }} />
        </div>
        
        {/* Username */}
        <h1 className="text-3xl font-display font-medium text-center mb-8" style={{ color: 'var(--text-primary)' }}>
          admin
        </h1>

        {/* Password Input Form */}
        <form onSubmit={handleLogin} className="w-full relative group">
          <input
            type="password"
            autoFocus
            placeholder="Password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(''); }}
            className="w-full px-4 py-3 rounded-md outline-none backdrop-blur-md transition-all placeholder:text-center text-center focus:text-left focus:pl-4 focus:pr-12"
            style={{ 
              background: 'rgba(255, 255, 255, 0.05)', 
              border: `2px solid ${error ? 'var(--danger)' : 'rgba(255, 255, 255, 0.1)'}`,
              color: 'var(--text-primary)',
              borderBottom: `2px solid ${error ? 'var(--danger)' : 'var(--text-secondary)'}`
            }}
          />
          <button 
            type="submit" 
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-sm transition-all focus:bg-white/20 hover:bg-white/20"
            style={{ color: 'var(--text-primary)', opacity: password ? 1 : 0 }}
            disabled={!password}
          >
            <ArrowRight size={18} />
          </button>
        </form>

        {/* Error Message */}
        {error && (
          <p className="mt-4 text-sm font-semibold animate-slide-up" style={{ color: 'var(--danger)' }}>
            {error}
          </p>
        )}

        {/* Options */}
        <div className="mt-12 flex flex-col items-center gap-3">
          {showForgotMsg ? (
            <p className="text-sm font-medium animate-slide-up text-center px-4" style={{ color: 'var(--text-secondary)' }}>
              Please contact your administrator to reset your password.
            </p>
          ) : (
            <button 
              type="button"
              onClick={() => setShowForgotMsg(true)}
              className="text-sm transition-colors opacity-70 hover:opacity-100" 
              style={{ color: 'var(--text-primary)' }}
            >
              I forgot my password
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
