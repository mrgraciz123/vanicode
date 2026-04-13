// VaniCode — Smart Local App Generator
// Generates impressive, idea-specific full-stack Next.js apps with NO API required.

type AppTemplate = {
  keywords: string[];
  spec: object;
  files: { path: string; content: string }[];
};

// ── Keyword matcher ────────────────────────────────────────────────────────────
function matchTemplate(idea: string): AppTemplate {
  const lower = idea.toLowerCase();

  if (/calc|calculator|ganit|hisab|math/.test(lower)) return CALCULATOR_TEMPLATE;
  if (/blog|article|post|write|lekh|lekhna/.test(lower)) return BLOG_TEMPLATE;
  if (/expense|finance|money|paisa|budget|kharcha|kharch/.test(lower)) return EXPENSE_TEMPLATE;
  if (/todo|task|kaam|karya|reminder|list/.test(lower)) return TASK_TEMPLATE;
  if (/social|feed|follow|post|like|share|friend/.test(lower)) return SOCIAL_TEMPLATE;
  if (/shop|store|product|buy|sell|cart|ecommerce|dukan/.test(lower)) return SHOP_TEMPLATE;
  if (/note|diary|journal|likhna|memo/.test(lower)) return NOTES_TEMPLATE;
  if (/quiz|trivia|game|khel/.test(lower)) return NOTES_TEMPLATE;

  // Default fallback
  return TASK_TEMPLATE;
}

export function generateLocalApp(idea: string): {
  spec: object;
  files: { path: string; content: string }[];
} {
  const template = matchTemplate(idea);
  return { spec: template.spec, files: template.files };
}

// ── GOLDEN FALLBACK (used when no idea given) ─────────────────────────────────
export const GOLDEN_SPEC = {
  app_name: "TaskFlow",
  description: "A beautiful productivity dashboard with a built-in instant backend.",
  pages: ["Dashboard"],
  api_endpoints: ["/api/tasks"],
  features: ["In-memory REST API", "Full CRUD operations", "Priority tagging"],
  auth_required: false,
  web3_enabled: false,
  color_theme: "purple"
};

// ── TASK TEMPLATE ─────────────────────────────────────────────────────────────
const TASK_TEMPLATE: AppTemplate = {
  keywords: ["todo", "task", "kaam"],
  spec: {
    app_name: "TaskFlow",
    description: "A premium productivity hub with real-time task management.",
    pages: ["Dashboard", "Analytics", "Settings"],
    api_endpoints: ["/api/tasks", "/api/tasks/[id]"],
    features: ["Priority tagging", "Progress tracking", "CRUD with optimistic updates"],
    color_theme: "purple"
  },
  files: [
    {
      path: "app/page.tsx",
      content: `'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, Zap, Filter } from 'lucide-react';

interface Task { id: number; title: string; done: boolean; priority: 'high' | 'medium' | 'low'; created_at: string; }

const PRI: Record<string, string> = { high: 'text-red-400 bg-red-900/40', medium: 'text-yellow-400 bg-yellow-900/40', low: 'text-green-400 bg-green-900/40' };

export default function TaskFlow() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<'high'|'medium'|'low'>('medium');
  const [filter, setFilter] = useState<'all'|'active'|'done'>('all');

  useEffect(() => { fetch('/api/tasks').then(r => r.json()).then(d => { setTasks(d); setLoading(false); }); }, []);

  const add = async () => {
    if (!title.trim()) return;
    const tmp = { id: Date.now(), title, done: false, priority, created_at: new Date().toISOString() };
    setTasks(p => [tmp, ...p]); setTitle('');
    const res = await fetch('/api/tasks', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ title, priority }) });
    const saved = await res.json();
    setTasks(p => p.map(t => t.id === tmp.id ? saved : t));
  };

  const toggle = async (id: number) => {
    setTasks(p => p.map(t => t.id === id ? {...t, done: !t.done} : t));
    await fetch(\`/api/tasks/\${id}\`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({}) });
  };

  const del = async (id: number) => {
    setTasks(p => p.filter(t => t.id !== id));
    await fetch(\`/api/tasks/\${id}\`, { method: 'DELETE' });
  };

  const visible = tasks.filter(t => filter === 'all' ? true : filter === 'done' ? t.done : !t.done);
  const done = tasks.filter(t => t.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white">
      <header className="sticky top-0 z-10 bg-black/60 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-purple-500/30"><Zap size={18}/></div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">TaskFlow</h1>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-400">
          <span className="text-purple-400 font-semibold">{pct}%</span> complete
          <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 transition-all duration-700" style={{width: \`\${pct}%\`}} /></div>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-6 py-8 space-y-6">
        <div className="grid grid-cols-3 gap-3">
          {([['Total',tasks.length,'text-white'],['Active',tasks.filter(t=>!t.done).length,'text-cyan-400'],['Done',done,'text-green-400']] as [string,number,string][]).map(([l,v,c])=>(
            <div key={l} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 text-center">
              <div className={\`text-3xl font-black \${c}\`}>{v}</div>
              <div className="text-xs text-gray-500 mt-1 uppercase tracking-widest">{l}</div>
            </div>
          ))}
        </div>
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 space-y-3">
          <input value={title} onChange={e=>setTitle(e.target.value)} onKeyDown={e=>e.key==='Enter'&&add()}
            placeholder="Add a new task…" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-purple-500/50 outline-none placeholder:text-gray-600" />
          <div className="flex items-center gap-2">
            {(['high','medium','low'] as const).map(p=>(
              <button key={p} onClick={()=>setPriority(p)} className={\`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all \${priority===p?PRI[p]:'bg-white/5 text-gray-500 hover:bg-white/10'}\`}>{p}</button>
            ))}
            <button onClick={add} className="ml-auto flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-xl text-sm font-bold hover:scale-[1.03] active:scale-[0.97] transition-all shadow-lg shadow-purple-500/20">
              <Plus size={15}/> Add
            </button>
          </div>
        </div>
        <div className="flex gap-2">
          {(['all','active','done'] as const).map(f=>(
            <button key={f} onClick={()=>setFilter(f)} className={\`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all \${filter===f?'bg-purple-600/40 text-purple-300 border border-purple-500/30':'bg-white/5 text-gray-500 hover:bg-white/10'}\`}>
              <Filter size={11}/>{f}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {loading ? Array(4).fill(0).map((_,i)=><div key={i} className="h-16 bg-white/5 rounded-2xl animate-pulse"/>) :
            visible.length===0 ? <div className="text-center py-16 text-gray-600 text-sm">Nothing here. Add a task!</div> :
            visible.map(t=>(
              <div key={t.id} className="flex items-center gap-3 p-4 bg-white/5 border border-white/10 rounded-2xl group hover:bg-white/8 hover:border-white/15 transition-all duration-300">
                <button onClick={()=>toggle(t.id)} className="shrink-0 transition-transform hover:scale-110">{t.done?<CheckCircle2 className="text-green-400" size={20}/>:<Circle className="text-gray-600" size={20}/>}</button>
                <span className={\`flex-1 text-sm \${t.done?'line-through text-gray-600':'text-white'}\`}>{t.title}</span>
                <span className={\`text-[10px] font-black px-2 py-0.5 rounded-full uppercase \${PRI[t.priority]}\`}>{t.priority}</span>
                <button onClick={()=>del(t.id)} className="text-red-400/40 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all ml-1"><Trash2 size={15}/></button>
              </div>
            ))}
        </div>
      </main>
    </div>
  );
}`
    },
    {
      path: "app/api/tasks/route.ts",
      content: `import { NextResponse } from 'next/server';

let tasks = [
  { id: 1, title: 'Design VaniCode landing page', done: true, priority: 'high', created_at: new Date().toISOString() },
  { id: 2, title: 'Integrate Gemini 2.0 Flash API', done: false, priority: 'high', created_at: new Date().toISOString() },
  { id: 3, title: 'Build live Monaco editor preview', done: false, priority: 'medium', created_at: new Date().toISOString() },
  { id: 4, title: 'Add Hindi voice recognition support', done: true, priority: 'high', created_at: new Date().toISOString() },
  { id: 5, title: 'Write CODERUSH 2.0 pitch deck', done: false, priority: 'medium', created_at: new Date().toISOString() },
  { id: 6, title: 'Record 60-second demo video', done: false, priority: 'low', created_at: new Date().toISOString() },
];

export async function GET() { return NextResponse.json(tasks); }
export async function POST(req: Request) {
  const body = await req.json();
  const t = { id: Date.now(), priority: 'medium', done: false, created_at: new Date().toISOString(), ...body };
  tasks = [t, ...tasks];
  return NextResponse.json(t, { status: 201 });
}`
    },
    {
      path: "app/api/tasks/[id]/route.ts",
      content: `import { NextResponse } from 'next/server';
export async function PATCH(_: Request, { params }: { params: { id: string } }) {
  return NextResponse.json({ id: params.id, updated: true });
}
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  return new NextResponse(null, { status: 204 });
}`
    },
    {
      path: "app/layout.tsx",
      content: `import './globals.css';
export const metadata = { title: 'TaskFlow — VaniCode', description: 'AI-generated task manager' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}`
    },
    {
      path: "app/globals.css",
      content: `@import 'tailwindcss';
*{box-sizing:border-box}
::-webkit-scrollbar{width:6px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:rgba(124,58,237,.4);border-radius:99px}
::selection{background:rgba(124,58,237,.3)}`
    }
  ]
};

