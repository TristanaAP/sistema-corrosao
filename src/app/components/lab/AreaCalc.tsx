import type { LabData, SampleShape } from './labTypes';
import { calcArea, fmt } from './labTypes';

interface Props {
  data: LabData;
  onChange: (d: Partial<LabData>) => void;
}

const SHAPE_LABELS: Record<string, string> = {
  cilindrica: 'Cilíndrica',
  cubica: 'Cúbica',
  retangular: 'Retangular',
};

function ShapeIcon({ shape }: { shape: SampleShape }) {
  if (shape === 'cilindrica') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="2">
        <ellipse cx="40" cy="20" rx="28" ry="10" />
        <ellipse cx="40" cy="60" rx="28" ry="10" />
        <line x1="12" y1="20" x2="12" y2="60" />
        <line x1="68" y1="20" x2="68" y2="60" />
        <text x="34" y="44" fontSize="9" fill="currentColor" stroke="none" className="text-slate-500">H</text>
        <text x="52" y="18" fontSize="9" fill="currentColor" stroke="none" className="text-slate-500">Ø</text>
      </svg>
    );
  }
  if (shape === 'cubica') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="15" y="25" width="40" height="40" />
        <line x1="15" y1="25" x2="30" y2="10" />
        <line x1="55" y1="25" x2="70" y2="10" />
        <line x1="55" y1="65" x2="70" y2="50" />
        <line x1="30" y1="10" x2="70" y2="10" />
        <line x1="70" y1="10" x2="70" y2="50" />
        <text x="33" y="48" fontSize="9" fill="currentColor" stroke="none">L</text>
        <text x="18" y="48" fontSize="9" fill="currentColor" stroke="none">H</text>
      </svg>
    );
  }
  if (shape === 'retangular') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="10" y="30" width="45" height="35" />
        <line x1="10" y1="30" x2="25" y2="15" />
        <line x1="55" y1="30" x2="70" y2="15" />
        <line x1="55" y1="65" x2="70" y2="50" />
        <line x1="25" y1="15" x2="70" y2="15" />
        <line x1="70" y1="15" x2="70" y2="50" />
        <text x="14" y="50" fontSize="8" fill="currentColor" stroke="none">H</text>
        <text x="30" y="70" fontSize="8" fill="currentColor" stroke="none">L</text>
        <text x="60" y="36" fontSize="8" fill="currentColor" stroke="none">W</text>
      </svg>
    );
  }
  return null;
}

