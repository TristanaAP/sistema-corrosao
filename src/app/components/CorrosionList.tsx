import { useState } from 'react';
import type { CorrosionIssue, Severity, Status } from '../types/corrosion';

interface Props {
  issues: CorrosionIssue[];
  onView: (issue: CorrosionIssue) => void;
  onEdit: (issue: CorrosionIssue) => void;
  onDelete: (id: string) => void;
  onUpdateStatus: (id: string, status: Status) => void;
  onAnalyzeAI: (id: string) => void;
}

export function CorrosionList({ issues, onView, onEdit, onDelete, onUpdateStatus, onAnalyzeAI }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSeverity, setFilterSeverity] = useState<Severity | ''>('');
  const [filterStatus, setFilterStatus] = useState<Status | ''>('');

  const filteredIssues = issues.filter(issue => {
    const matchesSearch = searchQuery === '' ||
      issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.equipment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSeverity = filterSeverity === '' || issue.severity === filterSeverity;
    const matchesStatus = filterStatus === '' || issue.status === filterStatus;

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const getSeverityColor = (severity: Severity) => {
    switch (severity) {
      case 'Baixa': return 'bg-blue-100 text-blue-800';
      case 'Moderada': return 'bg-yellow-100 text-yellow-800';
      case 'Alta': return 'bg-orange-100 text-orange-800';
      case 'Crítica': return 'bg-red-100 text-red-800';
    }
  };

  const getStatusColor = (status: Status) => {
    switch (status) {
      case 'Aberta': return 'bg-slate-100 text-slate-800';
      case 'Em inspeção': return 'bg-blue-100 text-blue-800';
      case 'Em tratamento': return 'bg-yellow-100 text-yellow-800';
      case 'Concluída': return 'bg-green-100 text-green-800';
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div>
      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Pesquisar por título, local, equipamento..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value as Severity | '')}
            className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
          >
            <option value="">Todas as severidades</option>
            <option value="Baixa">Baixa</option>
            <option value="Moderada">Moderada</option>
            <option value="Alta">Alta</option>
            <option value="Crítica">Crítica</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as Status | '')}
            className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
          >
            <option value="">Todos os status</option>
            <option value="Aberta">Aberta</option>
            <option value="Em inspeção">Em inspeção</option>
            <option value="Em tratamento">Em tratamento</option>
            <option value="Concluída">Concluída</option>
          </select>
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filteredIssues.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center text-slate-500">
            Nenhum registro encontrado.
          </div>
        ) : (
          filteredIssues.map(issue => (
            <div
              key={issue.id}
              className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow"
            >
              <div className="flex gap-4">
                {/* Image thumbnail */}
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                  {issue.images && issue.images.length > 0 ? (
                    <img
                      src={issue.images[0]}
                      alt="Corrosão"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                      Sem imagem
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold text-slate-800">{issue.title}</h3>
                      <div className="flex gap-2 mt-1 text-xs text-slate-500">
                        <span>{issue.equipment}</span>
                        {issue.location && (
                          <>
                            <span>•</span>
                            <span>{issue.location}</span>
                          </>
                        )}
                        <span>•</span>
                        <span>{issue.corrosionType}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 items-end">
                      <span className={`text-xs px-2 py-1 rounded ${getSeverityColor(issue.severity)}`}>
                        {issue.severity}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded ${getStatusColor(issue.status)}`}>
                        {issue.status}
                      </span>
                    </div>
                  </div>

                  {issue.description && (
                    <p className="text-sm text-slate-600 mb-2 line-clamp-2">
                      {issue.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="text-xs text-slate-400">
                      Criado em {formatDate(issue.createdAt)}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => onView(issue)}
                        className="text-xs px-3 py-1 border border-slate-300 rounded hover:bg-slate-50 transition-colors"
                      >
                        Ver detalhes
                      </button>
                      <button
                        onClick={() => onEdit(issue)}
                        className="text-xs px-3 py-1 border border-slate-300 rounded hover:bg-slate-50 transition-colors"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => onAnalyzeAI(issue.id)}
                        className="text-xs px-3 py-1 border border-purple-300 bg-purple-50 text-purple-700 rounded hover:bg-purple-100 transition-colors"
                      >
                        🤖 Analisar
                      </button>
                      {issue.status !== 'Em inspeção' && (
                        <button
                          onClick={() => onUpdateStatus(issue.id, 'Em inspeção')}
                          className="text-xs px-3 py-1 border border-blue-300 text-blue-700 rounded hover:bg-blue-50 transition-colors"
                        >
                          Inspecionar
                        </button>
                      )}
                      {issue.status !== 'Concluída' && (
                        <button
                          onClick={() => onUpdateStatus(issue.id, 'Concluída')}
                          className="text-xs px-3 py-1 border border-green-300 text-green-700 rounded hover:bg-green-50 transition-colors"
                        >
                          Concluir
                        </button>
                      )}
                      <button
                        onClick={() => onDelete(issue.id)}
                        className="text-xs px-3 py-1 border border-red-300 text-red-700 rounded hover:bg-red-50 transition-colors"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
