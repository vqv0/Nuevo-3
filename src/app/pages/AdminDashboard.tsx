import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { auth } from '../utils/auth';
import { postsStore } from '../utils/posts';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import {
  ShieldCheck, Users, FileText, MessageSquare, LogOut,
  Ban, UserCheck, Trash2, Search, AlertTriangle, CheckCircle2,
  XCircle, BarChart2, Activity, TrendingUp, Eye
} from 'lucide-react';
import { PostData } from '../components/Post';

type Tab = 'users' | 'reports' | 'posts' | 'messages';

type ReportStatus = 'pending' | 'resolved' | 'ignored';

// Mock reports data
const INITIAL_REPORTS: {
  id: string;
  reporter: string;
  target: string;
  reason: string;
  timestamp: string;
  status: ReportStatus;
}[] = [
  { id: 'r1', reporter: 'Carlos Rodríguez', target: 'Usuario123', reason: 'Spam', timestamp: 'Hace 10 min', status: 'pending' },
  { id: 'r2', reporter: 'Elena Smith', target: 'TrollAccount', reason: 'Contenido inapropiado', timestamp: 'Hace 30 min', status: 'pending' },
  { id: 'r3', reporter: 'Ana López', target: 'BotFarm88', reason: 'Bot / Cuenta falsa', timestamp: 'Hace 1 hora', status: 'pending' },
  { id: 'r4', reporter: 'Pedro García', target: 'SpamPost99', reason: 'Publicidad no deseada', timestamp: 'Hace 2 horas', status: 'resolved' },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('users');
  const [users, setUsers] = useState<any[]>([]);
  const [posts, setPosts] = useState<PostData[]>([]);
  const [reports, setReports] = useState<typeof INITIAL_REPORTS>(INITIAL_REPORTS);
  const [userSearch, setUserSearch] = useState('');
  const [postSearch, setPostSearch] = useState('');

  useEffect(() => {
    if (!auth.isAdmin()) { navigate('/admin/login'); return; }
    refreshData();
  }, [navigate]);

  const refreshData = () => {
    setUsers(auth.getAllUsers());
    setPosts(postsStore.getAll());
  };

  const handleLogout = () => {
    auth.adminLogout();
    toast('Sesión de administrador cerrada');
    navigate('/admin/login');
  };

  const handleBan = (email: string, name: string, isBanned: boolean) => {
    if (isBanned) {
      auth.unbanUser(email);
      toast.success(`${name} ha sido desbaneado`);
    } else {
      auth.banUser(email);
      toast.error(`${name} ha sido baneado`);
    }
    setUsers(auth.getAllUsers());
  };

  const handleDeletePost = (postId: string) => {
    postsStore.delete(postId);
    setPosts(postsStore.getAll());
    toast.success('Publicación eliminada');
  };

  const handleReportAction = (reportId: string, action: 'resolved' | 'ignored') => {
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: action } : r));
    toast.success(action === 'resolved' ? 'Reporte resuelto' : 'Reporte ignorado');
  };

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredPosts = posts.filter(p =>
    p.content?.toLowerCase().includes(postSearch.toLowerCase()) ||
    p.author?.toLowerCase().includes(postSearch.toLowerCase())
  );

  const stats = {
    users: users.length,
    posts: posts.length,
    reports: reports.filter(r => r.status === 'pending').length,
    banned: users.filter((u: any) => u.banned).length,
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'users', label: 'Usuarios', icon: <Users className="w-4 h-4" />, count: stats.users },
    { id: 'reports', label: 'Reportes', icon: <AlertTriangle className="w-4 h-4" />, count: stats.reports },
    { id: 'posts', label: 'Publicaciones', icon: <FileText className="w-4 h-4" />, count: stats.posts },
    { id: 'messages', label: 'Mensajes', icon: <MessageSquare className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#080C14] text-slate-900 dark:text-white transition-colors duration-500">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-[#080C14]/90 backdrop-blur-xl border-b border-slate-200 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-900/30">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-black text-slate-900 dark:text-white text-sm tracking-tight">Nexly Admin</h1>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Panel de Control</p>
            </div>
          </div>
          <Button
            onClick={handleLogout}
            variant="ghost"
            size="sm"
            className="text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 rounded-xl gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Cerrar sesión</span>
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Usuarios', value: stats.users, icon: <Users className="w-5 h-5" />, color: 'indigo' },
            { label: 'Publicaciones', value: stats.posts, icon: <FileText className="w-5 h-5" />, color: 'emerald' },
            { label: 'Reportes pendientes', value: stats.reports, icon: <AlertTriangle className="w-5 h-5" />, color: 'amber' },
            { label: 'Baneados', value: stats.banned, icon: <Ban className="w-5 h-5" />, color: 'red' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl p-5 hover:border-${stat.color}-500/30 transition-all group shadow-sm`}
            >
              <div className={`w-10 h-10 rounded-xl bg-${stat.color}-500/10 flex items-center justify-center text-${stat.color}-600 dark:text-${stat.color}-400 mb-3 group-hover:scale-110 transition-transform`}>
                {stat.icon}
              </div>
              <p className="text-2xl font-black text-slate-900 dark:text-white">{stat.value}</p>
              <p className="text-xs text-slate-500 font-bold mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-[2rem] overflow-hidden shadow-sm">
          <div className="flex border-b border-slate-200 dark:border-white/5 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-bold   whitespace-nowrap transition-all relative ${
                  activeTab === tab.id
                    ? 'text-white'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.count !== undefined && (
                  <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-black ${
                    activeTab === tab.id
                      ? 'bg-red-500/20 text-red-600 dark:text-red-400'
                      : 'bg-slate-100 dark:bg-white/10 text-slate-500'
                  }`}>
                    {tab.count}
                  </span>
                )}
                {activeTab === tab.id && (
                  <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-red-500 to-orange-500" />
                )}
              </button>
            ))}
          </div>

          <div className="p-6">
            <AnimatePresence mode="wait">

              {/* ── USERS TAB ── */}
              {activeTab === 'users' && (
                <motion.div key="users" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <Input
                      placeholder="Buscar usuario..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="pl-9 bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-600 rounded-xl h-11"
                    />
                  </div>

                  {filteredUsers.length === 0 ? (
                    <div className="text-center py-16 text-slate-600">
                      <Users className="w-10 h-10 mx-auto mb-3 opacity-50" />
                      <p className="font-bold">No hay usuarios registrados aún</p>
                      <p className="text-sm mt-1">Los usuarios aparecerán aquí una vez que se registren</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredUsers.map((user: any) => (
                        <div key={user.email} className="flex items-center gap-4 p-4 bg-white dark:bg-white/[0.03] hover:bg-slate-50 dark:hover:bg-white/[0.06] rounded-2xl border border-slate-200 dark:border-white/5 transition-all group shadow-sm">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-black text-sm overflow-hidden flex-shrink-0">
                            {user.avatar ? (
                              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                            ) : (
                              user.name?.charAt(0).toUpperCase()
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{user.name}</p>
                              {user.banned && (
                                <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-[10px] font-black uppercase tracking-widest rounded-full">Baneado</span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 truncate">{user.email}</p>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => handleBan(user.email, user.name, user.banned)}
                            className={`rounded-xl text-xs font-bold gap-1.5 opacity-0 group-hover:opacity-100 transition-all ${
                              user.banned
                                ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'
                                : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20'
                            }`}
                          >
                            {user.banned ? <><UserCheck className="w-3.5 h-3.5" /> Desbanear</> : <><Ban className="w-3.5 h-3.5" /> Banear</>}
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── REPORTS TAB ── */}
              {activeTab === 'reports' && (
                <motion.div key="reports" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                  {reports.map((report) => (
                    <div key={report.id} className="p-4 bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl space-y-3 shadow-sm">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                            report.status === 'pending' ? 'bg-amber-500/10' :
                            report.status === 'resolved' ? 'bg-emerald-500/10' : 'bg-slate-500/10'
                          }`}>
                            {report.status === 'pending' && <AlertTriangle className="w-4 h-4 text-amber-400" />}
                            {report.status === 'resolved' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                            {report.status === 'ignored' && <XCircle className="w-4 h-4 text-slate-500" />}
                          </div>
                          <div>
                            <p className="font-bold text-sm text-slate-900 dark:text-white">
                              <span className="text-slate-500 dark:text-slate-400">Reporte de</span> {report.reporter}
                            </p>
                            <p className="text-xs text-slate-500">{report.timestamp}</p>
                          </div>
                        </div>
                        <span className={`text-[10px] px-2 py-1 rounded-full font-black uppercase tracking-widest ${
                          report.status === 'pending' ? 'bg-amber-500/10 text-amber-400' :
                          report.status === 'resolved' ? 'bg-emerald-500/10 text-emerald-400' :
                          'bg-slate-500/10 text-slate-500'
                        }`}>
                          {report.status === 'pending' ? 'Pendiente' : report.status === 'resolved' ? 'Resuelto' : 'Ignorado'}
                        </span>
                      </div>
                      <div className="ml-12 bg-slate-50 dark:bg-white/5 rounded-xl p-3 space-y-1 border border-slate-100 dark:border-transparent">
                        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Cuenta reportada</p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{report.target}</p>
                        <p className="text-xs text-slate-500">Motivo: {report.reason}</p>
                      </div>
                      {report.status === 'pending' && (
                        <div className="ml-12 flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleReportAction(report.id, 'resolved')}
                            className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold gap-1.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Resolver
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleReportAction(report.id, 'ignored')}
                            className="bg-slate-500/10 hover:bg-slate-500/20 text-slate-400 border border-slate-500/20 rounded-xl text-xs font-bold gap-1.5"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Ignorar
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </motion.div>
              )}

              {/* ── POSTS TAB ── */}
              {activeTab === 'posts' && (
                <motion.div key="posts" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <Input
                      placeholder="Buscar publicación o autor..."
                      value={postSearch}
                      onChange={(e) => setPostSearch(e.target.value)}
                      className="pl-9 bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-600 rounded-xl h-11"
                    />
                  </div>

                  {filteredPosts.length === 0 ? (
                    <div className="text-center py-16 text-slate-600">
                      <FileText className="w-10 h-10 mx-auto mb-3 opacity-50" />
                      <p className="font-bold">No hay publicaciones</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredPosts.map((post) => (
                        <div key={post.id} className="flex items-start gap-4 p-4 bg-white dark:bg-white/[0.03] hover:bg-slate-50 dark:hover:bg-white/[0.06] rounded-2xl border border-slate-200 dark:border-white/5 transition-all group shadow-sm">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 overflow-hidden flex-shrink-0">
                            {post.avatar ? (
                              <img src={post.avatar} alt={post.author} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center font-black text-sm">
                                {post.author?.charAt(0)}
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-bold text-sm text-slate-900 dark:text-white">{post.author}</p>
                              <span className="text-[10px] text-slate-500 dark:text-slate-600">{post.timestamp}</span>
                            </div>
                            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{post.content}</p>
                            {post.media && (
                              <span className="inline-flex items-center gap-1 mt-1 text-[10px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full font-bold">
                                <Eye className="w-3 h-3" /> Tiene {post.media.type === 'image' ? 'imagen' : 'video'}
                              </span>
                            )}
                          </div>
                          <Button
                            size="sm"
                            onClick={() => handleDeletePost(post.id)}
                            className="opacity-0 group-hover:opacity-100 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl text-xs font-bold gap-1.5 transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Eliminar
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── MESSAGES TAB ── */}
              {activeTab === 'messages' && (
                <motion.div key="messages" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                  {/* Stats cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { label: 'Mensajes totales', value: '1,284', icon: <MessageSquare className="w-5 h-5 text-indigo-400" />, sub: '+12% esta semana' },
                      { label: 'Usuarios activos hoy', value: String(Math.max(users.length, 2)), icon: <Activity className="w-5 h-5 text-emerald-400" />, sub: 'tiempo real' },
                      { label: 'Tendencia', value: '↑ Alta', icon: <TrendingUp className="w-5 h-5 text-amber-400" />, sub: 'vs. ayer' },
                    ].map((s) => (
                      <div key={s.label} className="bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-3">
                          {s.icon}
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{s.label}</p>
                        </div>
                        <p className="text-2xl font-black text-slate-900 dark:text-white">{s.value}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-600 mt-1">{s.sub}</p>
                      </div>
                    ))}
                  </div>

                  {/* System log */}
                  <div className="bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                      <BarChart2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">Registro del sistema</h3>
                    </div>
                    <div className="space-y-2 font-mono text-xs">
                      {[
                        { time: '08:54', type: 'INFO', msg: 'Admin panel accessed' },
                        { time: '08:52', type: 'WARN', msg: `${stats.reports} pending reports detected` },
                        { time: '08:40', type: 'INFO', msg: `${stats.posts} posts in postsStore` },
                        { time: '08:35', type: 'INFO', msg: `${stats.users} registered users` },
                        { time: '08:00', type: 'INFO', msg: 'System started · Nexly v2.0' },
                      ].map((log, i) => (
                        <div key={i} className="flex items-start gap-3 py-2 border-b border-slate-100 dark:border-white/5 last:border-0">
                          <span className="text-slate-400 dark:text-slate-600 w-10 flex-shrink-0">{log.time}</span>
                          <span className={`w-10 flex-shrink-0 font-black ${log.type === 'WARN' ? 'text-amber-600 dark:text-amber-500' : 'text-emerald-600 dark:text-emerald-500'}`}>{log.type}</span>
                          <span className="text-slate-600 dark:text-slate-400">{log.msg}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
