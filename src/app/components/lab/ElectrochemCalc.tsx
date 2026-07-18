import type { LabData } from './labTypes';
import { calcElectroTC, calcStats, fmt } from './labTypes';

interface Props {
  data: LabData;
  onChange: (d: Partial<LabData>) => void;
}

const EXP_OPTIONS = ['-3', '-4', '-5', '-6', '-7', '-8'];

export function ElectrochemCalc({ data, onChange }: Props) {
  const updateElectro = (idx: number, field: string, value: string) => {
    const samples = data.samples.map((s, i) => {
      if (i !== idx) return s;
      const next = { ...s.electro, [field]: value };
      const tc = calcElectroTC(next);
      return { ...s, electro: { ...next, tc } };
    });
    onChange({ samples });
  };

  const tcs = data.samples.map(s => s.electro.tc);
  const { mean, stdDev } = calcStats(tcs);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-slate-800">Cálculo de Taxa de Corrosão Eletroquímica</h2>
        <p className="text-sm text-slate-500 mt-1">
          Fórmula: TC = K·Icorr·EW / D &nbsp;—&nbsp; K = 3,272×10⁻³ (ASTM G102)
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-slate-600 text-white">
              <th className="border border-slate-500 px-2 py-2 text-center w-8">#</th>
              <th className="border border-slate-500 px-2 py-2 text-center" colSpan={2}>I (corrente)</th>
              <th className="border border-slate-500 px-2 py-2 text-center">Área Eletrodo</th>
              <th className="border border-slate-500 px-2 py-2 text-center">Massa Atômica</th>
              <th className="border border-slate-500 px-2 py-2 text-center">Nº Elétrons</th>
              <th className="border border-slate-500 px-2 py-2 text-center">Densidade</th>
              <th className="border border-slate-500 px-2 py-2 text-center">TC</th>
            </tr>
            <tr className="bg-slate-500 text-white text-xs">
              <th className="border border-slate-400 px-1 py-1"></th>
              <th className="border border-slate-400 px-1 py-1">valor</th>
              <th className="border border-slate-400 px-1 py-1">×10^</th>
              <th className="border border-slate-400 px-1 py-1">cm²</th>
              <th className="border border-slate-400 px-1 py-1">g/mol</th>
              <th className="border border-slate-400 px-1 py-1">e⁻/mol</th>
              <th className="border border-slate-400 px-1 py-1">g/cm³</th>
              <th className="border border-slate-400 px-1 py-1">mm/ano</th>
            </tr>
          </thead>
          <tbody>
            {data.samples.map((s, i) => {
              const e = s.electro;
              return (
                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="border border-slate-200 px-2 py-2 text-center font-medium text-slate-500">{i + 1}</td>
                  {/* Current value */}
                  <td className="border border-slate-200 px-1 py-1">
                    <input
                      type="number"
                      value={e.currentValue}
                      onChange={ev => updateElectro(i, 'currentValue', ev.target.value)}
                      placeholder="valor"
                      className="w-full text-sm border border-slate-300 rounded px-2 py-1 text-center"
                    />
                  </td>
                  {/* Exponent */}
                  <td className="border border-slate-200 px-1 py-1">
                    <select
                      value={e.currentExp}
                      onChange={ev => updateElectro(i, 'currentExp', ev.target.value)}
                      className="w-full text-sm border border-slate-300 rounded px-1 py-1 bg-white"
                    >
                      {EXP_OPTIONS.map(exp => (
                        <option key={exp} value={exp}>{exp} A</option>
                      ))}
                    </select>
                  </td>
                  {/* Electrode area */}
                  <td className="border border-slate-200 px-1 py-1">
                    <input
                      type="number"
                      value={e.electrodeArea}
                      onChange={ev => updateElectro(i, 'electrodeArea', ev.target.value)}
                      placeholder="cm²"
                      className="w-full text-sm border border-slate-300 rounded px-2 py-1 text-center"
                    />
                  </td>
                  {/* Atomic mass */}
                  <td className="border border-slate-200 px-1 py-1">
                    <input
                      type="number"
                      value={e.atomicMass}
                      onChange={ev => updateElectro(i, 'atomicMass', ev.target.value)}
                      placeholder="g/mol"
                      className="w-full text-sm border border-slate-300 rounded px-2 py-1 text-center"
                    />
                  </td>
                  {/* Electrons */}
                  <td className="border border-slate-200 px-1 py-1">
                    <input
                      type="number"
                      value={e.electrons}
                      onChange={ev => updateElectro(i, 'electrons', ev.target.value)}
                      placeholder="e⁻/mol"
                      className="w-full text-sm border border-slate-300 rounded px-2 py-1 text-center"
                    />
                  </td>
                  {/* Density */}
                  <td className="border border-slate-200 px-1 py-1">
                    <input
                      type="number"
                      value={e.density}
                      onChange={ev => updateElectro(i, 'density', ev.target.value)}
                      placeholder="g/cm³"
                      className="w-full text-sm border border-slate-300 rounded px-2 py-1 text-center"
                    />
                  </td>
                  {/* TC result */}
                  <td className={`border border-slate-200 px-2 py-2 text-center font-mono font-semibold text-xs ${e.tc !== null ? 'text-purple-700 bg-purple-50' : 'text-slate-300'}`}>
                    {e.tc !== null ? fmt(e.tc, 6) : 'insira valores'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Statistics */}
      <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
        <div className={`rounded-lg border-2 px-6 py-4 text-center ${mean !== null ? 'bg-purple-50 border-purple-400' : 'bg-slate-50 border-slate-200'}`}>
          <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Taxa de Corrosão Média</p>
          <p className={`text-xl font-bold font-mono ${mean !== null ? 'text-purple-800' : 'text-slate-300'}`}>
            {mean !== null ? `${fmt(mean, 6)} mm/ano` : '—'}
          </p>
        </div>
        <div className={`rounded-lg border-2 px-6 py-4 text-center ${stdDev !== null ? 'bg-slate-100 border-slate-400' : 'bg-slate-50 border-slate-200'}`}>
          <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Desvio Padrão</p>
          <p className={`text-xl font-bold font-mono ${stdDev !== null ? 'text-slate-700' : 'text-slate-300'}`}>
            {stdDev !== null ? `± ${fmt(stdDev, 6)}` : '—'}
          </p>
        </div>
      </div>

      {/* Formula card */}
      <div className="max-w-xs mx-auto bg-white border-2 border-slate-400 rounded-xl px-8 py-5 text-center shadow-sm">
        <p className="text-2xl font-serif italic text-slate-800">
          TC = <span className="border-b-2 border-slate-700">K · Icorr · EW</span>
        </p>
        <p className="text-2xl font-serif italic text-slate-800 mt-1">D</p>
        <div className="mt-3 text-xs text-slate-500 space-y-0.5">
          <p>K = 3,272×10⁻³</p>
          <p>Icorr = I / Área (µA/cm²)</p>
          <p>EW = Massa Atômica / Nº Elétrons (g/eq)</p>
          <p>D = Densidade (g/cm³)</p>
        </div>
      </div>
    </div>
  );
}
