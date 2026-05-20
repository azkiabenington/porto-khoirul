'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ChevronLeft, 
  Mail, 
  Linkedin, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  MapPin, 
  Clock,
  Send,
  MessageSquare
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

export default function ContactPage() {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  // Log contact page visitor in visitor_logs
  useEffect(() => {
    async function logVisitor() {
      try {
        await supabase.from('visitor_logs').insert([
          {
            path: '/contact',
            user_agent: typeof window !== 'undefined' ? navigator.userAgent : 'Server',
            referrer: typeof document !== 'undefined' && document.referrer ? document.referrer : null,
            ip_address: 'Client'
          }
        ]);
      } catch (err) {
        console.warn('Gagal mencatat kunjungan kontak:', err);
      }
    }
    logVisitor();
  }, []);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    
    setIsSending(true);
    try {
      const { error } = await supabase
        .from('contact_messages')
        .insert([
          { 
            name: formData.name, 
            email: formData.email, 
            message: formData.message,
            priority: 'normal'
          }
        ]);

      if (error) {
        console.error('Gagal mengirim pesan ke Supabase:', error.message);
        alert(`Gagal mengirim pesan ke database: ${error.message}\n\nPastikan Anda sudah mengunggah skema SQL di Dashboard Supabase -> SQL Editor.`);
      } else {
        console.log('Pesan sukses disimpan ke Supabase!');
        setFormSubmitted(true);
        setFormData({ name: '', email: '', message: '' });
        setTimeout(() => {
          setFormSubmitted(false);
        }, 5000);
      }
    } catch (err: any) {
      console.error('Kesalahan pengiriman form:', err);
      alert(`Gagal terhubung ke server Supabase: ${err.message || err.toString()}\n\nSilakan periksa apakah kredensial NEXT_PUBLIC_SUPABASE_URL dan KEY di .env.local atau di Vercel Dashboard sudah benar.`);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-cyan-500 selection:text-black relative flex flex-col justify-between overflow-x-hidden">
      
      {/* Background Ambient Neon Glows */}
      <div className="absolute top-[10%] left-[-10%] w-[400px] h-[400px] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-violet-600/5 blur-[130px] pointer-events-none" />

      {/* Outer Layout Container */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-8 w-full flex-grow flex flex-col">
        
        {/* Navigation & Back Button */}
        <header className="flex justify-between items-center py-6 border-b border-zinc-900 mb-12 sm:mb-16">
          <Link 
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-cyan-400 transition-colors py-2 px-3 rounded-xl bg-zinc-900/60 border border-zinc-800/80 hover:border-cyan-500/20 backdrop-blur-sm"
          >
            <ChevronLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-cyan-400 to-violet-600 flex items-center justify-center font-bold text-black text-xs">
              K
            </div>
            <span className="font-semibold text-xs tracking-wider text-zinc-400 uppercase">
              Khoirul Azkia
            </span>
          </div>
        </header>

        {/* Hero Headers */}
        <div className="max-w-2xl mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/40 border border-cyan-800/30 text-xs text-cyan-400 mb-4 backdrop-blur-md">
            <Sparkles className="h-3 w-3 animate-pulse" />
            <span>Membuka Rencana Proyek Baru & Konsultasi</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4 bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent">
            Hubungi Saya
          </h1>
          <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
            Mari berdiskusi mengenai proyek otomatisasi API, integrasi IoT pintar, atau pembuatan aplikasi web premium berskala enterprise. Kirim pesan di bawah dan saya akan merespons secepat mungkin.
          </p>
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-16">
          
          {/* Info Card Column */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Contact Cards */}
            <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 backdrop-blur-md space-y-6">
              
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-cyan-950/50 border border-cyan-800/30 flex items-center justify-center text-cyan-400 shrink-0">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Alamat Surel</p>
                  <a 
                    href="mailto:azkiabenington@gmail.com" 
                    className="text-sm font-semibold text-zinc-200 hover:text-cyan-400 transition-colors break-all"
                  >
                    azkiabenington@gmail.com
                  </a>
                  <p className="text-xs text-zinc-500 mt-1">Gunakan email untuk korespondensi resmi.</p>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-6 border-t border-zinc-800/60">
                <div className="h-10 w-10 rounded-xl bg-violet-950/50 border border-violet-800/30 flex items-center justify-center text-violet-400 shrink-0">
                  <Linkedin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Koneksi Profesional</p>
                  <a 
                    href="https://linkedin.com/in/azkiabenington" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-sm font-semibold text-zinc-200 hover:text-cyan-400 transition-colors"
                  >
                    linkedin.com/in/azkiabenington
                  </a>
                  <p className="text-xs text-zinc-500 mt-1">Terhubung di jaringan karir & industri digital.</p>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-6 border-t border-zinc-800/60">
                <div className="h-10 w-10 rounded-xl bg-zinc-800 border border-zinc-700/30 flex items-center justify-center text-zinc-400 shrink-0">
                  <MapPin className="h-5 w-5 text-zinc-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Domisili Kantor</p>
                  <p className="text-sm font-semibold text-zinc-200">Indonesia</p>
                  <p className="text-xs text-zinc-500 mt-1">Tersedia untuk kerja sama remote di seluruh zona waktu.</p>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-6 border-t border-zinc-800/60">
                <div className="h-10 w-10 rounded-xl bg-zinc-850/50 border border-zinc-700/20 flex items-center justify-center text-zinc-400 shrink-0">
                  <Clock className="h-5 w-5 text-cyan-500 animate-spin" style={{ animationDuration: '6s' }} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Waktu Respons Khusus</p>
                  <p className="text-sm font-semibold text-zinc-200">Kurang dari 24 Jam</p>
                  <p className="text-xs text-zinc-500 mt-1">Saya meninjau pesan masuk setiap pagi hari.</p>
                </div>
              </div>

            </div>

            {/* Futuristic Decor Card */}
            <div className="bg-gradient-to-r from-cyan-950/20 to-violet-950/20 border border-cyan-900/10 rounded-3xl p-6 relative overflow-hidden hidden lg:block">
              <div className="relative z-10 flex gap-3 items-center">
                <MessageSquare className="h-5 w-5 text-cyan-400 animate-bounce" />
                <span className="text-xs font-semibold text-zinc-400">Diskusi Cepat & Fleksibel</span>
              </div>
              <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
                Anda juga bisa menyusun proposal proyek langsung pada pesan kontak. Seluruh pengiriman formulir dienkripsi dan dijamin kerahasiaannya.
              </p>
            </div>

          </div>

          {/* Form Card Column */}
          <div className="lg:col-span-7">
            <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-6 sm:p-8 backdrop-blur-md">
              {formSubmitted ? (
                <div className="flex flex-col items-center justify-center text-center py-12">
                  <div className="h-16 w-16 rounded-full bg-cyan-950/60 flex items-center justify-center text-cyan-400 mb-6 border border-cyan-800/40 shadow-xl shadow-cyan-500/10">
                    <CheckCircle2 className="h-10 w-10 animate-bounce" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">Pesan Berhasil Terkirim!</h3>
                  <p className="text-zinc-400 text-sm max-w-md leading-relaxed mx-auto">
                    Terima kasih telah mempercayakan ide Anda kepada saya. Pesan Anda telah **sukses disimpan secara riil** ke database Supabase. Saya akan meninjau detailnya dan segera menghubungi Anda kembali!
                  </p>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-6">
                  
                  <div>
                    <label htmlFor="name" className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Nama Lengkap</label>
                    <input 
                      type="text" 
                      id="name" 
                      required
                      disabled={isSending}
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Masukkan nama lengkap Anda" 
                      className="w-full px-4 py-3 rounded-xl bg-zinc-950/80 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all disabled:opacity-50"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="email" className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Alamat Email Resmi</label>
                    <input 
                      type="email" 
                      id="email" 
                      required
                      disabled={isSending}
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="contoh@perusahaan.com" 
                      className="w-full px-4 py-3 rounded-xl bg-zinc-950/80 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Rencana Proyek atau Pertanyaan</label>
                    <textarea 
                      id="message" 
                      rows={5}
                      required
                      disabled={isSending}
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      placeholder="Tuliskan spesifikasi teknologi, lingkup kerja, atau rencana kolaborasi yang ingin Anda bahas..." 
                      className="w-full px-4 py-3 rounded-xl bg-zinc-950/80 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all resize-none disabled:opacity-50"
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={isSending}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-black font-extrabold text-sm tracking-wide transition-all shadow-md shadow-cyan-500/10 cursor-pointer flex items-center justify-center gap-2 group disabled:opacity-50"
                  >
                    {isSending ? (
                      <span>Mengirim Pesan...</span>
                    ) : (
                      <>
                        <span>Kirim Pesan Kolaborasi</span>
                        <Send className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Minimal Footer */}
      <footer className="relative z-10 py-8 border-t border-zinc-900 w-full bg-zinc-950/80">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center text-[10px] text-zinc-500 uppercase tracking-widest gap-4">
          <p>© {new Date().getFullYear()} Khoirul Azkia. Hak Cipta Dilindungi.</p>
          <div className="flex gap-6">
            <a href="https://github.com/azkiabenington" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-350 transition-colors">GitHub</a>
            <a href="https://linkedin.com/in/azkiabenington" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-350 transition-colors">LinkedIn</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
