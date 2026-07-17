import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '../../api/auth.api';
import { useSessionStore } from '../../store/sessionStore';
import { useUiStore } from '../../store/uiStore';
import { Button } from '../shared/Button';
import { LogIn, UserPlus } from 'lucide-react';

// Validation schemas matching backend route requirements
const loginFormSchema = z.object({
  phone: z.string().min(1, 'Phone number is required').trim(),
  password: z.string().min(1, 'Password is required')
});

const registerFormSchema = z.object({
  name: z.string().min(1, 'Name is required').trim(),
  phone: z.string().min(10, 'Phone must be at least 10 digits').max(15).trim(),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

export const LoginPage = () => {
  const [activeTab, setActiveTab] = useState('login');
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { login: setSession } = useSessionStore();
  const { addToast } = useUiStore();

  const {
    register: loginRegister,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors }
  } = useForm({
    resolver: zodResolver(loginFormSchema)
  });

  const {
    register: regRegister,
    handleSubmit: handleRegSubmit,
    formState: { errors: regErrors }
  } = useForm({
    resolver: zodResolver(registerFormSchema)
  });

  const onLogin = async (data) => {
    setIsLoading(true);
    try {
      // Find whether login is via email or phone
      const loginPayload = {
        password: data.password,
        phone: data.phone
      };

      const res = await authApi.login(loginPayload);
      setSession(res.user, res.accessToken);
      addToast(`Welcome back, ${res.user.name || 'Citizen'}!`, 'success');
      navigate('/');
    } catch (err) {
      // Axios clients automatically fire error toasts, handled by interceptors
    } finally {
      setIsLoading(false);
    }
  };

  const onRegister = async (data) => {
    setIsLoading(true);
    try {
      const regPayload = {
        name: data.name,
        phone: data.phone,
        password: data.password,
        ...(data.email ? { email: data.email } : {})
      };

      const res = await authApi.register(regPayload);
      setSession(res.user, res.accessToken);
      addToast('Account created successfully!', 'success');
      navigate('/');
    } catch (err) {
      // Handled by client interceptors
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="max-w-md mx-auto px-4 py-16 flex-1 flex flex-col justify-center">
      <div className="bg-white border border-ink/10 rounded-post shadow-md overflow-hidden">
        
        {/* Tabs header */}
        <div className="flex border-b border-ink/5 select-none font-sans font-semibold text-sm">
          <button
            onClick={() => setActiveTab('login')}
            className={`flex-1 py-4 text-center transition-all border-b-2 outline-none ${
              activeTab === 'login'
                ? 'border-green-deep text-green-deep bg-paper/10'
                : 'border-transparent text-ink-soft hover:bg-paper/5'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setActiveTab('register')}
            className={`flex-1 py-4 text-center transition-all border-b-2 outline-none ${
              activeTab === 'register'
                ? 'border-green-deep text-green-deep bg-paper/10'
                : 'border-transparent text-ink-soft hover:bg-paper/5'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Tab body content */}
        <div className="p-6 font-sans">
          {activeTab === 'login' ? (
            <form onSubmit={handleLoginSubmit(onLogin)} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[13px] font-semibold text-ink">Phone Number</label>
                <input
                  type="text"
                  placeholder="Enter phone number"
                  className="bg-paper border border-ink/15 rounded-lg px-3 py-2 text-[14px]"
                  {...loginRegister('phone')}
                />
                {loginErrors.phone && (
                  <span className="text-xs text-rust mt-0.5">{loginErrors.phone.message}</span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[13px] font-semibold text-ink">Password</label>
                <input
                  type="password"
                  placeholder="Enter password"
                  className="bg-paper border border-ink/15 rounded-lg px-3 py-2 text-[14px]"
                  {...loginRegister('password')}
                />
                {loginErrors.password && (
                  <span className="text-xs text-rust mt-0.5">{loginErrors.password.message}</span>
                )}
              </div>

              <Button
                type="submit"
                loading={isLoading}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-1.5 mt-2"
              >
                <LogIn className="w-4 h-4" />
                <span>Log In</span>
              </Button>
            </form>
          ) : (
            <form onSubmit={handleRegSubmit(onRegister)} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[13px] font-semibold text-ink">Full Name</label>
                <input
                  type="text"
                  placeholder="E.g. Rajesh Kumar"
                  className="bg-paper border border-ink/15 rounded-lg px-3 py-2 text-[14px]"
                  {...regRegister('name')}
                />
                {regErrors.name && (
                  <span className="text-xs text-rust mt-0.5">{regErrors.name.message}</span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[13px] font-semibold text-ink">Phone Number</label>
                <input
                  type="text"
                  placeholder="10-digit number"
                  className="bg-paper border border-ink/15 rounded-lg px-3 py-2 text-[14px]"
                  {...regRegister('phone')}
                />
                {regErrors.phone && (
                  <span className="text-xs text-rust mt-0.5">{regErrors.phone.message}</span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[13px] font-semibold text-ink">Email (Optional)</label>
                <input
                  type="email"
                  placeholder="E.g. rajesh@gmail.com"
                  className="bg-paper border border-ink/15 rounded-lg px-3 py-2 text-[14px]"
                  {...regRegister('email')}
                />
                {regErrors.email && (
                  <span className="text-xs text-rust mt-0.5">{regErrors.email.message}</span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[13px] font-semibold text-ink">Password</label>
                <input
                  type="password"
                  placeholder="Min 6 characters"
                  className="bg-paper border border-ink/15 rounded-lg px-3 py-2 text-[14px]"
                  {...regRegister('password')}
                />
                {regErrors.password && (
                  <span className="text-xs text-rust mt-0.5">{regErrors.password.message}</span>
                )}
              </div>

              <Button
                type="submit"
                loading={isLoading}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-1.5 mt-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Create Account</span>
              </Button>
            </form>
          )}
        </div>

      </div>
    </main>
  );
};
export default LoginPage;