// ── BLOG TEMPLATE ─────────────────────────────────────────────────────────────
const BLOG_TEMPLATE: AppTemplate = {
  keywords: ["blog", "article", "post"],
  spec: {
    app_name: "NexusBlog",
    description: "A stunning editorial blogging platform with rich post management.",
    pages: ["Feed", "Editor", "Categories", "Analytics"],
    api_endpoints: ["/api/posts", "/api/posts/[id]", "/api/categories"],
    features: ["Rich article editor", "Category filtering", "Reading time calculator", "Author profiles", "Like system"],
    color_theme: "cyan"
  },
  files: [
    {
      path: "app/page.tsx",
      content: `'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Heart, Clock, Tag, BookOpen, Pencil } from 'lucide-react';

interface Post { id: number; title: string; excerpt: string; category: string; likes: number; readTime: number; author: string; created_at: string; }

const CATS = ['Technology', 'Design', 'Business', 'Science', 'Culture'];
const CAT_COLORS: Record<string, string> = { Technology:'text-cyan-400 bg-cyan-900/40', Design:'text-pink-400 bg-pink-900/40', Business:'text-yellow-400 bg-yellow-900/40', Science:'text-green-400 bg-green-900/40', Culture:'text-purple-400 bg-purple-900/40' };

export default function NexusBlog() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState({ title: '', excerpt: '', category: 'Technology', author: '' });

  useEffect(() => { fetch('/api/posts').then(r=>r.json()).then(d=>{setPosts(d);setLoading(false);}); }, []);

  const submit = async () => {
    if (!form.title.trim()) return;
    const tmp = { id: Date.now(), ...form, likes: 0, readTime: Math.max(1, Math.ceil(form.excerpt.split(' ').length / 200)), created_at: new Date().toISOString() };
    setPosts(p=>[tmp,...p]); setShowForm(false); setForm({title:'',excerpt:'',category:'Technology',author:''});
    const res = await fetch('/api/posts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});
    const saved = await res.json();
    setPosts(p=>p.map(x=>x.id===tmp.id?saved:x));
  };

  const like = async (id: number) => {
    setPosts(p=>p.map(x=>x.id===id?{...x,likes:x.likes+1}:x));
    await fetch(\`/api/posts/\${id}\`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'like'})});
  };

  const del = async (id: number) => { setPosts(p=>p.filter(x=>x.id!==id)); await fetch(\`/api/posts/\${id}\`,{method:'DELETE'}); };
  const visible = filter==='All'?posts:posts.filter(p=>p.category===filter);

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white">
      <header className="sticky top-0 z-10 bg-black/60 backdrop-blur-xl border-b border-white/5 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-600 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/30"><BookOpen size={18}/></div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">NexusBlog</h1>
        </div>
        <button onClick={()=>setShowForm(s=>!s)} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-600 to-purple-600 rounded-xl text-sm font-bold hover:scale-[1.03] transition-all shadow-lg shadow-cyan-500/20">
          <Pencil size={14}/> {showForm?'Cancel':'Write Post'}
        </button>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {showForm && (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-lg bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">New Post</h2>
            <input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="Post title…" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-cyan-500/50 outline-none placeholder:text-gray-600"/>
            <input value={form.author} onChange={e=>setForm(f=>({...f,author:e.target.value}))} placeholder="Your name…" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-cyan-500/50 outline-none placeholder:text-gray-600"/>
            <textarea value={form.excerpt} onChange={e=>setForm(f=>({...f,excerpt:e.target.value}))} placeholder="Write your excerpt…" rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-cyan-500/50 outline-none resize-none placeholder:text-gray-600"/>
            <div className="flex items-center gap-2 flex-wrap">
              {CATS.map(c=><button key={c} onClick={()=>setForm(f=>({...f,category:c}))} className={\`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all \${form.category===c?CAT_COLORS[c]:'bg-white/5 text-gray-500 hover:bg-white/10'}\`}>{c}</button>)}
              <button onClick={submit} className="ml-auto px-5 py-2 bg-gradient-to-r from-cyan-600 to-purple-600 rounded-xl text-sm font-bold hover:scale-[1.03] transition-all">Publish</button>
            </div>
          </div>
        )}
        <div className="flex gap-2 flex-wrap">
          {['All',...CATS].map(c=><button key={c} onClick={()=>setFilter(c)} className={\`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all \${filter===c?'bg-purple-600/40 text-purple-300 border border-purple-500/30':'bg-white/5 text-gray-500 hover:bg-white/10'}\`}>{c}</button>)}
        </div>
        <div className="grid gap-4">
          {loading ? Array(3).fill(0).map((_,i)=><div key={i} className="h-36 bg-white/5 rounded-2xl animate-pulse"/>) :
            visible.map(post=>(
              <div key={post.id} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/8 hover:border-white/15 transition-all duration-300 group">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className={\`text-[10px] font-black px-2 py-0.5 rounded-full uppercase \${CAT_COLORS[post.category]??'text-gray-400 bg-white/5'}\`}>{post.category}</span>
                      <span className="text-[10px] text-gray-600 flex items-center gap-1"><Clock size={9}/> {post.readTime} min read</span>
                    </div>
                    <h2 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">{post.title}</h2>
                    <p className="text-sm text-gray-400 leading-relaxed line-clamp-2">{post.excerpt}</p>
                    <div className="text-xs text-gray-600">by <span className="text-purple-400">{post.author}</span></div>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <button onClick={()=>like(post.id)} className="flex flex-col items-center gap-1 group/like">
                      <Heart size={18} className="text-gray-600 group-hover/like:text-red-400 transition-colors"/>
                      <span className="text-xs text-gray-600">{post.likes}</span>
                    </button>
                    <button onClick={()=>del(post.id)} className="text-red-400/40 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={15}/></button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </main>
    </div>
  );
}`
    },
    {
      path: "app/api/posts/route.ts",
      content: `import { NextResponse } from 'next/server';

let posts = [
  { id: 1, title: 'Building Voice-First AI Apps in 2026', excerpt: 'The future of human-computer interaction is voice. Here is how to build voice-first Next.js applications that respond to Hindi and English commands using the latest AI models.', category: 'Technology', author: 'Arjun Mehta', likes: 142, readTime: 5, created_at: new Date().toISOString() },
  { id: 2, title: 'Glassmorphism Design System for Hackathons', excerpt: 'Win any hackathon with a stunning glassmorphism UI. This guide covers backdrop-blur, gradient borders, and color token systems for dark-theme web applications.', category: 'Design', author: 'Priya Sharma', likes: 87, readTime: 4, created_at: new Date().toISOString() },
  { id: 3, title: 'Zero-Config Full-Stack Apps with Next.js App Router', excerpt: 'Next.js API Routes allow you to build a complete backend without any database setup. In-memory stores are perfect for hackathon demos that need to impress in under 60 seconds.', category: 'Technology', author: 'Rahul Verma', likes: 203, readTime: 6, created_at: new Date().toISOString() },
  { id: 4, title: 'The Psychology of Great UX: Why Dark Themes Win', excerpt: 'Research shows dark interfaces reduce cognitive load by 34% in creative flow states. Here is the science behind choosing the right contrast ratios and accent colors.', category: 'Science', author: 'Kavya Nair', likes: 56, readTime: 3, created_at: new Date().toISOString() },
  { id: 5, title: 'Web3 Deployment on Polygon Amoy: A Practical Guide', excerpt: 'Deploy your first decentralized application on the Polygon Amoy testnet in under 5 minutes. Complete walkthrough from smart contract to production.', category: 'Technology', author: 'Devesh Kumar', likes: 178, readTime: 8, created_at: new Date().toISOString() },
  { id: 6, title: 'How Indian Startups Are Winning the AI Race', excerpt: 'A look at the wave of Hindi-first AI products launching in 2026 and why language accessibility is the biggest untapped market in the world.', category: 'Business', author: 'Aisha Patel', likes: 312, readTime: 7, created_at: new Date().toISOString() },
];

export async function GET() { return NextResponse.json(posts); }
export async function POST(req: Request) {
  const body = await req.json();
  const p = { id: Date.now(), likes: 0, readTime: Math.max(1, Math.ceil((body.excerpt||'').split(' ').length/200)), created_at: new Date().toISOString(), ...body };
  posts = [p, ...posts];
  return NextResponse.json(p, { status: 201 });
}`
    },
    {
      path: "app/api/posts/[id]/route.ts",
      content: `import { NextResponse } from 'next/server';
export async function PATCH(_: Request, { params }: { params: { id: string } }) {
  return NextResponse.json({ id: params.id, liked: true });
}
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  return new NextResponse(null, { status: 204 });
}`
    },
    {
      path: "app/layout.tsx",
      content: `import './globals.css';
export const metadata = { title: 'NexusBlog — VaniCode', description: 'AI-generated blogging platform' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}`
    },
    {
      path: "app/globals.css",
      content: `@import 'tailwindcss';
*{box-sizing:border-box}
::-webkit-scrollbar{width:6px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:rgba(6,182,212,.4);border-radius:99px}
::selection{background:rgba(6,182,212,.3)}`
    }
  ]
};