export function AreaCalc({ data, onChange }: Props) {
  const updateSample = (idx: number, areaData: Partial<typeof data.samples[0]['area']>) => {
    const samples = data.samples.map((s, i) => {
      if (i !== idx) return s;
      const next = { ...s.area, ...areaData };
      const computed = calcArea(next);
      return { ...s, area: { ...next, ...computed } };
    });
    onChange({ samples });
  };

  const handleShape = (idx: number, shape: SampleShape) => {
    updateSample(idx, { shape, h: '', diameter: '', l: '', w: '', area: null, solutionQty: null });
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-slate-800">Cálculo de Área Exposta</h2>
        <p className="text-sm text-slate-500 mt-1">Dimensões em centímetros (cm)</p>
      </div>

      {/* Shape legend */}
      <div className="flex justify-center gap-8 text-slate-500 py-2">
        {(['cilindrica', 'cubica', 'retangular'] as SampleShape[]).map(s => (
          <div key={s} className="flex flex-col items-center gap-1">
            <ShapeIcon shape={s} />
            <span className="text-xs">{SHAPE_LABELS[s]}</span>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-slate-700 text-white">
              <th className="border border-slate-600 px-2 py-2 text-center w-8">#</th>
              <th className="border border-slate-600 px-2 py-2 text-center w-32">Amostra</th>
              <th className="border border-slate-600 px-2 py-2 text-center" colSpan={4}>Dimensões (cm)</th>
              <th className="border border-slate-600 px-2 py-2 text-center w-36">Área Exposta</th>
              <th className="border border-slate-600 px-2 py-2 text-center w-36">Qtd. Solução</th>
            </tr>
            <tr className="bg-slate-600 text-white text-xs">
              <th className="border border-slate-500 px-1 py-1"></th>
              <th className="border border-slate-500 px-1 py-1">Forma</th>
              <th className="border border-slate-500 px-1 py-1 text-center">H</th>
              <th className="border border-slate-500 px-1 py-1 text-center">Ø / L</th>
              <th className="border border-slate-500 px-1 py-1 text-center">W</th>
              <th className="border border-slate-500 px-1 py-1 text-center"></th>
              <th className="border border-slate-500 px-1 py-1 text-center">cm²</th>
              <th className="border border-slate-500 px-1 py-1 text-center">ml</th>
            </tr>
          </thead>
          <tbody>
            {data.samples.map((s, i) => {
              const a = s.area;
              const shape = a.shape;
              return (
                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="border border-slate-200 px-2 py-2 text-center font-medium text-slate-600">{i + 1}</td>
                  <td className="border border-slate-200 px-2 py-2">
                    <select
                      value={shape}
                      onChange={e => handleShape(i, e.target.value as SampleShape)}
                      className="w-full text-sm border border-slate-300 rounded px-1 py-1 bg-white"
                    >
                      <option value="">—</option>
                      <option value="cilindrica">Cilíndrica</option>
                      <option value="cubica">Cúbica</option>
                      <option value="retangular">Retangular</option>
                    </select>
                  </td>
                  {/* H */}
                  <td className="border border-slate-200 px-1 py-2">
                    <input
                      type="number"
                      placeholder="H"
                      value={a.h}
                      disabled={!shape}
                      onChange={e => updateSample(i, { h: e.target.value })}
                      className="w-full text-sm border border-slate-300 rounded px-2 py-1 text-center disabled:bg-slate-100 disabled:text-slate-400"
                    />
                  </td>
                  {/* Ø / L */}
                  <td className="border border-slate-200 px-1 py-2">
                    {shape === 'cilindrica' ? (
                      <input
                        type="number"
                        placeholder="Ø"
                        value={a.diameter}
                        onChange={e => updateSample(i, { diameter: e.target.value })}
                        className="w-full text-sm border border-slate-300 rounded px-2 py-1 text-center"
                      />
                    ) : shape === 'cubica' || shape === 'retangular' ? (
                      <input
                        type="number"
                        placeholder="L"
                        value={a.l}
                        onChange={e => updateSample(i, { l: e.target.value })}
                        className="w-full text-sm border border-slate-300 rounded px-2 py-1 text-center"
                      />
                    ) : (
                      <input disabled className="w-full text-sm border border-slate-200 rounded px-2 py-1 text-center bg-slate-100" />
                    )}
                  </td>
                  {/* W (retangular only) */}
                  <td className="border border-slate-200 px-1 py-2">
                    {shape === 'retangular' ? (
                      <input
                        type="number"
                        placeholder="W"
                        value={a.w}
                        onChange={e => updateSample(i, { w: e.target.value })}
                        className="w-full text-sm border border-slate-300 rounded px-2 py-1 text-center"
                      />
                    ) : (
                      <input disabled className="w-full text-sm border border-slate-200 rounded px-2 py-1 text-center bg-slate-100" placeholder="—" />
                    )}
                  </td>
                  <td className="border border-slate-200 px-1 py-2"></td>
                  {/* Area */}
                  <td className="border border-slate-200 px-2 py-2 text-center font-mono text-green-700 font-semibold text-xs">
                    {a.area !== null ? `${fmt(a.area, 7)} cm²` : <span className="text-slate-300">— cm²</span>}
                  </td>
                  {/* Solution */}
                  <td className="border border-slate-200 px-2 py-2 text-center font-mono text-blue-700 font-semibold text-xs">
                    {a.solutionQty !== null ? `${fmt(a.solutionQty, 6)} ml` : <span className="text-slate-300">— ml</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="text-xs text-slate-400 text-center space-y-1">
        <p>Cilíndrica: A = π·Ø·H + π·(Ø/2)² &nbsp;|&nbsp; Cúbica: A = 4·L·H + L² &nbsp;|&nbsp; Retangular: A = 2·(L·W + L·H + W·H)</p>
        <p>Quantidade de solução = Área × 20 ml/cm²</p>
      </div>
    </div>
  );
}
