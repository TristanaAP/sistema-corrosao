import type { CorrosionIssue, Status } from '../types/corrosion';

interface Props {
  issue: CorrosionIssue;
  onClose: () => void;
  onUpdateStatus: (id: string, status: Status) => void;
}

export function CorrosionModal({ issue, onClose, onUpdateStatus }: Props) {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Baixa': return 'bg-blue-100 text-blue-800';
      case 'Moderada': return 'bg-yellow-100 text-yellow-800';
      case 'Alta': return 'bg-orange-100 text-orange-800';
      case 'Crítica': return 'bg-red-100 text-red-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-800">Detalhes do Registro</h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-700 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="p-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Left Column - Details */}
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2">{issue.title}</h3>
                <div className="flex gap-2">
                  <span className={`text-xs px-2 py-1 rounded ${getSeverityColor(issue.severity)}`}>
                    {issue.severity}
                  </span>
                  <span className="text-xs px-2 py-1 rounded bg-slate-100 text-slate-800">
                    {issue.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <div className="text-xs text-slate-500 mb-1">Equipamento</div>
                  <div className="text-sm font-medium text-slate-800">{issue.equipment}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 mb-1">Local / TAG</div>
                  <div className="text-sm font-medium text-slate-800">{issue.location || '-'}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 mb-1">Tipo de Corrosão</div>
                  <div className="text-sm font-medium text-slate-800">{issue.corrosionType}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 mb-1">Material</div>
                  <div className="text-sm font-medium text-slate-800">{issue.material || '-'}</div>
                </div>
              </div>

              {/* Technical Measurements */}
              <div className="border-t border-slate-200 pt-4">
                <h4 className="text-sm font-semibold text-slate-700 mb-3">Medições Técnicas</h4>
                <div className="grid grid-cols-2 gap-3">
                  {issue.thickness && (
                    <div>
                      <div className="text-xs text-slate-500">Espessura Atual</div>
                      <div className="text-sm font-medium text-slate-800">{issue.thickness} mm</div>
                    </div>
                  )}
                  {issue.originalThickness && (
                    <div>
                      <div className="text-xs text-slate-500">Espessura Original</div>
                      <div className="text-sm font-medium text-slate-800">{issue.originalThickness} mm</div>
                    </div>
                  )}
                  {issue.corrosionRate && (
                    <div>
                      <div className="text-xs text-slate-500">Taxa de Corrosão</div>
                      <div className="text-sm font-medium text-orange-600">{issue.corrosionRate} mm/ano</div>
                    </div>
                  )}
                  {issue.affectedArea && (
                    <div>
                      <div className="text-xs text-slate-500">Área Afetada</div>
                      <div className="text-sm font-medium text-slate-800">{issue.affectedArea} m²</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Protection and Treatment */}
              <div className="border-t border-slate-200 pt-4">
                <h4 className="text-sm font-semibold text-slate-700 mb-3">Proteção e Tratamento</h4>
                <div className="space-y-2">
                  <div>
                    <div className="text-xs text-slate-500">Método de Proteção</div>
                    <div className="text-sm text-slate-800">{issue.protectionMethod || '-'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Condição do Revestimento</div>
                    <div className="text-sm text-slate-800">{issue.coatingCondition || '-'}</div>
                  </div>
                  {issue.treatment && (
                    <div>
                      <div className="text-xs text-slate-500">Tratamento Aplicado</div>
                      <div className="text-sm text-slate-800">{issue.treatment}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Environmental Factors */}
              {(issue.temperature || issue.humidity || issue.chemicalExposure) && (
                <div className="border-t border-slate-200 pt-4">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">Fatores Ambientais</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {issue.temperature && (
                      <div>
                        <div className="text-xs text-slate-500">Temperatura</div>
                        <div className="text-sm text-slate-800">{issue.temperature}°C</div>
                      </div>
                    )}
                    {issue.humidity && (
                      <div>
                        <div className="text-xs text-slate-500">Umidade</div>
                        <div className="text-sm text-slate-800">{issue.humidity}%</div>
                      </div>
                    )}
                    {issue.chemicalExposure && (
                      <div className="col-span-2">
                        <div className="text-xs text-slate-500">Exposição Química</div>
                        <div className="text-sm text-slate-800">{issue.chemicalExposure}</div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Description */}
              {issue.description && (
                <div className="border-t border-slate-200 pt-4">
                  <h4 className="text-sm font-semibold text-slate-700 mb-2">Descrição</h4>
                  <p className="text-sm text-slate-600">{issue.description}</p>
                </div>
              )}

              {/* Recommendations */}
              {issue.recommendations && (
                <div className="border-t border-slate-200 pt-4">
                  <h4 className="text-sm font-semibold text-slate-700 mb-2">Recomendações</h4>
                  <p className="text-sm text-slate-600">{issue.recommendations}</p>
                </div>
              )}

              {/* Timestamps */}
              <div className="border-t border-slate-200 pt-4 text-xs text-slate-400">
                <div>Criado em: {formatDate(issue.createdAt)}</div>
                {issue.updatedAt && (
                  <div>Atualizado em: {formatDate(issue.updatedAt)}</div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4">
                <button
                  onClick={() => {
                    onUpdateStatus(issue.id, 'Em inspeção');
                  }}
                  className="px-4 py-2 border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  Marcar como Em Inspeção
                </button>
                <button
                  onClick={() => {
                    onUpdateStatus(issue.id, 'Concluída');
                  }}
                  className="px-4 py-2 border border-green-300 text-green-700 rounded-lg hover:bg-green-50 transition-colors"
                >
                  Marcar como Concluída
                </button>
              </div>
            </div>

            {/* Right Column - Images */}
            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Imagens</h4>
              {issue.images && issue.images.length > 0 ? (
                <div className="space-y-3">
                  {issue.images.map((img, index) => (
                    <img
                      key={index}
                      src={img}
                      alt={`Corrosão ${index + 1}`}
                      className="w-full rounded-lg shadow-sm"
                    />
                  ))}
                </div>
              ) : (
                <div className="w-full h-64 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                  Sem imagens anexadas
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
