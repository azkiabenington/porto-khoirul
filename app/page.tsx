'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Github, 
  Linkedin, 
  Mail, 
  ExternalLink, 
  Code, 
  Sparkles, 
  Cpu, 
  Briefcase, 
  GraduationCap, 
  Phone, 
  ArrowRight, 
  CheckCircle2, 
  ChevronRight, 
  Layers, 
  FileText,
  Lock
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

interface Project {
  id: number;
  slug: string;
  title: string;
  description: string;
  tech_stack: string[];
  category: 'web' | 'automation' | 'iot' | 'other';
  github_url: string;
  live_url: string;
}

interface Skill {
  id: number;
  name: string;
  category: 'frontend' | 'backend' | 'devops' | 'iot' | 'other';
  proficiency_percent: number;
  icon_name: string;
}

// Fallback Mock Datasets
const fallbackProjects: Project[] = [
  {
    id: 1,
    slug: 'outline-bridge',
    title: 'Outline & Linear API Bridge',
    description: 'Sebuah integrasi API otomatis untuk mensinkronisasi dokumen teknis dari Outline menjadi tiket issue di platform Linear secara real-time.',
    tech_stack: ['Python', 'FastAPI', 'Linear API', 'Outline API', 'Docker'],
    category: 'automation',
    github_url: 'https://github.com/azkiabenington/porto-khoirul',
    live_url: '#',
  },
  {
    id: 2,
    slug: 'three-button-lpr',
    title: 'Three-Button LPR (License Plate Recognition)',
    description: 'Sistem LPR pintar untuk gerbang parkir dengan antarmuka 3 tombol untuk manajemen akses masuk/keluar kendaraan bermotor berbasis visi komputer.',
    tech_stack: ['Python', 'OpenCV', 'PyQt5', 'YOLOv8', 'FastAPI'],
    category: 'iot',
    github_url: 'https://github.com/azkiabenington/porto-khoirul',
    live_url: '#',
  },
  {
    id: 3,
    slug: 'glpi-resolver',
    title: 'GLPI Contact & Ticketing Resolver',
    description: 'Sistem integrasi backend yang menghubungkan metadata lokasi parkir dengan API GLPI untuk otomatisasi pencarian kontak lapangan saat terjadi kendala.',
    tech_stack: ['Python', 'GLPI API', 'PostgreSQL', 'RESTful API'],
    category: 'automation',
    github_url: 'https://github.com/azkiabenington/porto-khoirul',
    live_url: '#',
  },
  {
    id: 4,
    slug: 'portfolio-v2',
    title: 'Personal Portfolio Website (V2)',
    description: 'Website portofolio interaktif dan modern yang sedang Anda lihat sekarang. Didesain dengan tema gelap premium dan performa super kilat.',
    tech_stack: ['Next.js 16', 'React 19', 'Tailwind CSS v4', 'Lucide React', 'TypeScript'],
    category: 'web',
    github_url: 'https://github.com/azkiabenington/porto-khoirul',
    live_url: 'https://porto-khoirul.vercel.app',
  }
];

