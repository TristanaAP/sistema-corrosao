import { useRef } from 'react';
import { Download, Printer } from 'lucide-react';
import type { LabData } from './labTypes';
import { calcStats, fmt } from './labTypes';

interface Props {
  data: LabData;
}

export function LabReport({ data }: Props) {
  const reportRef = useRef<HTMLDivElement>(null);

  const massRates = data.samples.map(s => s.mass.corrosionRate);
  const electroTCs = data.samples.map(s => s.electro.tc);
  const { mean: massMean, stdDev: massStd } = calcStats(massRates);
  const { mean: electroMean, stdDev: electroStd } = calcStats(electroTCs);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadHTML = () => {
    if (!reportRef.current) return;
    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Relatório Laboratório de Corrosão</title>
<style>
  body { font-family: Arial, sans-serif; font-size: 12px; color: #1e293b; max-width: 900px; margin: 0 auto; padding: 20px; }
  h1 { text-align: center; color: #1e3a5f; font-size: 18px; border-bottom: 2px solid #1e3a5f; pb: 8px; }
  h2 { font-size: 14px; color: #374151; margin-top: 16px; border-left: 4px solid #f59e0b; padding-left: 8px; }
  table { width: 100%; border-collapse: collapse; margin: 8px 0; }
  th { background: #374151; color: white; padding: 6px 8px; text-align: center; }
  td { border: 1px solid #d1d5db; padding: 5px 8px; text-align: center; }
  tr:nth-child(even) td { background: #f9fafb; }
  .result-box { display: inline-block; background: #fef3c7; border: 1px solid #f59e0b; border-radius: 6px; padding: 8px 16px; margin: 4px; text-align: center; }
  .result-label { font-size: 10px; color: #6b7280; text-transform: uppercase; }
  .result-value { font-size: 14px; font-weight: bold; font-family: monospace; color: #92400e; }
  .footer { margin-top: 24px; font-size: 10px; color: #9ca3af; text-align: center; border-top: 1px solid #e5e7eb; padding-top: 8px; }
</style>
</head>
<body>
${reportRef.current.innerHTML}
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-corrosao-${new Date().toISOString().split('T')[0]}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasAnyData = data.testTimeHours !== null ||
    data.samples.some(s => s.area.area !== null || s.mass.corrosionRate !== null || s.electro.tc !== null);

  if (!hasAnyData) {
    return (
      <div className="text-center py-20 text-slate-400">
        <p className="text-4xl mb-4">📋</p>
        <p className="text-lg font-medium">Nenhum dado calculado ainda</p>
        <p className="text-sm mt-2">Preencha os dados nas abas anteriores para gerar o relatório.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">Relatório de Laboratório</h2>
          <p className="text-sm text-slate-500">Resumo de todos os cálculos realizados</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-slate-700 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <Printer className="w-4 h-4" />
            Imprimir / PDF
          </button>
          <button
            onClick={handleDownloadHTML}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Baixar HTML
          </button>
        </div>
      </div>

      {/* Report content */}
      <div ref={reportRef} className="bg-white border border-slate-200 rounded-xl p-8 space-y-8 print:shadow-none print:border-none">
        {/* Header */}
        <div className="text-center border-b-2 border-slate-700 pb-6">
          <h1 className="text-2xl font-bold text-slate-800">Relatório de Laboratório de Corrosão</h1>
          <p className="text-sm text-slate-500 mt-1">Gerado em: {new Date().toLocaleString('pt-BR')}</p>
        </div>

        {/* Section 1: Test Time */}
        {data.testTimeHours !== null && (
          <section>
            <h2 className="text-base font-semibold text-slate-700 border-l-4 border-blue-500 pl-3 mb-3">
              1. Tempo de Ensaio
            </h2>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="bg-slate-50 rounded-lg p-3 text-center">
                <p className="text-xs text-slate-500">Início</p>
                <p className="font-medium">{data.startDate} {data.startTime}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3 text-center">
                <p className="text-xs text-slate-500">Término</p>
                <p className="font-medium">{data.endDate} {data.endTime}</p>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                <p className="text-xs text-blue-500">Tempo Total</p>
                <p className="font-bold text-blue-800 font-mono">{fmt(data.testTimeHours, 6)} h</p>
              </div>
            </div>
          </section>
        )}

        {/* Section 2: Areas */}
        {data.samples.some(s => s.area.area !== null) && (
          <section>
            <h2 className="text-base font-semibold text-slate-700 border-l-4 border-green-500 pl-3 mb-3">
              2. Área Exposta das Amostras
            </h2>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-600 text-white">
                  <th className="border border-slate-500 px-3 py-2">#</th>
                  <th className="border border-slate-500 px-3 py-2">Forma</th>
                  <th className="border border-slate-500 px-3 py-2">Dimensões (cm)</th>
                  <th className="border border-slate-500 px-3 py-2">Área (cm²)</th>
                  <th className="border border-slate-500 px-3 py-2">Solução (ml)</th>
                </tr>
              </thead>
              <tbody>
                {data.samples.map((s, i) => {
                  const a = s.area;
                  if (!a.shape) return null;
                  const dims = a.shape === 'cilindrica'
                    ? `H=${a.h}, Ø=${a.diameter}`
                    : a.shape === 'cubica'
                    ? `H=${a.h}, L=${a.l}`
                    : `H=${a.h}, L=${a.l}, W=${a.w}`;
                  return (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                      <td className="border border-slate-200 px-3 py-2 text-center">{i + 1}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center capitalize">{a.shape}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center font-mono text-xs">{dims}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center font-mono text-green-700 font-semibold">
                        {a.area !== null ? fmt(a.area, 7) : '—'}
                      </td>
                      <td className="border border-slate-200 px-3 py-2 text-center font-mono text-blue-700">
                        {a.solutionQty !== null ? fmt(a.solutionQty, 4) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}

        {/* Section 3: Mass Loss */}
        {data.samples.some(s => s.mass.corrosionRate !== null) && (
          <section>
            <h2 className="text-base font-semibold text-slate-700 border-l-4 border-amber-500 pl-3 mb-3">
              3. Taxa de Corrosão por Perda de Massa — TPC = K·W / (ρ·A·t)
            </h2>
            <table className="w-full text-sm border-collapse mb-4">
              <thead>
                <tr className="bg-amber-800 text-white">
                  <th className="border border-amber-700 px-3 py-2">#</th>
                  <th className="border border-amber-700 px-3 py-2">Forma</th>
                  <th className="border border-amber-700 px-3 py-2">ρ (g/cm³)</th>
                  <th className="border border-amber-700 px-3 py-2">t (h)</th>
                  <th className="border border-amber-700 px-3 py-2">A (cm²)</th>
                  <th className="border border-amber-700 px-3 py-2">M.Inicial (g)</th>
                  <th className="border border-amber-700 px-3 py-2">M.Final (g)</th>
                  <th className="border border-amber-700 px-3 py-2">Taxa (mm/ano)</th>
                </tr>
              </thead>
              <tbody>
                {data.samples.map((s, i) => {
                  const m = s.mass;
                  if (!m.density && !m.massInitial) return null;
                  return (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-orange-50'}>
                      <td className="border border-slate-200 px-3 py-2 text-center">{i + 1}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center capitalize text-xs">{s.area.shape || '—'}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center">{m.density || '—'}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center font-mono text-xs">{data.testTimeHours ? fmt(data.testTimeHours, 2) : '—'}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center font-mono text-xs">{s.area.area !== null ? fmt(s.area.area, 4) : '—'}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center">{m.massInitial || '—'}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center">{m.massFinal || '—'}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center font-mono font-bold text-red-700">
                        {m.corrosionRate !== null ? fmt(m.corrosionRate, 7) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="flex gap-4">
              <div className="flex-1 bg-amber-50 border border-amber-300 rounded-lg p-3 text-center">
                <p className="text-xs text-amber-600">Taxa Média</p>
                <p className="font-bold font-mono text-amber-800">{massMean !== null ? `${fmt(massMean, 9)} mm/ano` : '—'}</p>
              </div>
              <div className="flex-1 bg-slate-100 border border-slate-300 rounded-lg p-3 text-center">
                <p className="text-xs text-slate-500">Desvio Padrão</p>
                <p className="font-bold font-mono text-slate-700">{massStd !== null ? `± ${fmt(massStd, 9)}` : '—'}</p>
              </div>
            </div>
          </section>
        )}

        {/* Section 4: Electrochemical */}
        {data.samples.some(s => s.electro.tc !== null) && (
          <section>
            <h2 className="text-base font-semibold text-slate-700 border-l-4 border-purple-500 pl-3 mb-3">
              4. Taxa de Corrosão Eletroquímica — TC = K·Icorr·EW / D
            </h2>
            <table className="w-full text-sm border-collapse mb-4">
              <thead>
                <tr className="bg-slate-600 text-white">
                  <th className="border border-slate-500 px-3 py-2">#</th>
                  <th className="border border-slate-500 px-3 py-2">I (A)</th>
                  <th className="border border-slate-500 px-3 py-2">Área (cm²)</th>
                  <th className="border border-slate-500 px-3 py-2">MA (g/mol)</th>
                  <th className="border border-slate-500 px-3 py-2">n (e⁻)</th>
                  <th className="border border-slate-500 px-3 py-2">D (g/cm³)</th>
                  <th className="border border-slate-500 px-3 py-2">TC (mm/ano)</th>
                </tr>
              </thead>
              <tbody>
                {data.samples.map((s, i) => {
                  const e = s.electro;
                  if (!e.currentValue) return null;
                  const I = parseFloat(e.currentValue) * Math.pow(10, parseFloat(e.currentExp));
                  return (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                      <td className="border border-slate-200 px-3 py-2 text-center">{i + 1}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center font-mono text-xs">{I.toExponential(3)}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center">{e.electrodeArea || '—'}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center">{e.atomicMass || '—'}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center">{e.electrons || '—'}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center">{e.density || '—'}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center font-mono font-bold text-purple-700">
                        {e.tc !== null ? fmt(e.tc, 6) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="flex gap-4">
              <div className="flex-1 bg-purple-50 border border-purple-300 rounded-lg p-3 text-center">
                <p className="text-xs text-purple-600">Taxa Média</p>
                <p className="font-bold font-mono text-purple-800">{electroMean !== null ? `${fmt(electroMean, 6)} mm/ano` : '—'}</p>
              </div>
              <div className="flex-1 bg-slate-100 border border-slate-300 rounded-lg p-3 text-center">
                <p className="text-xs text-slate-500">Desvio Padrão</p>
                <p className="font-bold font-mono text-slate-700">{electroStd !== null ? `± ${fmt(electroStd, 6)}` : '—'}</p>
              </div>
            </div>
          </section>
        )}

        {/* Footer */}
        <div className="border-t border-slate-200 pt-4 text-xs text-slate-400 text-center">
          <p>Sistema de Gestão de Corrosão — PCM | Relatório gerado automaticamente</p>
          <p className="mt-1">Normas: ASTM G31 (Perda de Massa) · ASTM G102 (Eletroquímica)</p>
        </div>
      </div>

      <p className="text-xs text-center text-slate-400">
        Para salvar como PDF, use Imprimir → Salvar como PDF no seu navegador.
      </p>
    </div>
  );
}
