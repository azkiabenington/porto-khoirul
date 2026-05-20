'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Sparkles, 
  Lock, 
  Mail, 
  ArrowRight, 
  Github, 
  Key,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [useMagicLink, setUseMagicLink] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    // Fallback Mock Login (For instant review when credentials aren't set)
    const isMock = !process.env.NEXT_PUBLIC_SUPABASE_URL || 
                   process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id');
    
    if (isMock) {
      setTimeout(() => {
        if (email === 'admin@gmail.com' && password === 'admin123') {
          setMessage({ type: 'success', text: 'Login berhasil! Mengalihkan ke Dashboard...' });
          localStorage.setItem('admin_token', 'mock_secret_token');
          setTimeout(() => router.push('/admin/dashboard'), 1500);
        } else {
          setMessage({ type: 'error', text: 'Email/Password salah! Gunakan: admin@gmail.com / admin123 untuk login cadangan.' });
        }
        setIsLoading(false);
      }, 1000);
      return;
    }

    try {
      if (useMagicLink) {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: `${window.location.origin}/admin/dashboard`,
          }
        });
        if (error) throw error;
        setMessage({ type: 'success', text: 'Link masuk telah dikirim ke email Anda!' });
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
        setMessage({ type: 'success', text: 'Sukses! Mengalihkan...' });
        setTimeout(() => router.push('/admin/dashboard'), 1500);
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Terjadi kesalahan sistem.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 relative z-10">
      
      {/* Background Neon Blur */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-cyan-500/10 blur-[100px] pointer-events-none" />
      
      <div className="w-full max-w-md bg-zinc-900/60 border border-zinc-800 rounded-3xl p-8 sm:p-10 backdrop-blur-xl shadow-2xl shadow-black/50">
        
        {/* Portal Header */}
        <div className="text-center mb-8">
          <div className="inline-flex h-12 w-12 rounded-2xl bg-gradient-to-tr from-cyan-400 to-violet-600 items-center justify-center shadow-lg shadow-cyan-500/20 mb-4">
            <ShieldCheck className="h-6 w-6 text-black" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white mb-2">CMS Portal Konten</h1>
          <p className="text-sm text-zinc-400">
            Masuk untuk mengelola portofolio premium secara realtime
          </p>
        </div>

        {/* Message Indicator */}
        {message && (
          <div className={`p-4 rounded-xl border mb-6 flex items-start gap-3 text-sm ${
            message.type === 'success' 
              ? 'bg-emerald-950/40 border-emerald-800/40 text-emerald-400' 
              : 'bg-rose-950/40 border-rose-800/40 text-rose-400'
          }`}>
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{message.text}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 h-4 w-4 text-zinc-500" />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com" 
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-zinc-950/60 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
              />
            </div>
          </div>

          {!useMagicLink && (
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Password</label>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 h-4 w-4 text-zinc-500" />
                <input 
                  type="password" 
                  required={!useMagicLink}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" 
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-zinc-950/60 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                />
              </div>
            </div>
          )}

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-black font-bold text-sm tracking-wide transition-all shadow-md shadow-cyan-500/10 cursor-pointer flex items-center justify-center gap-2 group disabled:opacity-50"
          >
            {isLoading ? 'Menghubungkan...' : useMagicLink ? 'Kirim Magic Link' : 'Masuk Dashboard'}
            {!isLoading && <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />}
          </button>
        </form>

        <div className="relative my-6 flex items-center justify-center">
          <div className="absolute inset-0 border-t border-zinc-800/80 w-full" />
          <span className="relative px-3 bg-zinc-900/60 text-[10px] text-zinc-500 font-bold uppercase tracking-wider">ATAU MASUK LEWAT</span>
        </div>

        <div className="space-y-3">
          <button 
            onClick={() => setUseMagicLink(!useMagicLink)}
            className="w-full py-3 rounded-xl bg-zinc-950/60 hover:bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 text-zinc-300 text-sm font-semibold transition-all flex items-center justify-center gap-2"
          >
            <Key className="h-4 w-4 text-violet-400" />
            {useMagicLink ? 'Gunakan Email & Sandi' : 'Gunakan Magic Link Email'}
          </button>
          
          <div className="grid grid-cols-2 gap-3">
            <button className="py-2.5 rounded-xl bg-zinc-950/60 hover:bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white text-xs font-semibold transition-all flex items-center justify-center gap-2">
              <Github className="h-4 w-4" />
              GitHub
            </button>
            <button className="py-2.5 rounded-xl bg-zinc-950/60 hover:bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white text-xs font-semibold transition-all flex items-center justify-center gap-2">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              Google
            </button>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-zinc-500 border-t border-zinc-800/40 pt-4">
          <p>Butuh akses masuk portofolio Anda?</p>
          <p className="mt-1 font-semibold text-zinc-400">admin@gmail.com / admin123 (Cadangan)</p>
        </div>

      </div>
    </div>
  );
}