const fallbackSkills: Skill[] = [
  { id: 1, name: 'Next.js / React', category: 'frontend', proficiency_percent: 90, icon_name: 'Layers' },
  { id: 2, name: 'Tailwind CSS', category: 'frontend', proficiency_percent: 95, icon_name: 'Palette' },
  { id: 3, name: 'FastAPI / Python', category: 'backend', proficiency_percent: 85, icon_name: 'Cpu' },
  { id: 4, name: 'PostgreSQL', category: 'backend', proficiency_percent: 80, icon_name: 'Database' },
  { id: 5, name: 'Docker', category: 'devops', proficiency_percent: 75, icon_name: 'Container' },
  { id: 6, name: 'OpenCV / YOLO', category: 'iot', proficiency_percent: 70, icon_name: 'Eye' },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<'all' | 'web' | 'automation' | 'iot'>('all');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  // CMS Content States
  const [heroContent, setHeroContent] = useState({
    title: 'Membangun Solusi Digital & Integrasi Cerdas',
    subtitle: 'Full-Stack Developer & Automation Architect',
    name: 'Khoirul Azkia',
    bio: 'Halo! Saya Khoirul Azkia, seorang Full-Stack Developer yang fokus pada pembuatan aplikasi web modern berbasis React/Next.js serta sistem integrasi API dan IoT yang tangguh.'
  });
  
  const [projects, setProjects] = useState<Project[]>(fallbackProjects);
  const [skills, setSkills] = useState<Skill[]>(fallbackSkills);
  const [loading, setLoading] = useState(true);

  // Dynamic CMS Hydration via Supabase & Visitor Tracking
  useEffect(() => {
    async function logVisitor() {
      try {
        await supabase.from('visitor_logs').insert([
          {
            path: window.location.pathname,
            user_agent: typeof window !== 'undefined' ? navigator.userAgent : 'Server',
            referrer: typeof document !== 'undefined' && document.referrer ? document.referrer : null,
            ip_address: 'Client'
          }
        ]);
      } catch (err) {
        console.warn('Gagal mencatat kunjungan:', err);
      }
    }

    async function loadCMSData() {
      try {
        // 1. Fetch Hero Content
        const { data: hero } = await supabase
          .from('homepage_sections')
          .select('*')
          .eq('section_id', 'hero')
          .single();
        
        if (hero) {
          const content = hero.content as any;
          setHeroContent({
            title: hero.title || heroContent.title,
            subtitle: hero.subtitle || heroContent.subtitle,
            name: content?.name || heroContent.name,
            bio: content?.bio || heroContent.bio
          });
        }

        // 2. Fetch Projects
        const { data: projData } = await supabase
          .from('projects')
          .select('*')
          .order('id', { ascending: true });
        
        if (projData && projData.length > 0) {
          setProjects(projData as any);
        }

        // 3. Fetch Skills
        const { data: skillData } = await supabase
          .from('skills')
          .select('*')
          .order('display_order', { ascending: true });
        
        if (skillData && skillData.length > 0) {
          setSkills(skillData as any);
        }

      } catch (err) {
        console.error('Koneksi Supabase gagal. Mengaktifkan fallback statis:', err);
      } finally {
        setLoading(false);
      }
    }

    logVisitor();
    loadCMSData();
  }, []);

  const filteredProjects = activeTab === 'all' 
    ? projects 
    : projects.filter(p => p.category === activeTab);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.email && formData.message) {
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
          setTimeout(() => {
            setFormSubmitted(false);
            setFormData({ name: '', email: '', message: '' });
          }, 5000);
        }
      } catch (err: any) {
        console.error('Kesalahan pengiriman form:', err);
        alert(`Gagal terhubung ke server Supabase: ${err.message || err.toString()}\n\nSilakan periksa apakah kredensial NEXT_PUBLIC_SUPABASE_URL dan KEY di .env.local atau di Vercel Dashboard sudah benar.`);
      }
    }
  };


  return (
    <div className="min-h-screen bg-zinc-950/20 text-zinc-100 font-sans selection:bg-cyan-500 selection:text-black relative">
      
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-8">
        
        {/* Navigation Bar */}
        <header className="flex justify-between items-center py-6 border-b border-zinc-900 mb-16">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-cyan-400 to-violet-600 flex items-center justify-center font-bold text-black shadow-lg shadow-cyan-500/20">
              K
            </div>
            <span className="font-semibold text-lg tracking-wide bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
              {heroContent.name}
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm text-zinc-400">
            <a href="#about" className="hover:text-cyan-400 transition-colors">Tentang Saya</a>
            <a href="#skills" className="hover:text-cyan-400 transition-colors">Keahlian</a>
            <a href="#projects" className="hover:text-cyan-400 transition-colors">Proyek</a>
            <a href="#contact" className="hover:text-cyan-400 transition-colors">Kontak</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link 
              href="/admin/login" 
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-cyan-400 hover:border-cyan-500/30 transition-all flex items-center justify-center"
              title="Akses CMS Admin"
            >
              <Lock className="h-4 w-4" />
            </Link>
            <a 
              href="#contact" 
              className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-medium hover:border-cyan-400/50 hover:text-cyan-400 transition-all shadow-sm"
            >
              Hubungi Saya
            </a>
          </div>
        </header>

        {/* Hero Section */}
        <section className="py-12 md:py-24 flex flex-col items-center text-center max-w-3xl mx-auto mb-24">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/80 border border-zinc-800 text-xs text-cyan-400 mb-6 backdrop-blur-md">
            <Sparkles className="h-3 w-3 animate-pulse" />
            <span>Tersedia untuk Proyek & Kolaborasi</span>
          </div>
          
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight mb-6 bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent leading-tight">
            {heroContent.title}
          </h1>
          
          <p className="text-zinc-400 text-lg sm:text-xl mb-10 max-w-2xl leading-relaxed">
            Halo! Saya <span className="text-cyan-400 font-medium">{heroContent.name}</span>, {heroContent.bio}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <a 
              href="#projects" 
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-black font-semibold shadow-lg shadow-cyan-500/25 transition-all flex items-center justify-center gap-2 group"
            >
              Lihat Portofolio
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </a>
            <a 
              href="https://github.com/azkiabenington" 
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 hover:border-zinc-700 font-medium transition-all flex items-center justify-center gap-2"
            >
              <Github className="h-4 w-4" />
              GitHub Saya
            </a>
          </div>
        </section>

        {/* Brand/Tech Slider Decoration */}
        <div className="w-full py-6 border-y border-zinc-900/60 bg-zinc-950/40 backdrop-blur-sm mb-32 flex justify-around items-center flex-wrap gap-6 text-zinc-650 text-sm font-semibold tracking-widest uppercase">
          <span>NEXT.JS</span>
          <span>•</span>
          <span>REACT</span>
          <span>•</span>
          <span>TAILWIND CSS</span>
          <span>•</span>
          <span>PYTHON</span>
          <span>•</span>
          <span>FASTAPI</span>
          <span>•</span>
          <span>POSTGRESQL</span>
        </div>

        {/* Grid About & Skills */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-32" id="about">
          
          {/* About Card */}
          <div className="lg:col-span-7 bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 backdrop-blur-md flex flex-col justify-between">
            <div>
              <div className="inline-flex p-3 rounded-2xl bg-cyan-950/50 border border-cyan-800/30 text-cyan-400 mb-6">
                <Briefcase className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold mb-4 text-white">Tentang Saya</h2>
              <p className="text-zinc-400 leading-relaxed mb-6">
                Saya adalah pengembang perangkat lunak yang berdedikasi untuk menciptakan kode yang bersih dan arsitektur aplikasi yang efisien. Memiliki ketertarikan tinggi pada integrasi sistem pihak ketiga, otomatisasi API, dan pemanfaatan Computer Vision untuk teknologi pintar (IoT) seperti License Plate Recognition.
              </p>
              <p className="text-zinc-400 leading-relaxed">
                Di setiap proyek, saya berusaha menyelaraskan visual yang memukau dengan logika backend yang kuat agar menghasilkan pengalaman pengguna yang premium dan responsif.
              </p>
            </div>
            
            <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-zinc-800/60 text-center sm:text-left">
              <div>
                <p className="text-2xl font-extrabold text-white">10+</p>
                <p className="text-xs text-zinc-500 mt-1 uppercase font-semibold">Proyek Selesai</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">99%</p>
                <p className="text-xs text-zinc-500 mt-1 uppercase font-semibold">Tingkat Kepuasan</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">24/7</p>
                <p className="text-xs text-zinc-500 mt-1 uppercase font-semibold">Komitmen Belajar</p>
              </div>
            </div>
          </div>

          {/* Skills Card */}
          <div className="lg:col-span-5 bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 backdrop-blur-md" id="skills">
            <div className="inline-flex p-3 rounded-2xl bg-violet-950/50 border border-violet-800/30 text-violet-400 mb-6">
              <Cpu className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold mb-6 text-white">Keahlian Utama</h2>
            
            <div className="space-y-6">
              {skills.map((s) => (
                <div key={s.id}>
                  <div className="flex justify-between items-center text-sm font-semibold mb-2">
                    <span className="text-zinc-300">{s.name}</span>
                    <span className="text-cyan-400">{s.proficiency_percent}%</span>
                  </div>
                  <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-cyan-400 to-violet-500 rounded-full transition-all duration-1000" 
                      style={{ width: `${s.proficiency_percent}%` }} 
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 mt-8">
              {['TypeScript', 'Git', 'Prisma', 'REST API', 'Figma', 'UI Design', 'PyQt'].map((s) => (
                <span key={s} className="px-3 py-1 rounded-lg bg-zinc-800/50 border border-zinc-700/50 text-zinc-450 text-xs font-medium">
                  {s}
                </span>
              ))}
            </div>
          </div>

        </div>

        {/* Portfolio / Projects Section */}
        <section className="py-12 mb-32" id="projects">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
            <div>
              <div className="inline-flex p-3 rounded-2xl bg-fuchsia-950/50 border border-fuchsia-800/30 text-fuchsia-400 mb-6">
                <Layers className="h-6 w-6" />
              </div>
              <h2 className="text-3xl font-bold text-white">Koleksi Proyek</h2>
              <p className="text-zinc-400 mt-2">Daftar produk, otomatisasi, dan sistem integrasi pilihan yang telah saya kembangkan.</p>
            </div>
            
            {/* Tabs */}
            <div className="flex bg-zinc-900 p-1.5 rounded-xl border border-zinc-800 text-sm font-medium self-stretch md:self-auto overflow-x-auto">
              {[
                { id: 'all', label: 'Semua' },
                { id: 'web', label: 'Web' },
                { id: 'automation', label: 'Otomatisasi API' },
                { id: 'iot', label: 'IoT/CV' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`px-4 py-2 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === t.id 
                      ? 'bg-zinc-800 text-cyan-400 shadow-sm' 
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Projects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredProjects.map((p) => (
              <div 
                key={p.id} 
                className="group relative bg-zinc-900/40 border border-zinc-800 hover:border-cyan-500/30 rounded-3xl p-8 transition-all duration-300 flex flex-col justify-between shadow-lg shadow-black/20 hover:shadow-cyan-500/5 hover:-translate-y-1"
              >
                <div>
                  <div className="flex justify-between items-start mb-6">
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 px-2.5 py-1 rounded-full bg-cyan-950/50 border border-cyan-800/20">
                      {p.category === 'web' ? 'Web App' : p.category === 'automation' ? 'API Integration' : 'IoT / Computer Vision'}
                    </span>
                    <div className="flex gap-2">
                      <a 
                        href={p.github_url} 
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
                        title="GitHub Code"
                      >
                        <Github className="h-4 w-4" />
                      </a>
                      {p.live_url !== '#' && (
                        <a 
                          href={p.live_url} 
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
                          title="Live Demo"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-bold mb-3 text-white group-hover:text-cyan-400 transition-colors">
                    {p.title}
                  </h3>
                  
                  <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                    {p.description}
                  </p>
                </div>
                
                <div className="flex flex-wrap gap-2 pt-4 border-t border-zinc-800/40">
                  {p.tech_stack.map((t) => (
                    <span key={t} className="px-2.5 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-semibold">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Section */}
        <section className="py-12 mb-16" id="contact">
          <div className="bg-gradient-to-b from-zinc-900/60 to-zinc-900/20 border border-zinc-800 rounded-3xl p-8 sm:p-12 relative overflow-hidden backdrop-blur-md">
            
            {/* Ambient Background in card */}
            <div className="absolute bottom-[-20%] right-[-10%] w-[300px] h-[300px] rounded-full bg-cyan-500/10 blur-[80px] pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
              
              {/* Info Column */}
              <div className="lg:col-span-5 flex flex-col justify-between">
                <div>
                  <div className="inline-flex p-3 rounded-2xl bg-cyan-950/50 border border-cyan-800/30 text-cyan-400 mb-6">
                    <Mail className="h-6 w-6" />
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-4">Mulai Kolaborasi</h2>
                  <p className="text-zinc-400 text-sm leading-relaxed mb-8">
                    Apakah Anda memiliki ide proyek luar biasa, butuh integrasi API sistem, atau sekadar ingin mendiskusikan peluang kerja sama? Hubungi saya kapan saja. Saya akan membalas secepat mungkin.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-4 text-zinc-300">
                    <div className="h-10 w-10 rounded-xl bg-zinc-800 flex items-center justify-center text-cyan-400">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs text-zinc-500">Kirim Email ke</p>
                      <a href="mailto:azkiabenington@gmail.com" className="text-sm font-medium hover:text-cyan-400 transition-colors">
                        azkiabenington@gmail.com
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-zinc-300">
                    <div className="h-10 w-10 rounded-xl bg-zinc-800 flex items-center justify-center text-cyan-400">
                      <Linkedin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs text-zinc-500">Koneksi Profesional</p>
                      <a href="https://linkedin.com/in/azkiabenington" target="_blank" rel="noopener noreferrer" className="text-sm font-medium hover:text-cyan-400 transition-colors">
                        linkedin.com/in/azkiabenington
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Column */}
              <div className="lg:col-span-7 bg-zinc-950/50 border border-zinc-800/80 rounded-2xl p-6 sm:p-8">
                {formSubmitted ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <div className="h-14 w-14 rounded-full bg-cyan-950 flex items-center justify-center text-cyan-400 mb-4 border border-cyan-800/30">
                      <CheckCircle2 className="h-8 w-8 animate-bounce" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">Pesan Berhasil Terkirim!</h3>
                    <p className="text-zinc-400 text-sm max-w-sm">
                      Terima kasih sudah menghubungi saya. Pesan Anda telah sukses disimpan ke basis data Supabase. Saya akan meninjau pesan Anda dan segera menghubungi Anda kembali.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div>
                      <label htmlFor="name" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Nama Lengkap</label>
                      <input 
                        type="text" 
                        id="name" 
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="Masukkan nama Anda" 
                        className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="email" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Alamat Email</label>
                      <input 
                        type="email" 
                        id="email" 
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        placeholder="contoh@domain.com" 
                        className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Pesan</label>
                      <textarea 
                        id="message" 
                        rows={4}
                        required
                        value={formData.message}
                        onChange={(e) => setFormData({...formData, message: e.target.value})}
                        placeholder="Tuliskan detail rencana proyek Anda di sini..." 
                        className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all resize-none"
                      />
                    </div>

                    <button 
                      type="submit" 
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-black font-bold text-sm tracking-wide transition-all shadow-md shadow-cyan-500/10 cursor-pointer"
                    >
                      Kirim Pesan
                    </button>
                  </form>
                )}
              </div>

            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 border-t border-zinc-900 flex flex-col sm:flex-row justify-between items-center text-xs text-zinc-500 gap-4">
          <p>© {new Date().getFullYear()} {heroContent.name}. Hak Cipta Dilindungi.</p>
          <div className="flex gap-6">
            <a href="https://github.com/azkiabenington" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-300 transition-colors">GitHub</a>
            <a href="https://linkedin.com/in/azkiabenington" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-300 transition-colors">LinkedIn</a>
          </div>
        </footer>

      </div>
    </div>
  );
}