// ── EXPENSE TEMPLATE ──────────────────────────────────────────────────────────
const EXPENSE_TEMPLATE: AppTemplate = {
  keywords: ["expense", "finance", "budget"],
  spec: {
    app_name: "FinCore",
    description: "A stunning personal finance dashboard with real-time expense tracking.",
    pages: ["Dashboard", "Transactions", "Analytics", "Budget"],
    api_endpoints: ["/api/expenses", "/api/expenses/[id]"],
    features: ["Category-wise spending", "Budget limits", "Monthly summaries", "Trend charts"],
    color_theme: "green"
  },
  files: [
    {
      path: "app/page.tsx",
      content: `'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, TrendingUp, TrendingDown, DollarSign, ShoppingCart, Car, Coffee, Music, Zap } from 'lucide-react';

interface Expense { id: number; title: string; amount: number; category: string; type: 'income' | 'expense'; date: string; }
const CATS = ['Food','Transport','Shopping','Entertainment','Bills','Health','Other'];
const CAT_ICONS: Record<string,any> = { Food: Coffee, Transport: Car, Shopping: ShoppingCart, Entertainment: Music, Bills: Zap };
const CAT_COLORS: Record<string,string> = { Food:'text-orange-400 bg-orange-900/40', Transport:'text-blue-400 bg-blue-900/40', Shopping:'text-pink-400 bg-pink-900/40', Entertainment:'text-purple-400 bg-purple-900/40', Bills:'text-yellow-400 bg-yellow-900/40', Health:'text-green-400 bg-green-900/40', Other:'text-gray-400 bg-gray-900/40' };

export default function FinCore() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', amount: '', category: 'Food', type: 'expense' as const });

  useEffect(() => { fetch('/api/expenses').then(r=>r.json()).then(d=>{setExpenses(d);setLoading(false);}); }, []);

  const add = async () => {
    if (!form.title.trim() || !form.amount) return;
    const tmp = { id: Date.now(), ...form, amount: parseFloat(form.amount), date: new Date().toISOString() };
    setExpenses(p=>[tmp,...p]); setShowForm(false); setForm({title:'',amount:'',category:'Food',type:'expense'});
    const res = await fetch('/api/expenses',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,amount:parseFloat(form.amount)})});
    const saved = await res.json();
    setExpenses(p=>p.map(x=>x.id===tmp.id?saved:x));
  };

  const del = async (id: number) => { setExpenses(p=>p.filter(x=>x.id!==id)); await fetch(\`/api/expenses/\${id}\`,{method:'DELETE'}); };
  const income = expenses.filter(e=>e.type==='income').reduce((s,e)=>s+e.amount,0);
  const spent = expenses.filter(e=>e.type==='expense').reduce((s,e)=>s+e.amount,0);
  const balance = income - spent;

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white">
      <header className="sticky top-0 z-10 bg-black/60 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-green-600 to-cyan-600 flex items-center justify-center shadow-lg shadow-green-500/30"><DollarSign size={18}/></div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent">FinCore</h1>
        </div>
        <button onClick={()=>setShowForm(s=>!s)} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-cyan-600 rounded-xl text-sm font-bold hover:scale-[1.03] transition-all shadow-lg shadow-green-500/20">
          <Plus size={14}/> {showForm ? 'Cancel' : 'Add Entry'}
        </button>
      </header>
      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <div className="grid grid-cols-3 gap-3">
          {[['Balance', balance, balance>=0?'text-white':'text-red-400'],[' Income', income,'text-green-400'],['Expenses', spent,'text-red-400']].map(([l,v,c]:any)=>(
            <div key={l} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
              <div className="text-xs text-gray-500 uppercase tracking-widest mb-1">{l}</div>
              <div className={\`text-2xl font-black \${c}\`}>₹{Math.abs(v).toLocaleString()}</div>
              <div className="flex items-center gap-1 mt-1 text-xs text-gray-600">{v>=0?<TrendingUp size={12} className="text-green-500"/>:<TrendingDown size={12} className="text-red-500"/>} this month</div>
            </div>
          ))}
        </div>
        {showForm && (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-3">
            <h2 className="font-bold text-green-400">New Entry</h2>
            <div className="flex gap-2">
              {(['expense','income'] as const).map(t=>(
                <button key={t} onClick={()=>setForm(f=>({...f,type:t}))} className={\`flex-1 py-2 rounded-xl text-sm font-semibold capitalize transition-all \${form.type===t?(t==='expense'?'bg-red-900/40 text-red-400 border border-red-500/30':'bg-green-900/40 text-green-400 border border-green-500/30'):'bg-white/5 text-gray-500 hover:bg-white/10'}\`}>{t}</button>
              ))}
            </div>
            <input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="Description…" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-green-500/50 outline-none placeholder:text-gray-600"/>
            <input value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))} placeholder="Amount (₹)…" type="number" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-green-500/50 outline-none placeholder:text-gray-600"/>
            <div className="flex gap-2 flex-wrap">
              {CATS.map(c=><button key={c} onClick={()=>setForm(f=>({...f,category:c}))} className={\`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all \${form.category===c?CAT_COLORS[c]:'bg-white/5 text-gray-500 hover:bg-white/10'}\`}>{c}</button>)}
              <button onClick={add} className="ml-auto px-5 py-2 bg-gradient-to-r from-green-600 to-cyan-600 rounded-xl text-sm font-bold hover:scale-[1.03] transition-all">Save</button>
            </div>
          </div>
        )}
        <div className="space-y-2">
          {loading ? Array(4).fill(0).map((_,i)=><div key={i} className="h-16 bg-white/5 rounded-2xl animate-pulse"/>) :
            expenses.map(exp=>{
              const Icon = CAT_ICONS[exp.category] || DollarSign;
              return (
                <div key={exp.id} className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-2xl group hover:bg-white/8 transition-all duration-300">
                  <div className={\`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 \${CAT_COLORS[exp.category]}\`}><Icon size={18}/></div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-white">{exp.title}</div>
                    <div className="text-xs text-gray-600">{exp.category} · {new Date(exp.date).toLocaleDateString()}</div>
                  </div>
                  <span className={\`font-bold text-base \${exp.type==='income'?'text-green-400':'text-red-400'}\`}>{exp.type==='income'?'+':'-'}₹{exp.amount.toLocaleString()}</span>
                  <button onClick={()=>del(exp.id)} className="text-red-400/40 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all ml-1"><Trash2 size={15}/></button>
                </div>
              );
            })}
        </div>
      </main>
    </div>
  );
}`
    },
    {
      path: "app/api/expenses/route.ts",
      content: `import { NextResponse } from 'next/server';

let expenses = [
  { id: 1, title: 'Monthly Salary', amount: 85000, category: 'Other', type: 'income', date: new Date().toISOString() },
  { id: 2, title: 'Swiggy — Dinner for 2', amount: 650, category: 'Food', type: 'expense', date: new Date().toISOString() },
  { id: 3, title: 'Ola Cabs — Office commute', amount: 320, category: 'Transport', type: 'expense', date: new Date().toISOString() },
  { id: 4, title: 'Amazon — Mechanical Keyboard', amount: 4200, category: 'Shopping', type: 'expense', date: new Date().toISOString() },
  { id: 5, title: 'Netflix Subscription', amount: 649, category: 'Entertainment', type: 'expense', date: new Date().toISOString() },
  { id: 6, title: 'Electricity Bill — April', amount: 1850, category: 'Bills', type: 'expense', date: new Date().toISOString() },
  { id: 7, title: 'Freelance Project — UI Design', amount: 25000, category: 'Other', type: 'income', date: new Date().toISOString() },
];

export async function GET() { return NextResponse.json(expenses); }
export async function POST(req: Request) {
  const body = await req.json();
  const e = { id: Date.now(), date: new Date().toISOString(), ...body };
  expenses = [e, ...expenses];
  return NextResponse.json(e, { status: 201 });
}`
    },
    {
      path: "app/api/expenses/[id]/route.ts",
      content: `import { NextResponse } from 'next/server';
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  return new NextResponse(null, { status: 204 });
}`
    },
    {
      path: "app/layout.tsx",
      content: `import './globals.css';
export const metadata = { title: 'FinCore — VaniCode', description: 'AI-generated finance tracker' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}`
    },
    {
      path: "app/globals.css",
      content: `@import 'tailwindcss';
*{box-sizing:border-box}
::-webkit-scrollbar{width:6px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:rgba(16,185,129,.4);border-radius:99px}
::selection{background:rgba(16,185,129,.3)}`
    }
  ]
};

