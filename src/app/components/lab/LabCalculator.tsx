import { useState, type ReactNode } from 'react';
import { Clock, Ruler, FlaskConical, Zap, FileText, ArrowLeft } from 'lucide-react';
import type { LabData } from './labTypes';
import { defaultLabData } from './labTypes';
import { TestTimeCalc } from './TestTimeCalc';
import { AreaCalc } from './AreaCalc';
import { MassLossCalc } from './MassLossCalc';
import { ElectrochemCalc } from './ElectrochemCalc';
import { LabReport } from './LabReport';

type Tab = 'time' | 'area' | 'mass' | 'electro' | 'report';

const TABS: { id: Tab; icon: ReactNode; label: string; sublabel: string }[] = [
  { id: 'time', icon: <Clock className="w-4 h-4" />, label: 'Tempo', sublabel: 'de Ensaio' },
  { id: 'area', icon: <Ruler className="w-4 h-4" />, label: 'Área', sublabel: 'Exposta' },
  { id: 'mass', icon: <FlaskConical className="w-4 h-4" />, label: 'Perda', sublabel: 'de Massa' },
  { id: 'electro', icon: <Zap className="w-4 h-4" />, label: 'Eletro-', sublabel: 'química' },
  { id: 'report', icon: <FileText className="w-4 h-4" />, label: 'Relatório', sublabel: '' },
];

interface Props {
  onBack: () => void;
}

export function LabCalculator({ onBack }: Props) {
  const [tab, setTab] = useState<Tab>('time');
  const [data, setData] = useState<LabData>(defaultLabData);

  const handleChange = (partial: Partial<LabData>) => {
    setData(prev => ({ ...prev, ...partial }));
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-slate-800 text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>
          <div className="w-px h-6 bg-slate-600" />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center">
              <FlaskConical className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">Calculadora de Laboratório</h1>
              <p className="text-xs text-slate-400">Cálculos de Corrosão — ASTM G31 · ASTM G102</p>
            </div>
          </div>

          {/* Time indicator in header */}
          {data.testTimeHours !== null && (
            <div className="ml-auto flex items-center gap-2 bg-green-700/30 border border-green-600 rounded-lg px-3 py-1.5 text-xs">
              <Clock className="w-3.5 h-3.5 text-green-400" />
              <span className="text-green-300 font-mono">{data.testTimeHours.toFixed(2)} h</span>
            </div>
          )}
        </div>

        {/* Tab bar */}
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex gap-1 pb-0">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-t-lg transition-colors ${
                  tab === t.id
                    ? 'bg-slate-50 text-slate-800'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                {t.icon}
                <span className="leading-tight">
                  {t.label}
                  {t.sublabel && <span className="hidden sm:inline"> {t.sublabel}</span>}
                </span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="bg-white rounded-b-xl rounded-tr-xl shadow-sm border border-slate-200 p-6 md:p-8">
          {tab === 'time' && <TestTimeCalc data={data} onChange={handleChange} />}
          {tab === 'area' && <AreaCalc data={data} onChange={handleChange} />}
          {tab === 'mass' && <MassLossCalc data={data} onChange={handleChange} />}
          {tab === 'electro' && <ElectrochemCalc data={data} onChange={handleChange} />}
          {tab === 'report' && <LabReport data={data} />}
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-between mt-4">
          <button
            onClick={() => {
              const idx = TABS.findIndex(t => t.id === tab);
              if (idx > 0) setTab(TABS[idx - 1].id);
            }}
            disabled={tab === 'time'}
            className="px-4 py-2 text-sm text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            ← Anterior
          </button>
          <button
            onClick={() => {
              const idx = TABS.findIndex(t => t.id === tab);
              if (idx < TABS.length - 1) setTab(TABS[idx + 1].id);
            }}
            disabled={tab === 'report'}
            className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            Próximo →
          </button>
        </div>
      </main>
    </div>
  );
}
