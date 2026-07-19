import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';


const membersList = [
  'Adhith P',
  'Alin Sridhar',
  'Alna Alias',
  'Angeleena Ann Shibu',
  'Anugraha Vincent',
  'Aswin Warrier',
  'Brahmadath T S',
  'Celin C S'
];

export default function Login({ onLoginSuccess }) {
  const [selectedMember, setSelectedMember] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!selectedMember) {
      setError('Please select your profile');
      return;
    }
    if (!password) {
      setError('Please enter the common password');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: selectedMember, password })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Incorrect credentials');
      }

      onLoginSuccess(data.token, data.member);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-20 min-h-screen flex items-center justify-center bg-surface-container-low px-4">
      <div className="w-full max-w-md bg-white border border-outline-variant p-8 rounded-xl shadow-lg transition-transform transform hover:scale-[1.01]">
        <div className="text-center mb-8">
          <img
            src="/logo.png"
            alt="Team Fourward Logo"
            className="w-16 h-16 rounded-full mx-auto mb-4 border border-outline-variant object-cover"
          />
          <h2 className="text-headline-lg font-bold text-primary font-headline-lg">
            Team Portal Login
          </h2>
          <p className="text-body-md text-on-surface-variant mt-1 font-light">
            Access your dashboard and manage activities
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-error-container text-on-error-container border border-error/20 rounded-md text-sm flex items-center gap-2">
            <span className="material-symbols-outlined text-error">error</span>
            <span className="font-medium">{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label htmlFor="member-select" className="block text-label-md text-primary font-bold mb-2">
              Select Your Name
            </label>
            <select
              id="member-select"
              value={selectedMember}
              onChange={(e) => setSelectedMember(e.target.value)}
              className="w-full px-4 py-3 bg-surface border border-outline rounded-md text-on-surface focus:outline-none focus:border-secondary transition-colors cursor-pointer"
            >
              <option value="">-- Choose Member --</option>
              {membersList.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="password" className="block text-label-md text-primary font-bold mb-2">
              Common Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter team passcode"
              className="w-full px-4 py-3 bg-surface border border-outline rounded-md text-on-surface focus:outline-none focus:border-secondary transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary hover:bg-primary/95 text-white font-semibold rounded-md transition-all hover:shadow-md cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
