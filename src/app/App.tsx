import { useState, useEffect } from 'react';
import { FlaskConical, ClipboardList, ChevronRight, Flame, BarChart3 } from 'lucide-react';

// PCM System imports
import { CorrosionForm } from './components/CorrosionForm';
import { CorrosionList } from './components/CorrosionList';
import { CorrosionCharts } from './components/CorrosionCharts';
import { CorrosionModal } from './components/CorrosionModal';
import type { CorrosionIssue } from './types/corrosion';
import { generateOfflineAnalysis } from './utils/offlineAI';

// Lab Calculator
import { LabCalculator } from './components/lab/LabCalculator';

const STORAGE_KEY = 'corrosion_issues_v1';

type View = 'home' | 'pcm' | 'lab';

// ── Home Screen ───────────────────────────────────────────────────────────────

function HomeScreen({ onNavigate }: { onNavigate: (v: View) => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-16">
        {/* Logo */}
        <div className="flex items-center gap-4 mb-12">
          <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center shadow-2xl">
            <Flame className="w-9 h-9 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">
              Sistema PCM Corrosão
            </h1>
            <p className="text-slate-400 text-sm mt-0.5">
              Manutenção Preditiva e Corretiva · Laboratório de Corrosão
            </p>
          </div>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-2 gap-6 w-full max-w-3xl">
          {/* Card 1 — PCM System */}
          <button
            onClick={() => onNavigate('pcm')}
            className="group relative bg-gradient-to-br from-orange-600 to-red-700 hover:from-orange-500 hover:to-red-600 rounded-2xl p-8 text-left text-white shadow-2xl transition-all duration-200 hover:scale-[1.02] hover:shadow-orange-900/40"
          >
            <div className="absolute inset-0 rounded-2xl bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mb-5">
              <ClipboardList className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-xl font-bold mb-2">Sistema de Gestão PCM</h2>
            <p className="text-orange-100 text-sm leading-relaxed mb-5">
              Registro e acompanhamento de casos de corrosão. Análise automática com IA offline,
              gráficos e exportação CSV.
            </p>
            <div className="flex items-center gap-2 text-sm font-medium text-orange-200 group-hover:text-white transition-colors">
              Acessar sistema <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
            <div className="mt-4 flex gap-3 text-xs text-orange-200/80">
              <span className="flex items-center gap-1"><BarChart3 className="w-3.5 h-3.5" /> Análises PCM</span>
              <span>·</span>
              <span>IA Offline</span>
              <span>·</span>
              <span>Diag. Ishikawa</span>
            </div>
          </button>

          {/* Card 2 — Lab Calculator */}
          <button
            onClick={() => onNavigate('lab')}
            className="group relative bg-gradient-to-br from-blue-700 to-blue-900 hover:from-blue-600 hover:to-blue-800 rounded-2xl p-8 text-left text-white shadow-2xl transition-all duration-200 hover:scale-[1.02] hover:shadow-blue-900/40"
          >
            <div className="absolute inset-0 rounded-2xl bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mb-5">
              <FlaskConical className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-xl font-bold mb-2">Calculadora de Laboratório</h2>
            <p className="text-blue-100 text-sm leading-relaxed mb-5">
              Cálculos técnicos de corrosão: tempo de ensaio, área exposta, taxa por perda
              de massa e taxa eletroquímica. Relatório exportável.
            </p>
            <div className="flex items-center gap-2 text-sm font-medium text-blue-200 group-hover:text-white transition-colors">
              Abrir calculadora <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
            <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-xs text-blue-200/80">
              <span>ASTM G31</span>
              <span>·</span>
              <span>ASTM G102</span>
              <span>·</span>
              <span>Perda de Massa</span>
              <span>·</span>
              <span>Eletroquímica</span>
            </div>
          </button>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-2 mt-10 text-xs text-slate-500">
          {[
            '100% offline', 'Dados locais', 'Sem instalação',
            'TPC = K·W/(ρ·A·t)', 'TC = K·Icorr·EW/D', 'Relatório PDF',
          ].map(f => (
            <span key={f} className="bg-slate-800 border border-slate-700 rounded-full px-3 py-1">
              {f}
            </span>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center text-xs text-slate-600 py-4">
        Dados armazenados localmente no navegador · Sistema PCM de Gestão de Corrosão
      </footer>
    </div>
  );
}

// ── PCM System ────────────────────────────────────────────────────────────────

function PCMSystem({ onBack }: { onBack: () => void }) {
  const [issues, setIssues] = useState<CorrosionIssue[]>([]);
  const [activeTab, setActiveTab] = useState<'list' | 'charts'>('list');
  const [selectedIssue, setSelectedIssue] = useState<CorrosionIssue | null>(null);
  const [editingIssue, setEditingIssue] = useState<CorrosionIssue | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [aiAnalysisHTML, setAiAnalysisHTML] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try { setIssues(JSON.parse(stored)); } catch { /* ignore */ }
    }
  }, []);

  const saveIssues = (newIssues: CorrosionIssue[]) => {
    setIssues(newIssues);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newIssues));
  };

  const handleSaveIssue = (issue: CorrosionIssue) => {
    if (editingIssue) {
      saveIssues(issues.map(i => i.id === issue.id ? issue : i));
      setEditingIssue(null);
    } else {
      saveIssues([issue, ...issues]);
    }
  };

  const handleDeleteIssue = (id: string) => {
    if (confirm('Excluir registro de corrosão?')) saveIssues(issues.filter(i => i.id !== id));
  };

  const handleUpdateStatus = (id: string, status: CorrosionIssue['status']) => {
    saveIssues(issues.map(i => i.id === id ? { ...i, status, updatedAt: new Date().toISOString() } : i));
  };

  const handleExportCSV = () => {
    if (issues.length === 0) { alert('Nenhum registro para exportar.'); return; }
    const headers = ['ID','Título','Equipamento','Tipo de Corrosão','Severidade','Material','Espessura (mm)','Taxa Corrosão (mm/ano)','Método Proteção','Condição Revestimento','Status','Criado','Atualizado'];
    const rows = issues.map(i => [i.id,i.title,i.equipment,i.corrosionType,i.severity,i.material,i.thickness||'',i.corrosionRate||'',i.protectionMethod,i.coatingCondition,i.status,i.createdAt,i.updatedAt||i.createdAt]);
    const csv = [headers,...rows].map(r=>r.map(cell=>`"${String(cell||'').replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv],{type:'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `corrosao_${new Date().toISOString().split('T')[0]}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const handleAnalyzeAI = (id: string) => {
    const issue = issues.find(i => i.id === id);
    if (!issue) return;
    setIsAIModalOpen(true);
    setAiAnalysisHTML('<div class="flex flex-col items-center py-12"><p class="text-slate-600">Analisando dados...</p></div>');
    setTimeout(() => {
      const analysis = generateOfflineAnalysis(issue);
      saveIssues(issues.map(i => i.id === id ? { ...i, aiAnalysis: analysis } : i));
      setAiAnalysisHTML(analysis);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <header className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <button
                onClick={onBack}
                className="text-sm text-slate-500 hover:text-slate-700 transition-colors mr-1"
              >
                ← Início
              </button>
              <div className="w-14 h-14 bg-gradient-to-br from-orange-600 to-red-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">
                PCM
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">Sistema de Gestão de Corrosão</h1>
                <p className="text-sm text-slate-500">Registro e análise de corrosão para manutenção preditiva</p>
              </div>
            </div>
            <div className="flex gap-3 flex-wrap">
              <button onClick={() => setActiveTab('list')} className={`px-4 py-2 rounded-lg transition-colors ${activeTab==='list'?'bg-orange-600 text-white':'bg-white text-slate-700 hover:bg-slate-100'}`}>Registros</button>
              <button onClick={() => setActiveTab('charts')} className={`px-4 py-2 rounded-lg transition-colors ${activeTab==='charts'?'bg-orange-600 text-white':'bg-white text-slate-700 hover:bg-slate-100'}`}>Análises</button>
              <button onClick={() => { setEditingIssue(null); window.scrollTo({top:0,behavior:'smooth'}); }} className="bg-orange-600 text-white px-5 py-2 rounded-lg hover:bg-orange-700 transition-colors shadow-sm">Novo Registro</button>
              <button onClick={handleExportCSV} className="border border-slate-300 bg-white px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors">Exportar CSV</button>
              <button onClick={() => { if(confirm('Limpar todos os dados locais?')) saveIssues([]); }} className="border border-red-300 text-red-600 bg-white px-4 py-2 rounded-lg hover:bg-red-50 transition-colors">Limpar Dados</button>
            </div>
          </div>
        </header>

        {activeTab === 'list' ? (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <CorrosionForm issue={editingIssue} onSave={handleSaveIssue} onCancel={() => setEditingIssue(null)} />
            </div>
            <div className="lg:col-span-2">
              <CorrosionList
                issues={issues}
                onView={issue => { setSelectedIssue(issue); setIsModalOpen(true); }}
                onEdit={setEditingIssue}
                onDelete={handleDeleteIssue}
                onUpdateStatus={handleUpdateStatus}
                onAnalyzeAI={handleAnalyzeAI}
              />
            </div>
          </div>
        ) : (
          <CorrosionCharts issues={issues} />
        )}

        {isModalOpen && selectedIssue && (
          <CorrosionModal issue={selectedIssue} onClose={() => { setIsModalOpen(false); setSelectedIssue(null); }} onUpdateStatus={handleUpdateStatus} />
        )}

        {isAIModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-5xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between">
                <h2 className="text-xl font-semibold">🤖 Análise Automática - IA Offline</h2>
                <button onClick={() => setIsAIModalOpen(false)} className="text-2xl hover:text-slate-700">×</button>
              </div>
              <div className="p-6" dangerouslySetInnerHTML={{ __html: aiAnalysisHTML }} />
            </div>
          </div>
        )}

        <footer className="mt-12 text-sm text-slate-500 text-center">
          <p>Dados armazenados localmente no navegador (localStorage).</p>
        </footer>
      </div>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState<View>('home');

  if (view === 'lab') return <LabCalculator onBack={() => setView('home')} />;
  if (view === 'pcm') return <PCMSystem onBack={() => setView('home')} />;
  return <HomeScreen onNavigate={setView} />;
}
