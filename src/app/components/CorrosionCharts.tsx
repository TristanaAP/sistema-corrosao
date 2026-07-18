import { useState, useEffect } from 'react';
import type { CorrosionIssue, EquipmentType } from '../types/corrosion';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface Props {
  issues: CorrosionIssue[];
}

const COLORS = ['#ea580c', '#f97316', '#fb923c', '#fdba74', '#fed7aa', '#2563eb', '#3b82f6', '#60a5fa'];

export function CorrosionCharts({ issues }: Props) {
  const [filterEquipment, setFilterEquipment] = useState<EquipmentType | ''>('');

  const filteredIssues = filterEquipment
    ? issues.filter(i => i.equipment === filterEquipment)
    : issues;

  // Equipment distribution
  const equipmentData = Object.entries(
    filteredIssues.reduce((acc, issue) => {
      acc[issue.equipment] = (acc[issue.equipment] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // Corrosion type distribution
  const corrosionTypeData = Object.entries(
    filteredIssues.reduce((acc, issue) => {
      acc[issue.corrosionType] = (acc[issue.corrosionType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // Severity distribution
  const severityData = Object.entries(
    filteredIssues.reduce((acc, issue) => {
      acc[issue.severity] = (acc[issue.severity] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // Status distribution
  const statusData = Object.entries(
    filteredIssues.reduce((acc, issue) => {
      acc[issue.status] = (acc[issue.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // Calculate metrics
  const totalIssues = filteredIssues.length;
  const criticalIssues = filteredIssues.filter(i => i.severity === 'Crítica').length;
  const openIssues = filteredIssues.filter(i => i.status !== 'Concluída').length;
  const avgCorrosionRate = filteredIssues
    .filter(i => i.corrosionRate)
    .reduce((sum, i) => sum + (i.corrosionRate || 0), 0) /
    (filteredIssues.filter(i => i.corrosionRate).length || 1);

  return (
    <div className="space-y-6">
      {/* Filter and KPIs */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-slate-800">Análise de Dados - PCM</h2>
          <select
            value={filterEquipment}
            onChange={(e) => setFilterEquipment(e.target.value as EquipmentType | '')}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
          >
            <option value="">Todos os equipamentos</option>
            <option value="Tubulação">Tubulação</option>
            <option value="Tanque">Tanque</option>
            <option value="Vaso de pressão">Vaso de pressão</option>
            <option value="Trocador de calor">Trocador de calor</option>
            <option value="Bomba">Bomba</option>
            <option value="Válvula">Válvula</option>
            <option value="Estrutura metálica">Estrutura metálica</option>
            <option value="Reator">Reator</option>
          </select>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg">
            <div className="text-sm text-orange-700 mb-1">Total de Registros</div>
            <div className="text-3xl font-bold text-orange-900">{totalIssues}</div>
          </div>
          <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg">
            <div className="text-sm text-red-700 mb-1">Casos Críticos</div>
            <div className="text-3xl font-bold text-red-900">{criticalIssues}</div>
          </div>
          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-lg">
            <div className="text-sm text-yellow-700 mb-1">Casos Abertos</div>
            <div className="text-3xl font-bold text-yellow-900">{openIssues}</div>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
            <div className="text-sm text-blue-700 mb-1">Taxa Média (mm/ano)</div>
            <div className="text-3xl font-bold text-blue-900">
              {avgCorrosionRate.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-2 gap-6">
        {/* Equipment Distribution */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Distribuição por Equipamento
          </h3>
          {equipmentData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={equipmentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#ea580c" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">
              Sem dados
            </div>
          )}
        </div>

        {/* Corrosion Type Distribution */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Tipos de Corrosão
          </h3>
          {corrosionTypeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={corrosionTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {corrosionTypeData.map((entry, index) => (
                    <Cell key={`corrosion-cell-${entry.name}-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">
              Sem dados
            </div>
          )}
        </div>

        {/* Severity Distribution */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Distribuição por Severidade
          </h3>
          {severityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={severityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#f97316" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">
              Sem dados
            </div>
          )}
        </div>

        {/* Status Distribution */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Status dos Registros
          </h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`status-cell-${entry.name}-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">
              Sem dados
            </div>
          )}
        </div>
      </div>

      {/* Critical Issues Table */}
      {criticalIssues > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Casos Críticos (Atenção Prioritária)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-slate-700">Título</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-slate-700">Equipamento</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-slate-700">Local</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-slate-700">Tipo</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-slate-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredIssues
                  .filter(i => i.severity === 'Crítica')
                  .map(issue => (
                    <tr key={issue.id} className="border-t border-slate-200">
                      <td className="px-4 py-3 text-sm">{issue.title}</td>
                      <td className="px-4 py-3 text-sm">{issue.equipment}</td>
                      <td className="px-4 py-3 text-sm">{issue.location}</td>
                      <td className="px-4 py-3 text-sm">{issue.corrosionType}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs px-2 py-1 rounded bg-yellow-100 text-yellow-800">
                          {issue.status}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
