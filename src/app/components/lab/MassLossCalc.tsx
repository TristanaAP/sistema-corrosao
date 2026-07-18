import type { LabData } from './labTypes';
import { calcCorrosionRate, calcStats, fmt } from './labTypes';

interface Props {
  data: LabData;
  onChange: (d: Partial<LabData>) => void;
}

export function MassLossCalc({ data, onChange }: Props) {
  const timeH = data.testTimeHours;

  const updateMass = (idx: number, field: string, value: string) => {
    const samples = data.samples.map((s, i) => {
      if (i !== idx) return s;
      const next = { ...s.mass, [field]: value };
      const rate = calcCorrosionRate(next, s.area.area, timeH);
      return { ...s, mass: { ...next, corrosionRate: rate } };
    });
    onChange({ samples });
  };

  const rates = data.samples.map(s => s.mass.corrosionRate);
  const { mean, stdDev } = calcStats(rates);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-slate-800">Cálculo de Taxa de Corrosão por Perda de Massa</h2>
        <p className="text-sm text-slate-500 mt-1">
          Fórmula: TPC = K·W / (ρ·A·t) &nbsp;—&nbsp; K = 87600
        </p>
      </div>

      {/* Status bar showing linked data */}
      <div className="flex gap-4 max-w-3xl mx-auto">
        <div className={`flex-1 rounded-lg px-4 py-2 text-sm text-center ${timeH ? 'bg-green-50 border border-green-300 text-green-700' : 'bg-amber-50 border border-amber-300 text-amber-700'}`}>
          <span className="font-medium">Tempo:</span>{' '}
          {timeH ? `${timeH.toFixed(4)} h` : 'Não definido — configure na aba Tempo'}
        </div>
        <div className="flex-1 rounded-lg px-4 py-2 text-sm text-center bg-blue-50 border border-blue-200 text-blue-700">
          <span className="font-medium">Áreas:</span>{' '}
          {data.samples.filter(s => s.area.area !== null).length} / 5 amostras configuradas
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-amber-800 text-white">
              <th className="border border-amber-700 px-2 py-2 text-center w-8">#</th>
              <th className="border border-amber-700 px-2 py-2 text-center">Amostra</th>
              <th className="border border-amber-700 px-2 py-2 text-center">Densidade</th>
              <th className="border border-amber-700 px-2 py-2 text-center">Tempo</th>
              <th className="border border-amber-700 px-2 py-2 text-center">Área</th>
              <th className="border border-amber-700 px-2 py-2 text-center">Massa Inicial</th>
              <th className="border border-amber-700 px-2 py-2 text-center">Massa Final</th>
              <th className="border border-amber-700 px-2 py-2 text-center">Taxa</th>
            </tr>
            <tr className="bg-amber-700 text-white text-xs">
              <th className="border border-amber-600 px-1 py-1"></th>
              <th className="border border-amber-600 px-1 py-1">Forma</th>
              <th className="border border-amber-600 px-1 py-1">g/cm³</th>
              <th className="border border-amber-600 px-1 py-1">hora</th>
              <th className="border border-amber-600 px-1 py-1">cm²</th>
              <th className="border border-amber-600 px-1 py-1">g</th>
              <th className="border border-amber-600 px-1 py-1">g</th>
              <th className="border border-amber-600 px-1 py-1">mm/ano</th>
            </tr>
          </thead>
          <tbody>
            {data.samples.map((s, i) => {
              const m = s.mass;
              const a = s.area;
              const shape = a.shape ? (a.shape.charAt(0).toUpperCase() + a.shape.slice(1)) : '—';
              return (
                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-orange-50'}>
                  <td className="border border-slate-200 px-2 py-2 text-center font-medium text-slate-500">{i + 1}</td>
                  <td className="border border-slate-200 px-2 py-2 text-center text-xs text-amber-700 font-medium">{shape}</td>
                  {/* Density */}
                  <td className="border border-slate-200 px-1 py-1">
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        value={m.density}
                        onChange={e => updateMass(i, 'density', e.target.value)}
                        placeholder="1"
                        className="w-full text-sm border border-slate-300 rounded px-2 py-1 text-center"
                      />
                    </div>
                  </td>
                  {/* Time (auto) */}
                  <td className="border border-slate-200 px-2 py-2 text-center text-xs font-mono text-slate-600">
                    {timeH ? timeH.toFixed(2) : <span className="text-slate-300">—</span>}
                  </td>
                  {/* Area (auto from tab 2) */}
                  <td className="border border-slate-200 px-2 py-2 text-center text-xs font-mono text-green-700">
                    {a.area !== null ? fmt(a.area, 4) : <span className="text-slate-300">—</span>}
                  </td>
                  {/* Mass initial */}
                  <td className="border border-slate-200 px-1 py-1">
                    <input
                      type="number"
                      value={m.massInitial}
                      onChange={e => updateMass(i, 'massInitial', e.target.value)}
                      placeholder="g"
                      className="w-full text-sm border border-slate-300 rounded px-2 py-1 text-center"
                    />
                  </td>
                  {/* Mass final */}
                  <td className="border border-slate-200 px-1 py-1">
                    <input
                      type="number"
                      value={m.massFinal}
                      onChange={e => updateMass(i, 'massFinal', e.target.value)}
                      placeholder="g"
                      className="w-full text-sm border border-slate-300 rounded px-2 py-1 text-center"
                    />
                  </td>
                  {/* Rate */}
                  <td className={`border border-slate-200 px-2 py-2 text-center font-mono font-semibold text-xs ${m.corrosionRate !== null ? 'text-red-700 bg-red-50' : 'text-slate-300'}`}>
                    {m.corrosionRate !== null ? fmt(m.corrosionRate, 7) : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Statistics */}
      <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
        <div className={`rounded-lg border-2 px-6 py-4 text-center ${mean !== null ? 'bg-amber-50 border-amber-400' : 'bg-slate-50 border-slate-200'}`}>
          <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Taxa de Corrosão Média</p>
          <p className={`text-xl font-bold font-mono ${mean !== null ? 'text-amber-800' : 'text-slate-300'}`}>
            {mean !== null ? `${fmt(mean, 9)} mm/ano` : '—'}
          </p>
        </div>
        <div className={`rounded-lg border-2 px-6 py-4 text-center ${stdDev !== null ? 'bg-slate-100 border-slate-400' : 'bg-slate-50 border-slate-200'}`}>
          <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Desvio Padrão</p>
          <p className={`text-xl font-bold font-mono ${stdDev !== null ? 'text-slate-700' : 'text-slate-300'}`}>
            {stdDev !== null ? `± ${fmt(stdDev, 9)}` : '—'}
          </p>
        </div>
      </div>

      {/* Formula card */}
      <div className="max-w-xs mx-auto bg-white border-2 border-amber-300 rounded-xl px-8 py-5 text-center shadow-sm">
        <p className="text-2xl font-serif italic text-slate-800">
          TPC = <span className="border-b-2 border-slate-700">K · W</span>
        </p>
        <p className="text-2xl font-serif italic text-slate-800">
          ρ · A · t
        </p>
        <div className="mt-3 text-xs text-slate-500 space-y-0.5">
          <p>K = 87600 &nbsp;|&nbsp; W = perda de massa (g)</p>
          <p>ρ = densidade (g/cm³) &nbsp;|&nbsp; A = área (cm²) &nbsp;|&nbsp; t = tempo (h)</p>
        </div>
      </div>
    </div>
  );
}
