import { Clock } from 'lucide-react';
import type { LabData } from './labTypes';
import { calcTestTime } from './labTypes';

interface Props {
  data: LabData;
  onChange: (d: Partial<LabData>) => void;
}

export function TestTimeCalc({ data, onChange }: Props) {
  const handleChange = (field: keyof LabData, value: string) => {
    const next = { ...data, [field]: value };
    next.testTimeHours = calcTestTime(next.startDate, next.startTime, next.endDate, next.endTime);
    onChange(next);
  };

  const hours = data.testTimeHours;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-slate-800">Cálculo Tempo de Ensaio</h2>
        <p className="text-sm text-slate-500 mt-1">Insira as datas de início e término do ensaio</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
        {/* Início */}
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
          <div className="bg-blue-700 text-white text-center py-2 text-sm font-semibold">
            Data Início
          </div>
          <div className="grid grid-cols-2 border-b border-slate-200">
            <div className="text-center py-1 text-xs text-slate-500 border-r border-slate-200">(DD/MM/AAAA)</div>
            <div className="text-center py-1 text-xs text-slate-500">(HH:MM)</div>
          </div>
          <div className="grid grid-cols-2">
            <div className="border-r border-slate-200 p-2">
              <input
                type="date"
                value={data.startDate}
                onChange={e => handleChange('startDate', e.target.value)}
                className="w-full text-sm text-center border-0 outline-none bg-transparent text-slate-700"
              />
            </div>
            <div className="p-2">
              <input
                type="time"
                value={data.startTime}
                onChange={e => handleChange('startTime', e.target.value)}
                className="w-full text-sm text-center border-0 outline-none bg-transparent text-slate-700"
              />
            </div>
          </div>
        </div>

        {/* Término */}
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
          <div className="bg-blue-700 text-white text-center py-2 text-sm font-semibold">
            Data Término
          </div>
          <div className="grid grid-cols-2 border-b border-slate-200">
            <div className="text-center py-1 text-xs text-slate-500 border-r border-slate-200">(DD/MM/AAAA)</div>
            <div className="text-center py-1 text-xs text-slate-500">(HH:MM)</div>
          </div>
          <div className="grid grid-cols-2">
            <div className="border-r border-slate-200 p-2">
              <input
                type="date"
                value={data.endDate}
                onChange={e => handleChange('endDate', e.target.value)}
                className="w-full text-sm text-center border-0 outline-none bg-transparent text-slate-700"
              />
            </div>
            <div className="p-2">
              <input
                type="time"
                value={data.endTime}
                onChange={e => handleChange('endTime', e.target.value)}
                className="w-full text-sm text-center border-0 outline-none bg-transparent text-slate-700"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Result */}
      <div className="flex justify-center">
        <div className={`flex items-center gap-4 px-8 py-5 rounded-lg border-2 shadow-sm transition-all ${
          hours !== null
            ? 'bg-green-50 border-green-400'
            : 'bg-slate-50 border-slate-200'
        }`}>
          <Clock className={`w-8 h-8 ${hours !== null ? 'text-green-600' : 'text-slate-400'}`} />
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">Tempo Total de Ensaio</p>
            <p className={`text-2xl font-bold font-mono mt-0.5 ${hours !== null ? 'text-green-700' : 'text-slate-400'}`}>
              {hours !== null ? `${hours.toFixed(6)} h` : '— aguardando datas —'}
            </p>
          </div>
        </div>
      </div>

      {hours !== null && (
        <div className="max-w-2xl mx-auto bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="grid grid-cols-3 gap-4 text-center text-sm">
            <div>
              <p className="text-blue-500 text-xs">Horas</p>
              <p className="font-bold text-blue-800">{hours.toFixed(4)}</p>
            </div>
            <div>
              <p className="text-blue-500 text-xs">Dias</p>
              <p className="font-bold text-blue-800">{(hours / 24).toFixed(4)}</p>
            </div>
            <div>
              <p className="text-blue-500 text-xs">Semanas</p>
              <p className="font-bold text-blue-800">{(hours / 168).toFixed(4)}</p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-2xl mx-auto text-xs text-slate-400 text-center">
        O tempo calculado é automaticamente utilizado no cálculo de Taxa de Corrosão por Perda de Massa.
      </div>
    </div>
  );
}
