// src/components/Login.jsx
import React, { useState } from 'react';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import app from '../config/firebase';
import theme from '../config/theme';
import GlassCard from './ui/GlassCard';
import NeonButton from './ui/NeonButton';

const auth = getAuth(app);

const Login = () => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await signInWithEmailAndPassword(auth, email, password);
      // App.jsx detects login automatically via onAuthStateChanged ✅
    } catch (err) {
      console.error(err.code);
      switch (err.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          setError('Incorrect email or password');
          break;
        case 'auth/too-many-requests':
          setError('Too many attempts. Please try again later.');
          break;
        case 'auth/invalid-email':
          setError('Invalid email address');
          break;
        default:
          setError('Connection error. Check your network.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: theme.colors.bg[0],
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Animated background */}
      <div style={{
        position: 'absolute',
        top: '-50%',
        left: '-50%',
        width: '200%',
        height: '200%',
        background: 'radial-gradient(circle at 50% 50%, rgba(0,240,181,0.03) 0%, transparent 50%)',
        animation: 'rotate 60s linear infinite',
        pointerEvents: 'none',
      }} />

      <style>{`
        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        .login-input {
          width: 100%;
          padding: 12px 16px;
          background: ${theme.colors.bg[2]};
          border: 1px solid ${theme.colors.bg[4]};
          border-radius: ${theme.borderRadius.lg};
          color: ${theme.colors.text.primary};
          font-size: ${theme.typography.sizes.base};
          font-family: ${theme.typography.fontFamily.primary};
          transition: ${theme.animations.transition};
        }
        .login-input:focus {
          outline: none;
          border-color: ${theme.colors.accent.primary};
          box-shadow: 0 0 0 3px ${theme.colors.accent.primary}20;
        }
        .login-input::placeholder {
          color: ${theme.colors.text.tertiary};
        }
      `}</style>

      <div style={{ maxWidth: '400px', width: '100%', position: 'relative' }}>
        {/* Logo with animation */}
        <div style={{
          textAlign: 'center',
          marginBottom: '32px',
          animation: 'float 6s ease-in-out infinite',
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: theme.borderRadius['2xl'],
            background: `linear-gradient(135deg, ${theme.colors.accent.primary}20 0%, ${theme.colors.bg[3]} 100%)`,
            border: `2px solid ${theme.colors.accent.primary}40`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            margin: '0 auto 20px',
            boxShadow: `0 0 30px ${theme.colors.accent.primary}30`,
          }}>
            ☀️
          </div>

          <h1 style={{
            fontSize: theme.typography.sizes['3xl'],
            fontWeight: theme.typography.weights.bold,
            color: theme.colors.text.primary,
            marginBottom: '8px',
            letterSpacing: '-0.5px',
          }}>
            SOLAR<span style={{ color: theme.colors.accent.primary }}>STATION</span>
          </h1>

          <p style={{
            fontSize: theme.typography.sizes.sm,
            color: theme.colors.text.tertiary,
            fontFamily: theme.typography.fontFamily.mono,
          }}>
            Autonomous Monitoring System
          </p>
        </div>

        {/* Login Card */}
        <GlassCard glow="primary" intensity="medium" padding="xl">
          <h2 style={{
            fontSize: theme.typography.sizes.lg,
            color: theme.colors.text.secondary,
            fontFamily: theme.typography.fontFamily.mono,
            textAlign: 'center',
            marginBottom: '24px',
            letterSpacing: '1px',
          }}>
            SECURE ACCESS
          </h2>

          <form onSubmit={handleSubmit}>
            {/* Email field */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'block',
                fontSize: theme.typography.sizes.xs,
                color: theme.colors.text.tertiary,
                marginBottom: '6px',
                fontFamily: theme.typography.fontFamily.mono,
              }}>
                📧 EMAIL ADDRESS
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="login-input"
                placeholder="example@gmail.com"
                required
                autoFocus
              />
            </div>

            {/* Password field */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'block',
                fontSize: theme.typography.sizes.xs,
                color: theme.colors.text.tertiary,
                marginBottom: '6px',
                fontFamily: theme.typography.fontFamily.mono,
              }}>
                🔐 PASSWORD
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="login-input"
                placeholder="••••••••"
                required
              />
            </div>

            {/* Error message */}
            {error && (
              <div style={{
                background: `${theme.colors.accent.danger}15`,
                border: `1px solid ${theme.colors.accent.danger}30`,
                borderRadius: theme.borderRadius.lg,
                padding: '12px 16px',
                marginBottom: '20px',
                color: theme.colors.accent.danger,
                fontSize: theme.typography.sizes.sm,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}>
                <span>⚠️</span>
                {error}
              </div>
            )}

            <NeonButton
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={isLoading}
              icon={isLoading ? '⋯' : '→'}
              iconPosition="right"
            >
              {isLoading ? 'CONNECTING...' : 'SIGN IN'}
            </NeonButton>
          </form>

          <div style={{
            marginTop: '16px',
            textAlign: 'center',
            fontSize: theme.typography.sizes.xs,
            color: theme.colors.text.tertiary,
            opacity: 0.5,
          }}>
            Authorized personnel only
          </div>
        </GlassCard>

        {/* Footer */}
        <div style={{
          marginTop: '20px',
          textAlign: 'center',
          fontSize: theme.typography.sizes.xs,
          color: theme.colors.text.tertiary,
          fontFamily: theme.typography.fontFamily.mono,
        }}>
          © 2024 SOLARSTATION · Monitoring System v3.0
        </div>
      </div>
    </div>
  );
};

export default Login;