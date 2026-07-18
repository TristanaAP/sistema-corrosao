import { useState, useEffect } from 'react';
import type { CorrosionIssue, CorrosionType, Severity, EquipmentType, Status } from '../types/corrosion';

interface Props {
  issue: CorrosionIssue | null;
  onSave: (issue: CorrosionIssue) => void;
  onCancel: () => void;
}

const corrosionTypes: CorrosionType[] = [
  'Uniforme',
  'Pitting',
  'Galvânica',
  'Intergranular',
  'Por frestas',
  'Sob tensão',
  'Erosão',
  'Fadiga'
];

const severities: Severity[] = ['Baixa', 'Moderada', 'Alta', 'Crítica'];

const equipmentTypes: EquipmentType[] = [
  'Tubulação',
  'Tanque',
  'Vaso de pressão',
  'Trocador de calor',
  'Bomba',
  'Válvula',
  'Estrutura metálica',
  'Reator'
];

const statuses: Status[] = ['Aberta', 'Em inspeção', 'Em tratamento', 'Concluída'];

export function CorrosionForm({ issue, onSave, onCancel }: Props) {
  const [formData, setFormData] = useState<Partial<CorrosionIssue>>({
    title: '',
    description: '',
    equipment: 'Tubulação',
    location: '',
    material: '',
    corrosionType: 'Uniforme',
    severity: 'Moderada',
    status: 'Aberta',
    protectionMethod: '',
    coatingCondition: '',
    thickness: undefined,
    originalThickness: undefined,
    corrosionRate: undefined,
    affectedArea: undefined,
    temperature: undefined,
    humidity: undefined,
    chemicalExposure: '',
    treatment: '',
    recommendations: ''
  });

  const [imageFiles, setImageFiles] = useState<FileList | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (issue) {
      setFormData(issue);
    } else {
      resetForm();
    }
  }, [issue]);

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      equipment: 'Tubulação',
      location: '',
      material: '',
      corrosionType: 'Uniforme',
      severity: 'Moderada',
      status: 'Aberta',
      protectionMethod: '',
      coatingCondition: ''
    });
    setImageFiles(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Process images
    const images: string[] = [];
    if (imageFiles) {
      for (let i = 0; i < imageFiles.length; i++) {
        const file = imageFiles[i];
        const reader = new FileReader();
        const dataUrl = await new Promise<string>((resolve) => {
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
        images.push(dataUrl);
      }
    }

    const newIssue: CorrosionIssue = {
      id: issue?.id || crypto.randomUUID(),
      title: formData.title || 'Sem título',
      description: formData.description || '',
      equipment: formData.equipment!,
      location: formData.location || '',
      material: formData.material || '',
      corrosionType: formData.corrosionType!,
      severity: formData.severity!,
      status: formData.status!,
      protectionMethod: formData.protectionMethod || '',
      coatingCondition: formData.coatingCondition || '',
      thickness: formData.thickness,
      originalThickness: formData.originalThickness,
      corrosionRate: formData.corrosionRate,
      affectedArea: formData.affectedArea,
      temperature: formData.temperature,
      humidity: formData.humidity,
      chemicalExposure: formData.chemicalExposure,
      treatment: formData.treatment,
      recommendations: formData.recommendations,
      images: images.length > 0 ? images : issue?.images,
      createdAt: issue?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSave(newIssue);
    resetForm();
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-lg font-semibold text-slate-800 mb-4">
        {issue ? 'Editar Registro' : 'Novo Registro de Corrosão'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Título */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Título *
          </label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="Ex: Corrosão em tubulação linha 100"
          />
        </div>

        {/* Equipamento e Local */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Equipamento
            </label>
            <select
              value={formData.equipment}
              onChange={(e) => setFormData({ ...formData, equipment: e.target.value as EquipmentType })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            >
              {equipmentTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Local / TAG
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              placeholder="Ex: Área 2, linha 100"
            />
          </div>
        </div>

        {/* Tipo de Corrosão e Severidade */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Tipo de Corrosão
            </label>
            <select
              value={formData.corrosionType}
              onChange={(e) => setFormData({ ...formData, corrosionType: e.target.value as CorrosionType })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            >
              {corrosionTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Severidade
            </label>
            <select
              value={formData.severity}
              onChange={(e) => setFormData({ ...formData, severity: e.target.value as Severity })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            >
              {severities.map(sev => (
                <option key={sev} value={sev}>{sev}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Material */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Material
          </label>
          <input
            type="text"
            value={formData.material}
            onChange={(e) => setFormData({ ...formData, material: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            placeholder="Ex: Aço carbono ASTM A106"
          />
        </div>

        {/* Medições */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Espessura Atual (mm)
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.thickness || ''}
              onChange={(e) => setFormData({ ...formData, thickness: e.target.value ? parseFloat(e.target.value) : undefined })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Taxa de Corrosão (mm/ano)
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.corrosionRate || ''}
              onChange={(e) => setFormData({ ...formData, corrosionRate: e.target.value ? parseFloat(e.target.value) : undefined })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        {/* Proteção */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Método de Proteção
            </label>
            <input
              type="text"
              value={formData.protectionMethod}
              onChange={(e) => setFormData({ ...formData, protectionMethod: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              placeholder="Ex: Proteção catódica, revestimento"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Condição do Revestimento
            </label>
            <input
              type="text"
              value={formData.coatingCondition}
              onChange={(e) => setFormData({ ...formData, coatingCondition: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              placeholder="Ex: Boa, Degradada, Ausente"
            />
          </div>
        </div>

        {/* Descrição */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Descrição / Observações
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={3}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            placeholder="Descreva detalhes da corrosão encontrada..."
          />
        </div>

        {/* Recomendações */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Recomendações
          </label>
          <textarea
            value={formData.recommendations}
            onChange={(e) => setFormData({ ...formData, recommendations: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            placeholder="Ações recomendadas..."
          />
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Status
          </label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as Status })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
          >
            {statuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        {/* Imagens */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Imagens (opcional)
          </label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => setImageFiles(e.target.files)}
            className="w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="flex-1 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
          >
            {issue ? 'Atualizar' : 'Salvar'}
          </button>
          <button
            type="button"
            onClick={() => {
              resetForm();
              onCancel();
            }}
            className="flex-1 border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Cancelar
          </button>
        </div>

        {showSuccess && (
          <div className="text-sm text-green-600 bg-green-50 px-3 py-2 rounded">
            ✓ Registro salvo com sucesso!
          </div>
        )}
      </form>
    </div>
  );
}
