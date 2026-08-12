import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    const result = await login(username, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setErrorMessage(result.message);
    }
  };

  const handleQuickLogin = (u, p) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div
      className="min-h-screen bg-slate-100 flex flex-col justify-center items-center p-4 bg-cover bg-center relative"
      style={{
        backgroundImage: `url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=2000')`
      }}
    >
      {/* Light Overlay to preserve high contrast and readability */}
      <div className="absolute inset-0 bg-slate-100/90 backdrop-blur-xs" />

      <div className="relative z-10 max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 shadow-xl space-y-6">
        {/* Brand Lockup */}
        <div className="text-center space-y-1">
          <div className="inline-flex w-11 h-11 bg-slate-900 text-white rounded-xl items-center justify-center font-black text-lg tracking-tight mb-2 shadow-xs">
            KB
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Kristallball</h1>
          <p className="text-xs text-slate-500 font-medium">Military Asset Management System</p>
        </div>

        {/* Error Alert Box */}
        {errorMessage && (
          <div
            className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs font-medium text-center"
            role="alert"
          >
            {errorMessage}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="username-input"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1"
            >
              Username
            </label>
            <input
              id="username-input"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 px-3.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition"
            />
          </div>

          <div>
            <label
              htmlFor="password-input"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1"
            >
              Password
            </label>
            <input
              id="password-input"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 px-3.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-lg text-xs transition shadow-xs disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            {loading ? 'Authenticating Credentials...' : 'Sign In to Command Center'}
          </button>
        </form>

        {/* Sample Test Accounts Grid */}
        <div className="border-t border-slate-200 pt-5 space-y-3">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Sample Test Credentials
          </p>

          <div className="grid grid-cols-1 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleQuickLogin('admin_user', 'AdminPass123!')}
              className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-left transition flex justify-between items-center focus:outline-none focus:ring-2 focus:ring-purple-400"
            >
              <div>
                <span className="font-bold text-slate-900 block">Admin</span>
                <span className="text-slate-500 text-[11px]">admin_user</span>
              </div>
              <span className="text-[10px] font-semibold bg-purple-50 text-purple-700 px-2 py-0.5 rounded border border-purple-200">
                Global Control
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('commander_alpha', 'CommandPass123!')}
              className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-left transition flex justify-between items-center focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <div>
                <span className="font-bold text-slate-900 block">Base Commander</span>
                <span className="text-slate-500 text-[11px]">commander_alpha</span>
              </div>
              <span className="text-[10px] font-semibold bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">
                Fort Alpha (#1)
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('logistics_officer', 'LogisticsPass123!')}
              className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-left transition flex justify-between items-center focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              <div>
                <span className="font-bold text-slate-900 block">Logistics Officer</span>
                <span className="text-slate-500 text-[11px]">logistics_officer</span>
              </div>
              <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">
                Purchases & Transfers
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