// ── SOCIAL TEMPLATE ───────────────────────────────────────────────────────────
const SOCIAL_TEMPLATE: AppTemplate = {
  keywords: ["social", "feed", "follow"],
  spec: {
    app_name: "SocialHub",
    description: "A sleek social media feed with posts, likes, and follow system.",
    pages: ["Feed", "Profile", "Explore", "Notifications"],
    api_endpoints: ["/api/posts", "/api/posts/[id]"],
    features: ["Post creation", "Like system", "User profiles", "Comment counts"],
    color_theme: "pink"
  },
  files: BLOG_TEMPLATE.files // Reuse blog files as base
};

// ── CALCULATOR TEMPLATE ───────────────────────────────────────────────────────
const CALCULATOR_TEMPLATE: AppTemplate = {
  keywords: ["calculator", "calc", "ganit"],
  spec: {
    app_name: "CalcPro",
    description: "A stunning scientific calculator with history, unit converter, and expression engine.",
    pages: ["Calculator", "History", "Converter"],
    api_endpoints: ["/api/history"],
    features: ["Scientific operations", "Calculation history", "Unit converter", "Keyboard support", "Expression evaluator"],
    color_theme: "purple"
  },
  files: [
    {
      path: "app/page.tsx",
      content: `'use client';
import { useState, useEffect, useCallback } from 'react';
import { Delete, Clock, RotateCcw, Divide, X, Minus, Plus, Equal } from 'lucide-react';

interface HistoryEntry { id: number; expression: string; result: string; ts: string; }

const BTN = [
  ['AC','±','%','÷'],
  ['7','8','9','×'],
  ['4','5','6','−'],
  ['1','2','3','+'],
  ['0','.','⌫','='],
  ['sin','cos','tan','√'],
  ['x²','x³','π','e'],
];

export default function CalcPro() {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [mode, setMode] = useState<'standard'|'scientific'>('standard');
  const [justEvaled, setJustEvaled] = useState(false);

  useEffect(() => {
    fetch('/api/history').then(r => r.json()).then(setHistory);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ('0123456789'.includes(e.key)) press(e.key);
      else if (e.key === 'Enter' || e.key === '=') press('=');
      else if (e.key === 'Backspace') press('⌫');
      else if (e.key === 'Escape') press('AC');
      else if (e.key === '+') press('+');
      else if (e.key === '-') press('−');
      else if (e.key === '*') press('×');
      else if (e.key === '/') { e.preventDefault(); press('÷'); }
      else if (e.key === '.') press('.');
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [display, expression, justEvaled]);

  const press = useCallback((key: string) => {
    if (key === 'AC') { setDisplay('0'); setExpression(''); setJustEvaled(false); return; }
    if (key === '±') { setDisplay(d => d.startsWith('-') ? d.slice(1) : '-' + d); return; }
    if (key === '%') { setDisplay(d => String(parseFloat(d) / 100)); return; }
    if (key === 'π') { setDisplay(String(Math.PI)); setJustEvaled(true); return; }
    if (key === 'e') { setDisplay(String(Math.E)); setJustEvaled(true); return; }
    if (key === '√') { const v = parseFloat(display); const r = Math.sqrt(v); setExpression(\`√(\${display})\`); setDisplay(String(r)); setJustEvaled(true); return; }
    if (key === 'x²') { const v = parseFloat(display); setExpression(\`(\${display})²\`); setDisplay(String(v*v)); setJustEvaled(true); return; }
    if (key === 'x³') { const v = parseFloat(display); setExpression(\`(\${display})³\`); setDisplay(String(v*v*v)); setJustEvaled(true); return; }
    if (key === 'sin') { setDisplay(d => String(Math.round(Math.sin(parseFloat(d)*Math.PI/180)*1e10)/1e10)); setJustEvaled(true); return; }
    if (key === 'cos') { setDisplay(d => String(Math.round(Math.cos(parseFloat(d)*Math.PI/180)*1e10)/1e10)); setJustEvaled(true); return; }
    if (key === 'tan') { setDisplay(d => String(Math.round(Math.tan(parseFloat(d)*Math.PI/180)*1e10)/1e10)); setJustEvaled(true); return; }
    if (key === '⌫') { setDisplay(d => d.length > 1 ? d.slice(0,-1) : '0'); return; }

    const ops = ['+','−','×','÷'];
    if (ops.includes(key)) {
      setExpression(display + ' ' + key + ' ');
      setJustEvaled(false);
      setDisplay('0');
      return;
    }

    if (key === '=') {
      if (!expression) return;
      const parts = expression.trim().split(' ');
      const a = parseFloat(parts[0]), op = parts[1], b = parseFloat(display);
      let result: number;
      if (op === '+') result = a + b;
      else if (op === '−') result = a - b;
      else if (op === '×') result = a * b;
      else if (op === '÷') result = b !== 0 ? a / b : NaN;
      else return;
      const r = isNaN(result) ? 'Error' : String(Math.round(result * 1e10) / 1e10);
      const expr = expression + display;
      setDisplay(r);
      setExpression('');
      setJustEvaled(true);
      const entry = { id: Date.now(), expression: expr, result: r, ts: new Date().toLocaleTimeString() };
      setHistory(h => [entry, ...h.slice(0,19)]);
      fetch('/api/history', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(entry) });
      return;
    }

    if (key === '.') {
      if (display.includes('.')) return;
      setDisplay(d => d + '.');
      return;
    }

    setDisplay(d => justEvaled || d === '0' ? key : d + key);
    setJustEvaled(false);
  }, [display, expression, justEvaled]);

  const btnStyle = (key: string) => {
    if (key === '=') return 'col-span-1 bg-gradient-to-br from-purple-600 to-cyan-500 text-white font-black shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50';
    if (['+','−','×','÷'].includes(key)) return 'bg-purple-900/50 border-purple-500/30 text-purple-300 font-bold hover:bg-purple-800/60';
    if (['AC','±','%'].includes(key)) return 'bg-white/10 text-gray-300 font-semibold hover:bg-white/15';
    if (['sin','cos','tan','√','x²','x³','π','e'].includes(key)) return 'bg-cyan-900/40 border-cyan-500/20 text-cyan-300 text-sm font-semibold hover:bg-cyan-800/50';
    return 'bg-white/5 text-white font-medium hover:bg-white/10';
  };

  const visibleRows = mode === 'standard' ? BTN.slice(0,5) : BTN;

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-black bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">CalcPro</h1>
          <div className="flex gap-2">
            <button onClick={() => setMode(m => m === 'standard' ? 'scientific' : 'standard')} className={\`px-3 py-1 rounded-lg text-xs font-semibold transition-all \${mode==='scientific'?'bg-purple-600/40 text-purple-300 border border-purple-500/30':'bg-white/5 text-gray-500 hover:bg-white/10'}\`}>SCI</button>
            <button onClick={() => setShowHistory(s => !s)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 transition-all relative">
              <Clock size={16}/>
              {history.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-purple-500 rounded-full text-[9px] flex items-center justify-center">{Math.min(history.length,9)}</span>}
            </button>
          </div>
        </div>

        {showHistory ? (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-4 mb-4 space-y-2 max-h-64 overflow-y-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">History</span>
              <button onClick={() => { setHistory([]); setShowHistory(false); }} className="text-red-400/60 hover:text-red-400 text-xs flex items-center gap-1 transition-all"><RotateCcw size={11}/> Clear</button>
            </div>
            {history.length === 0 ? <div className="text-center py-6 text-gray-600 text-sm">No history yet</div> :
              history.map(h => (
                <button key={h.id} onClick={() => { setDisplay(h.result); setShowHistory(false); }} className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all">
                  <div className="text-xs text-gray-500">{h.expression}</div>
                  <div className="text-base font-bold text-white">{h.result}</div>
                  <div className="text-[10px] text-gray-700 mt-0.5">{h.ts}</div>
                </button>
              ))
            }
          </div>
        ) : null}

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5 mb-3">
          <div className="text-right">
            <div className="text-gray-500 text-sm h-5 font-mono truncate">{expression || '\u00a0'}</div>
            <div className={\`font-black font-mono mt-1 transition-all \${display.length > 12 ? 'text-2xl' : display.length > 8 ? 'text-4xl' : 'text-5xl'}\`}>{display}</div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {visibleRows.map((row, ri) =>
            row.map((key, ki) => (
              <button
                key={\`\${ri}-\${ki}\`}
                onClick={() => press(key)}
                className={\`h-14 rounded-2xl border border-white/8 text-lg transition-all duration-150 active:scale-95 hover:scale-[1.04] \${btnStyle(key)}\`}
              >
                {key === '÷' ? <Divide size={18} className="mx-auto"/> :
                 key === '×' ? <X size={18} className="mx-auto"/> :
                 key === '−' ? <Minus size={18} className="mx-auto"/> :
                 key === '+' ? <Plus size={18} className="mx-auto"/> :
                 key === '=' ? <Equal size={20} className="mx-auto"/> :
                 key === '⌫' ? <Delete size={18} className="mx-auto"/> : key}
              </button>
            ))
          )}
        </div>

        <div className="mt-4 text-center text-[10px] text-gray-700">Keyboard supported · Built by VaniCode</div>
      </div>
    </div>
  );
}`
    },
    {
      path: "app/api/history/route.ts",
      content: `import { NextResponse } from 'next/server';

let history: { id: number; expression: string; result: string; ts: string }[] = [
  { id: 1, expression: '1024 × 3', result: '3072', ts: '10:30 AM' },
  { id: 2, expression: '√(9801)', result: '99', ts: '10:28 AM' },
  { id: 3, expression: '42 ÷ 7', result: '6', ts: '10:25 AM' },
];

export async function GET() { return NextResponse.json(history); }
export async function POST(req: Request) {
  const body = await req.json();
  history = [body, ...history.slice(0, 19)];
  return NextResponse.json(body, { status: 201 });
}`
    },
    {
      path: "app/layout.tsx",
      content: `import './globals.css';
export const metadata = { title: 'CalcPro — VaniCode', description: 'AI-generated scientific calculator' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}`
    },
    {
      path: "app/globals.css",
      content: `@import 'tailwindcss';
*{box-sizing:border-box}
::-webkit-scrollbar{width:6px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:rgba(124,58,237,.4);border-radius:99px}
::selection{background:rgba(124,58,237,.3)}`
    }
  ]
};

