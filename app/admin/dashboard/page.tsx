'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Briefcase, 
  Layers, 
  Mail, 
  Plus, 
  Save, 
  Trash2, 
  LogOut, 
  Sparkles, 
  LayoutDashboard, 
  FileText, 
  Settings, 
  Cpu, 
  Eye, 
  MessageSquare,
  Users,
  Compass,
  Check,
  Edit,
  Globe,
  Bell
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

interface Message {
  id: number;
  name: string;
  email: string;
  message: string;
  priority: 'low' | 'normal' | 'high';
  read: boolean;
  created_at: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [activeMenu, setActiveMenu] = useState<'overview' | 'homepage' | 'projects' | 'messages'>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Data States
  const [projects, setProjects] = useState<Project[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [heroData, setHeroData] = useState({ title: '', subtitle: '', name: '', bio: '' });
  const [recentVisitors, setRecentVisitors] = useState<any[]>([]);

  // Stats
  const [visitorCount, setVisitorCount] = useState(0);

  // Forms
  const [isSaving, setIsSaving] = useState(false);
  const [newProject, setNewProject] = useState({
    title: '',
    slug: '',
    description: '',
    tech: '',
    category: 'web' as const,
    github: '',
    live: ''
  });

  useEffect(() => {
    // Auth Guard
    const token = localStorage.getItem('admin_token');
    async function checkSession() {
      const isMock = !process.env.NEXT_PUBLIC_SUPABASE_URL || 
                     process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id');
      
      if (isMock) {
        if (!token) {
          router.push('/admin/login');
        } else {
          setIsLoading(false);
        }
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/admin/login');
      } else {
        setIsLoading(false);
      }
    }

    checkSession();
  }, [router]);

  // Load CMS Data
  useEffect(() => {
    if (isLoading) return;
    
    async function loadData() {
      try {
        const isMock = !process.env.NEXT_PUBLIC_SUPABASE_URL || 
                       process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id');

        if (isMock) {
          // Mock data initialization
          setProjects([
            { id: 1, slug: 'outline-bridge', title: 'Outline & Linear API Bridge', description: 'Integrasi API dokumen Outline ke Linear.', tech_stack: ['Python', 'FastAPI'], category: 'automation', github_url: '#', live_url: '#' },
            { id: 2, slug: 'three-button-lpr', title: 'Three-Button LPR', description: 'Smart parking LPR dengan interface 3 tombol.', tech_stack: ['Python', 'OpenCV'], category: 'iot', github_url: '#', live_url: '#' }
          ]);
          setMessages([
            { id: 1, name: 'Budi Santoso', email: 'budi@gmail.com', message: 'Sistem LPR-nya sangat menarik! Apakah bisa dikustomisasi?', priority: 'high', read: false, created_at: new Date().toISOString() }
          ]);
          setHeroData({
            title: 'Membangun Solusi Digital & Integrasi Cerdas',
            subtitle: 'Full-Stack Developer & Automation Architect',
            name: 'Khoirul Azkia',
            bio: 'Halo! Saya Khoirul Azkia, seorang Full-Stack Developer yang fokus pada pembuatan aplikasi web modern berbasis React/Next.js serta sistem integrasi API.'
          });
          setVisitorCount(24);
          setRecentVisitors([
            { id: 1, ip_address: '182.253.51.109', path: '/', user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', created_at: new Date().toISOString() }
          ]);
          return;
        }

        // Fetch Homepage Hero Section
        const { data: hero } = await supabase.from('homepage_sections').select('*').eq('section_id', 'hero').single();
        if (hero) {
          const content = hero.content as any;
          setHeroData({
            title: hero.title || '',
            subtitle: hero.subtitle || '',
            name: content?.name || '',
            bio: content?.bio || ''
          });
        }

        // Fetch Projects
        const { data: projData } = await supabase.from('projects').select('*').order('id', { ascending: true });
        if (projData) setProjects(projData as any);

        // Fetch Messages
        const { data: msgData } = await supabase.from('contact_messages').select('*').order('id', { ascending: false });
        if (msgData) setMessages(msgData as any);

        // Fetch real Visitor Logs count
        const { count: realCount, error: countError } = await supabase
          .from('visitor_logs')
          .select('*', { count: 'exact', head: true });
        if (!countError && realCount !== null) {
          setVisitorCount(realCount);
        }

        // Fetch 10 most recent visitor logs
        const { data: logsData } = await supabase
          .from('visitor_logs')
          .select('*')
          .order('id', { ascending: false })
          .limit(10);
        if (logsData) {
          setRecentVisitors(logsData);
        }

      } catch (err) {
        console.error('Gagal mengambil data CMS:', err);
      }
    }

    loadData();
  }, [isLoading]);

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    supabase.auth.signOut();
    router.push('/admin/login');
  };

  // 1. Save Homepage Section
  const handleSaveHomepage = async () => {
    setIsSaving(true);
    try {
      const isMock = !process.env.NEXT_PUBLIC_SUPABASE_URL || 
                     process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id');

      if (!isMock) {
        const { error } = await supabase
          .from('homepage_sections')
          .upsert({
            section_id: 'hero',
            title: heroData.title,
            subtitle: heroData.subtitle,
            content: { name: heroData.name, bio: heroData.bio }
          });
        if (error) throw error;
      }
      alert('Halaman Beranda berhasil diperbarui secara realtime!');
    } catch (err: any) {
      alert('Gagal menyimpan: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // 2. Add Project CRUD
  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.title || !newProject.slug) return;

    try {
      const isMock = !process.env.NEXT_PUBLIC_SUPABASE_URL || 
                     process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id');

      const techStackArray = newProject.tech.split(',').map(s => s.trim()).filter(Boolean);

      if (isMock) {
        const mockNew = {
          id: Date.now(),
          slug: newProject.slug,
          title: newProject.title,
          description: newProject.description,
          tech_stack: techStackArray,
          category: newProject.category,
          github_url: newProject.github || '#',
          live_url: newProject.live || '#'
        };
        setProjects([...projects, mockNew]);
      } else {
        const { error } = await supabase
          .from('projects')
          .insert([
            {
              slug: newProject.slug,
              title: newProject.title,
              description: newProject.description,
              tech_stack: techStackArray,
              category: newProject.category,
              github_url: newProject.github || '#',
              live_url: newProject.live || '#'
            }
          ]);
        if (error) throw error;
        
        // Refresh Projects
        const { data } = await supabase.from('projects').select('*').order('id', { ascending: true });
        if (data) setProjects(data as any);
      }

      setNewProject({ title: '', slug: '', description: '', tech: '', category: 'web', github: '', live: '' });
      alert('Proyek berhasil ditambahkan!');
    } catch (err: any) {
      alert('Gagal menambahkan proyek: ' + err.message);
    }
  };

  // Delete Project CRUD
  const handleDeleteProject = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus proyek ini?')) return;

    try {
      const isMock = !process.env.NEXT_PUBLIC_SUPABASE_URL || 
                     process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id');

      if (isMock) {
        setProjects(projects.filter(p => p.id !== id));
      } else {
        const { error } = await supabase.from('projects').delete().eq('id', id);
        if (error) throw error;
        setProjects(projects.filter(p => p.id !== id));
      }
      alert('Proyek terhapus!');
    } catch (err: any) {
      alert('Gagal menghapus: ' + err.message);
    }
  };

  // Toggle Message read status
  const handleToggleReadMessage = async (id: number, currentRead: boolean) => {
    try {
      const isMock = !process.env.NEXT_PUBLIC_SUPABASE_URL || 
                     process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id');

      if (isMock) {
        setMessages(messages.map(m => m.id === id ? { ...m, read: !currentRead } : m));
      } else {
        const { error } = await supabase
          .from('contact_messages')
          .update({ read: !currentRead })
          .eq('id', id);
        if (error) throw error;
        setMessages(messages.map(m => m.id === id ? { ...m, read: !currentRead } : m));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-400">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
          <p className="text-sm font-medium tracking-wide">Mengamankan Dashboard CMS...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-zinc-950 text-zinc-100 font-sans">
      
      {/* 1. COLLAPSIBLE CMS SIDEBAR */}
      <aside className={`bg-zinc-900 border-r border-zinc-800 transition-all duration-300 flex flex-col justify-between ${sidebarCollapsed ? 'w-20' : 'w-64'}`}>
        <div>
          {/* Brand Logo */}
          <div className="flex items-center gap-3 p-6 border-b border-zinc-800/80">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-cyan-400 to-violet-600 flex items-center justify-center font-bold text-black shadow-lg">
              K
            </div>
            {!sidebarCollapsed && (
              <span className="font-semibold text-sm tracking-wide bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
                CMS Panel
              </span>
            )}
          </div>

          {/* Collapsible Trigger */}
          <div className="px-4 py-3">
            <button 
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="w-full py-1.5 rounded-lg bg-zinc-950/40 hover:bg-zinc-800 border border-zinc-800/60 text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition-all"
            >
              {sidebarCollapsed ? '▶' : '◀ Kolaps'}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 py-4 space-y-1.5">
            {[
              { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
              { id: 'homepage', label: 'Edit Beranda', icon: Edit },
              { id: 'projects', label: 'Proyek CMS', icon: Briefcase },
              { id: 'messages', label: 'Pesan Masuk', icon: MessageSquare, badge: messages.filter(m => !m.read).length }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveMenu(item.id as any)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    activeMenu === item.id 
                      ? 'bg-gradient-to-r from-cyan-500/10 to-transparent border-l-2 border-cyan-400 text-cyan-400' 
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    {!sidebarCollapsed && <span>{item.label}</span>}
                  </div>
                  {!sidebarCollapsed && item.badge !== undefined && item.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-800/40 text-[10px] font-bold text-cyan-400">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Footer Panel */}
        <div className="p-4 border-t border-zinc-800/80 space-y-3">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400 uppercase">
                KA
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-zinc-300 truncate">Azkia Khoirul</p>
                <p className="text-[10px] text-zinc-500 truncate">Administrator</p>
              </div>
            </div>
          )}
          <button 
            onClick={handleLogout}
            className="w-full py-2 rounded-xl bg-zinc-950 hover:bg-rose-950/30 border border-zinc-850 hover:border-rose-900/40 text-xs font-semibold text-zinc-400 hover:text-rose-400 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            {!sidebarCollapsed && <span>Keluar Panel</span>}
          </button>
        </div>
      </aside>

      {/* Main CMS Display area */}
      <main className="flex-1 overflow-y-auto p-6 md:p-10 relative z-10 max-w-5xl">
        
        {/* Top bar header */}
        <header className="flex justify-between items-center pb-6 border-b border-zinc-900 mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white capitalize">
              Panel {activeMenu === 'overview' ? 'Ringkasan' : activeMenu === 'homepage' ? 'Edit Beranda' : activeMenu === 'projects' ? 'Proyek' : 'Pesan'}
            </h1>
            <p className="text-xs text-zinc-500 mt-1">Kelola konten dan infrastruktur server secara terpusat.</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setActiveMenu('messages')}
              className="relative p-1.5 hover:bg-zinc-800 rounded-xl transition-all cursor-pointer border border-transparent focus:outline-none"
              title="Lihat Pesan Masuk"
            >
              <Bell className="h-5 w-5 text-zinc-500 hover:text-zinc-350" />
              {messages.filter(m => !m.read).length > 0 && (
                <div className="absolute top-1 right-1 h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              )}
            </button>
          </div>
        </header>

        {/* ringkasan panel */}
        {activeMenu === 'overview' && (
          <div className="space-y-8">
            {/* STATS TILES GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              
              {/* Tile 1 */}
              <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 flex justify-between items-start shadow-sm">
                <div>
                  <p className="text-xs font-semibold text-zinc-500 uppercase">Halaman Dikunjungi</p>
                  <p className="text-3xl font-extrabold text-white mt-2">{visitorCount}</p>
                  <p className="text-[10px] text-emerald-400 mt-1">▲ 14% dari minggu lalu</p>
                </div>
                <div className="p-3 rounded-xl bg-cyan-950/60 border border-cyan-800/30 text-cyan-400">
                  <Users className="h-5 w-5" />
                </div>
              </div>

              {/* Tile 2 */}
              <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 flex justify-between items-start shadow-sm">
                <div>
                  <p className="text-xs font-semibold text-zinc-500 uppercase">Jumlah Proyek</p>
                  <p className="text-3xl font-extrabold text-white mt-2">{projects.length}</p>
                  <p className="text-[10px] text-zinc-500 mt-1">Dinamis dari Supabase</p>
                </div>
                <div className="p-3 rounded-xl bg-violet-950/60 border border-violet-800/30 text-violet-400">
                  <Briefcase className="h-5 w-5" />
                </div>
              </div>

              {/* Tile 3 */}
              <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 flex justify-between items-start shadow-sm">
                <div>
                  <p className="text-xs font-semibold text-zinc-500 uppercase">Pesan Masuk Baru</p>
                  <p className="text-3xl font-extrabold text-white mt-2">{messages.filter(m => !m.read).length}</p>
                  <p className="text-[10px] text-cyan-400 mt-1">Butuh review segera</p>
                </div>
                <div className="p-3 rounded-xl bg-fuchsia-950/60 border border-fuchsia-800/30 text-fuchsia-400">
                  <MessageSquare className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* REALTIME TRAFFIC MONITOR */}
            <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 backdrop-blur-md">
              <h2 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
                <Globe className="h-5 w-5 text-cyan-400" />
                Pemantauan Pengunjung Realtime
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-zinc-400">
                  <thead className="bg-zinc-900 text-zinc-500 font-semibold text-xs uppercase border-b border-zinc-800">
                    <tr>
                      <th className="py-3 px-4">Alamat IP</th>
                      <th className="py-3 px-4">Jalur URL</th>
                      <th className="py-3 px-4">Perangkat / Browser</th>
                      <th className="py-3 px-4 text-right">Waktu Kunjungan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {recentVisitors.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-xs text-zinc-500 italic">
                          Belum ada catatan aktivitas pengunjung di database.
                        </td>
                      </tr>
                    ) : (
                      recentVisitors.map((v) => (
                        <tr key={v.id}>
                          <td className="py-3.5 px-4 font-medium text-zinc-300 truncate max-w-[120px]">{v.ip_address || 'Anonim'}</td>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] text-cyan-400 font-mono">
                              {v.path}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 truncate max-w-[200px] text-xs text-zinc-500" title={v.user_agent}>
                            {v.user_agent || 'Perangkat tidak dikenal'}
                          </td>
                          <td className="py-3.5 px-4 text-right text-xs text-zinc-400">
                            {new Date(v.created_at).toLocaleTimeString('id-ID')}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* edit homepage panel */}
        {activeMenu === 'homepage' && (
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 sm:p-8 backdrop-blur-md space-y-6">
            <h2 className="text-xl font-bold mb-4 text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-cyan-400" />
              Inline Live Editor (Beranda)
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Nama Lengkap Pemilik</label>
                <input 
                  type="text" 
                  value={heroData.name}
                  onChange={(e) => setHeroData({ ...heroData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Subjudul (Pekerjaan)</label>
                <input 
                  type="text" 
                  value={heroData.subtitle}
                  onChange={(e) => setHeroData({ ...heroData, subtitle: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-855 text-sm focus:outline-none focus:border-cyan-500/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Judul Utama Hero (Aesthetic Title)</label>
              <input 
                type="text" 
                value={heroData.title}
                onChange={(e) => setHeroData({ ...heroData, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-855 text-sm focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Biografi Pendek Hero</label>
              <textarea 
                rows={4}
                value={heroData.bio}
                onChange={(e) => setHeroData({ ...heroData, bio: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-855 text-sm focus:outline-none focus:border-cyan-500/50 resize-none"
              />
            </div>

            <button
              onClick={handleSaveHomepage}
              disabled={isSaving}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-black font-bold text-sm tracking-wide flex items-center gap-2 hover:from-cyan-400 hover:to-violet-500 transition-all cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {isSaving ? 'Menyimpan...' : 'Perbarui Beranda Realtime'}
            </button>
          </div>
        )}

        {/* projects panel (CRUD) */}
        {activeMenu === 'projects' && (
          <div className="space-y-8">
            {/* Add Project Form */}
            <form onSubmit={handleAddProject} className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 backdrop-blur-md space-y-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-2">
                <Plus className="h-5 w-5 text-cyan-400" />
                Tambah Proyek Baru
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Judul Proyek</label>
                  <input 
                    type="text" 
                    required
                    value={newProject.title}
                    onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                    placeholder="Contoh: LPR Integration"
                    className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Slug Proyek (Tanpa Spasi)</label>
                  <input 
                    type="text" 
                    required
                    value={newProject.slug}
                    onChange={(e) => setNewProject({ ...newProject, slug: e.target.value })}
                    placeholder="lpr-integration"
                    className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Deskripsi Pendek</label>
                <input 
                  type="text" 
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  placeholder="Deskripsi singkat proyek Anda"
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Kategori</label>
                  <select 
                    value={newProject.category}
                    onChange={(e) => setNewProject({ ...newProject, category: e.target.value as any })}
                    className="w-full px-4 py-3.5 rounded-xl bg-zinc-900 border border-zinc-850 text-sm focus:outline-none focus:border-cyan-500/50"
                  >
                    <option value="web">Web App</option>
                    <option value="automation">API Integration</option>
                    <option value="iot">IoT / Computer Vision</option>
                    <option value="other">Lainnya</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Tech Stack (Pisahkan dengan koma)</label>
                  <input 
                    type="text" 
                    value={newProject.tech}
                    onChange={(e) => setNewProject({ ...newProject, tech: e.target.value })}
                    placeholder="Python, OpenCV, PyQt5"
                    className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">GitHub URL</label>
                  <input 
                    type="text" 
                    value={newProject.github}
                    onChange={(e) => setNewProject({ ...newProject, github: e.target.value })}
                    placeholder="https://github.com/..."
                    className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Live Demo URL</label>
                  <input 
                    type="text" 
                    value={newProject.live}
                    onChange={(e) => setNewProject({ ...newProject, live: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-sm tracking-wide flex items-center gap-2 transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Tambah Proyek
              </button>
            </form>

            {/* List of existing projects */}
            <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 backdrop-blur-md">
              <h2 className="text-lg font-bold text-white mb-6">Daftar Proyek CMS Terpasang</h2>
              <div className="space-y-4">
                {projects.map((p) => (
                  <div key={p.id} className="flex justify-between items-center p-4 rounded-2xl bg-zinc-900 border border-zinc-850">
                    <div>
                      <h3 className="font-bold text-white text-sm">{p.title}</h3>
                      <p className="text-xs text-zinc-500 mt-1">{p.description}</p>
                      <div className="flex gap-1.5 mt-2">
                        {p.tech_stack.map((t) => (
                          <span key={t} className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[10px] text-zinc-400 font-semibold">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDeleteProject(p.id)}
                      className="p-2.5 rounded-xl bg-rose-950/20 border border-rose-900/30 text-rose-500 hover:bg-rose-900 hover:text-white transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* messages panel */}
        {activeMenu === 'messages' && (
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 backdrop-blur-md">
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-cyan-400" />
              Kotak Pesan Masuk
            </h2>
            <div className="space-y-4">
              {messages.map((m) => (
                <div 
                  key={m.id} 
                  className={`p-6 rounded-2xl border transition-all ${
                    m.read ? 'bg-zinc-900/40 border-zinc-850' : 'bg-zinc-900 border-cyan-500/20 shadow-lg shadow-cyan-500/[0.02]'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-white text-sm flex items-center gap-2">
                        {m.name}
                        {!m.read && (
                          <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-800 text-[9px] font-bold text-cyan-400 animate-pulse">
                            BARU
                          </span>
                        )}
                        {m.priority === 'high' && (
                          <span className="px-2 py-0.5 rounded bg-rose-950 border border-rose-800 text-[9px] font-bold text-rose-400">
                            PENTING
                          </span>
                        )}
                      </h3>
                      <a href={`mailto:${m.email}`} className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors mt-0.5 block">
                        {m.email}
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleToggleReadMessage(m.id, m.read)}
                        className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                          m.read 
                            ? 'bg-zinc-950 text-zinc-500 border-zinc-850 hover:text-zinc-300' 
                            : 'bg-cyan-950 text-cyan-400 border-cyan-800/40 hover:bg-cyan-900'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        {m.read ? 'Belum Dibaca' : 'Tandai Dibaca'}
                      </button>
                    </div>
                  </div>
                  <p className="text-zinc-400 text-sm leading-relaxed pl-1.5 border-l-2 border-zinc-800">
                    {m.message}
                  </p>
                  <p className="text-[10px] text-zinc-600 mt-4 text-right">
                    Diterima pada: {new Date(m.created_at).toLocaleString('id-ID')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
