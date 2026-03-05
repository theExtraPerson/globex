/**
 * Admin Login Page
 * Authenticate admin users
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button, Input, Card, Spinner } from '@heroui/react';
import { Mail, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAdmin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Demo accounts helper
  const demoAccounts = [
    { email: 'admin@globex.com', password: 'demo123', role: 'Admin' },
    { email: 'dispatcher.us@globex.com', password: 'demo123', role: 'Dispatcher (USA)' },
    { email: 'dispatcher.ca@globex.com', password: 'demo123', role: 'Dispatcher (Canada)' },
  ];

  const fillDemoAccount = (email: string, password: string) => {
    setEmail(email);
    setPassword(password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center p-4">
      {/* Background animation */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute w-96 h-96 bg-blue-500/20 rounded-full -top-20 -left-20 blur-3xl"
          animate={{ x: [0, 20, 0], y: [0, 30, 0] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute w-96 h-96 bg-purple-500/20 rounded-full bottom-0 right-0 blur-3xl"
          animate={{ x: [0, -20, 0], y: [0, -30, 0] }}
          transition={{ duration: 10, repeat: Infinity }}
        />
      </div>

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Logo/Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <div className="inline-block p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg mb-4">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Globex Admin</h1>
          <p className="text-gray-400">Shipping & Logistics Platform</p>
        </motion.div>

        {/* Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6 bg-gray-800/50 backdrop-blur-xl border border-gray-700">
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Error message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-3"
                >
                  <AlertCircle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-200">{error}</p>
                </motion.div>
              )}

              {/* Email input */}
              <div>
                <Input
                  type="email"
                  label="Email Address"
                  placeholder="admin@globex.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  startContent={<Mail size={18} className="text-gray-500" />}
                  disabled={isLoading}
                  classNames={{
                    input: 'bg-gray-700 text-white placeholder-gray-500',
                    label: 'text-gray-300',
                    inputWrapper: 'bg-gray-700 border-gray-600'
                  }}
                />
              </div>

              {/* Password input */}
              <div>
                <Input
                  type={showPassword ? 'text' : 'password'}
                  label="Password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  startContent={<Lock size={18} className="text-gray-500" />}
                  endContent={
                    <button
                      type="button"
                      className="focus:outline-none"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff size={18} className="text-gray-500" />
                      ) : (
                        <Eye size={18} className="text-gray-500" />
                      )}
                    </button>
                  }
                  disabled={isLoading}
                  classNames={{
                    input: 'bg-gray-700 text-white placeholder-gray-500 pr-10',
                    label: 'text-gray-300',
                    inputWrapper: 'bg-gray-700 border-gray-600'
                  }}
                />
              </div>

              {/* Login button */}
              <Button
                type="submit"
                color="primary"
                size="lg"
                className="w-full font-semibold"
                disabled={isLoading || !email || !password}
                startContent={isLoading && <Spinner size="sm" color="current" />}
              >
                {isLoading ? 'Logging in...' : 'Sign In'}
              </Button>
            </form>
          </Card>
        </motion.div>

        {/* Demo accounts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6"
        >
          <div className="space-y-2">
            <p className="text-center text-sm text-gray-400 mb-3">Demo Accounts:</p>
            {demoAccounts.map((account, idx) => (
              <motion.button
                key={idx}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => fillDemoAccount(account.email, account.password)}
                className="w-full px-4 py-2 bg-gray-700/50 hover:bg-gray-700 border border-gray-600 rounded-lg text-sm text-gray-300 transition"
              >
                <span className="font-medium">{account.role}</span>
                <span className="text-gray-500 text-xs ml-2">{account.email}</span>
              </motion.button>
            ))}
          </div>
          <p className="text-center text-xs text-gray-500 mt-3">
            All demo accounts use password: <code className="bg-gray-700/50 px-1 rounded">demo123</code>
          </p>
          <div className="text-center mt-6">
            <p className="text-sm text-gray-400">
              New to the team?{' '}
              <a href="/register" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                Create admin account
              </a>
            </p>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center mt-8 text-xs text-gray-500"
        >
          <p>© 2024 Globex Shipping. All rights reserved.</p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