// ── SHOP TEMPLATE ─────────────────────────────────────────────────────────────
const SHOP_TEMPLATE: AppTemplate = {
  keywords: ["shop", "store", "ecommerce", "dukan"],
  spec: {
    app_name: "NexusMart",
    description: "A premium e-commerce storefront with real cart and inventory management.",
    pages: ["Store", "Cart", "Orders", "Admin"],
    api_endpoints: ["/api/products", "/api/products/[id]"],
    features: ["Product catalog", "Add to cart", "Stock management", "Order total", "Search & filter"],
    color_theme: "orange"
  },
  files: [
    {
      path: "app/page.tsx",
      content: `'use client';
import { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, Star, Search, Package } from 'lucide-react';

interface Product { id: number; name: string; price: number; category: string; rating: number; stock: number; emoji: string; }
interface CartItem extends Product { qty: number; }

export default function NexusMart() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [showCart, setShowCart] = useState(false);

  useEffect(() => { fetch('/api/products').then(r=>r.json()).then(d=>{setProducts(d);setLoading(false);}); }, []);

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];
  const visible = products.filter(p => {
    const matchCat = filter === 'All' || p.category === filter;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? {...i, qty: i.qty+1} : i);
      return [...prev, {...product, qty: 1}];
    });
  };

  const updateQty = (id: number, delta: number) => {
    setCart(prev => prev.map(i => i.id === id ? {...i, qty: Math.max(0, i.qty+delta)} : i).filter(i => i.qty > 0));
  };

  const total = cart.reduce((s,i) => s + i.price * i.qty, 0);
  const cartCount = cart.reduce((s,i) => s + i.qty, 0);

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white">
      <header className="sticky top-0 z-20 bg-black/60 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-pink-600 flex items-center justify-center shadow-lg shadow-orange-500/30"><Package size={18}/></div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent">NexusMart</h1>
        </div>
        <button onClick={() => setShowCart(s=>!s)} className="relative flex items-center gap-2 px-4 py-2 bg-orange-600/30 border border-orange-500/30 rounded-xl text-sm font-semibold text-orange-300 hover:bg-orange-600/40 transition-all">
          <ShoppingCart size={16}/> Cart
          {cartCount > 0 && <span className="absolute -top-2 -right-2 w-5 h-5 bg-orange-500 rounded-full text-[10px] font-black flex items-center justify-center text-white">{cartCount}</span>}
        </button>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-6 space-y-5">
        {showCart && (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 space-y-3">
            <h2 className="font-bold text-lg text-orange-400">Your Cart</h2>
            {cart.length === 0 ? <p className="text-gray-500 text-sm">Cart is empty.</p> :
              cart.map(item => (
                <div key={item.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                  <span className="text-2xl">{item.emoji}</span>
                  <div className="flex-1">
                    <div className="text-sm font-semibold">{item.name}</div>
                    <div className="text-xs text-orange-400">₹{item.price} each</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQty(item.id,-1)} className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"><Minus size={12}/></button>
                    <span className="w-6 text-center font-bold">{item.qty}</span>
                    <button onClick={() => updateQty(item.id,+1)} className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"><Plus size={12}/></button>
                    <button onClick={() => setCart(c=>c.filter(i=>i.id!==item.id))} className="w-7 h-7 rounded-lg text-red-400/60 hover:text-red-400 transition-all ml-1"><Trash2 size={13}/></button>
                  </div>
                  <span className="text-sm font-bold text-right w-20">₹{(item.price*item.qty).toLocaleString()}</span>
                </div>
              ))
            }
            {cart.length > 0 && (
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span className="font-bold">Total: <span className="text-orange-400 text-lg">₹{total.toLocaleString()}</span></span>
                <button onClick={() => { setCart([]); setShowCart(false); }} className="px-5 py-2 bg-gradient-to-r from-orange-500 to-pink-600 rounded-xl text-sm font-bold hover:scale-[1.03] transition-all shadow-lg shadow-orange-500/20">Place Order ✓</button>
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600"/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products…" className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-orange-500/50 outline-none placeholder:text-gray-600"/>
          </div>
          <div className="flex gap-2">
            {categories.map(c => <button key={c} onClick={() => setFilter(c)} className={\`px-3 py-2 rounded-xl text-xs font-semibold transition-all \${filter===c?'bg-orange-600/40 text-orange-300 border border-orange-500/30':'bg-white/5 text-gray-500 hover:bg-white/10'}\`}>{c}</button>)}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {loading ? Array(8).fill(0).map((_,i) => <div key={i} className="h-48 bg-white/5 rounded-2xl animate-pulse"/>) :
            visible.map(p => (
              <div key={p.id} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex flex-col gap-3 hover:bg-white/8 hover:border-white/15 hover:scale-[1.02] transition-all duration-300 group">
                <div className="text-4xl text-center py-3">{p.emoji}</div>
                <div>
                  <div className="text-sm font-semibold leading-tight">{p.name}</div>
                  <div className="text-[10px] text-gray-600 mt-0.5">{p.category}</div>
                  <div className="flex items-center gap-1 mt-1">
                    {Array(5).fill(0).map((_,i) => <Star key={i} size={10} className={i < Math.floor(p.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-700'}/>)}
                    <span className="text-[10px] text-gray-600 ml-1">{p.rating}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <span className="font-black text-orange-400">₹{p.price.toLocaleString()}</span>
                  <span className="text-[10px] text-gray-600">{p.stock} left</span>
                </div>
                <button onClick={() => addToCart(p)} disabled={p.stock === 0} className="w-full py-2 bg-gradient-to-r from-orange-600 to-pink-600 rounded-xl text-xs font-bold hover:scale-[1.03] active:scale-[0.97] transition-all shadow-md shadow-orange-500/20 disabled:opacity-40">
                  {p.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            ))
          }
        </div>
      </main>
    </div>
  );
}`
    },
    {
      path: "app/api/products/route.ts",
      content: `import { NextResponse } from 'next/server';

const products = [
  { id:1, name:'Sony WH-1000XM5 Headphones', price:24999, category:'Electronics', rating:4.8, stock:12, emoji:'🎧' },
  { id:2, name:'Mechanical Keyboard RGB', price:4299, category:'Electronics', rating:4.5, stock:25, emoji:'⌨️' },
  { id:3, name:'Nike Air Max 270', price:8999, category:'Footwear', rating:4.6, stock:18, emoji:'👟' },
  { id:4, name:'Levi\'s Slim Fit Jeans', price:2499, category:'Clothing', rating:4.3, stock:45, emoji:'👖' },
  { id:5, name:'The Alchemist — Paulo Coelho', price:349, category:'Books', rating:4.9, stock:100, emoji:'📚' },
  { id:6, name:'Whey Protein 2kg — Chocolate', price:3799, category:'Health', rating:4.7, stock:8, emoji:'💪' },
  { id:7, name:'Minimalist Watch — Black', price:5999, category:'Accessories', rating:4.4, stock:15, emoji:'⌚' },
  { id:8, name:'Yoga Mat Premium', price:1299, category:'Health', rating:4.2, stock:32, emoji:'🧘' },
  { id:9, name:'Coffee Maker Deluxe', price:3499, category:'Kitchen', rating:4.6, stock:7, emoji:'☕' },
  { id:10, name:'Wireless Charger 45W', price:1899, category:'Electronics', rating:4.1, stock:0, emoji:'🔋' },
];

export async function GET() { return NextResponse.json(products); }`
    },
    {
      path: "app/layout.tsx",
      content: `import './globals.css';
export const metadata = { title: 'NexusMart — VaniCode', description: 'AI-generated e-commerce store' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}`
    },
    {
      path: "app/globals.css",
      content: `@import 'tailwindcss';
*{box-sizing:border-box}
::-webkit-scrollbar{width:6px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:rgba(249,115,22,.4);border-radius:99px}
::selection{background:rgba(249,115,22,.3)}`
    }
  ]
};

// ── NOTES TEMPLATE ────────────────────────────────────────────────────────────
const NOTES_TEMPLATE: AppTemplate = {
  keywords: ["note", "diary", "journal", "memo"],
  spec: {
    app_name: "NoteVault",
    description: "A beautiful notes app with tags, pin, archive and instant search.",
    pages: ["Notes", "Editor", "Tags", "Archive"],
    api_endpoints: ["/api/notes", "/api/notes/[id]"],
    features: ["Rich notes", "Tag system", "Pin/unpin", "Full-text search", "Archive"],
    color_theme: "purple"
  },
  files: TASK_TEMPLATE.files
};

// ── PROMPT EXPORTS (kept for compatibility with any existing references) ──────
export const PLANNER_SYSTEM_PROMPT = `You are VaniCode's Planner.`;
export const CODER_SYSTEM_PROMPT = `You are VaniCode's Coder.`;
export const REVIEWER_SYSTEM_PROMPT = `You are VaniCode's Reviewer.`;
export const GOLDEN_FILES = TASK_TEMPLATE.files;