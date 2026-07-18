import type { CorrosionIssue } from '../types/corrosion';

interface Analysis {
  risco: 'BAIXO' | 'MÉDIO' | 'ALTO' | 'CRÍTICO';
  causas6M: {
    metodo: string[];
    maquina: string[];
    material: string[];
    maoObra: string[];
    medida: string[];
    meioAmbiente: string[];
  };
  recomendacoes: string[];
  planoAcao: {
    curto: string[];
    medio: string[];
    longo: string[];
  };
}

function calculateRisk(issue: CorrosionIssue): Analysis['risco'] {
  let score = 0;

  // Severidade
  const sevScores = { Baixa: 1, Moderada: 2, Alta: 3, Crítica: 4 };
  score += sevScores[issue.severity] || 2;

  // Taxa de corrosão
  if (issue.corrosionRate) {
    if (issue.corrosionRate > 1) score += 2;
    else if (issue.corrosionRate > 0.5) score += 1;
  }

  // Equipamento crítico
  const criticalEquip = ['Vaso de pressão', 'Reator', 'Tubulação'];
  if (criticalEquip.includes(issue.equipment)) score += 1;

  if (score >= 6) return 'CRÍTICO';
  if (score >= 4) return 'ALTO';
  if (score >= 2) return 'MÉDIO';
  return 'BAIXO';
}

function generate6MAnalysis(issue: CorrosionIssue): Analysis['causas6M'] {
  const causas: Analysis['causas6M'] = {
    metodo: [],
    maquina: [],
    material: [],
    maoObra: [],
    medida: [],
    meioAmbiente: []
  };

  // Análise baseada no tipo de corrosão
  const tipoAnalise: Record<string, Partial<Analysis['causas6M']>> = {
    Uniforme: {
      metodo: ['Falta de proteção catódica', 'Procedimento de pintura inadequado'],
      material: ['Material sem revestimento adequado', 'Liga metálica incompatível com meio'],
      meioAmbiente: ['Exposição contínua à umidade', 'Presença de eletrólitos']
    },
    Pitting: {
      metodo: ['Limpeza inadequada da superfície', 'Manutenção preventiva insuficiente'],
      material: ['Defeitos pontuais no revestimento', 'Inclusões no metal base'],
      meioAmbiente: ['Presença de íons cloreto', 'Água estagnada na superfície']
    },
    Galvânica: {
      metodo: ['Especificação incorreta de materiais', 'Isolamento elétrico ausente'],
      material: ['Metais dissimilares em contato', 'Diferença de potencial elevada'],
      meioAmbiente: ['Presença de eletrólito condutor']
    },
    Erosão: {
      maquina: ['Velocidade de fluxo excessiva', 'Turbulência no sistema'],
      metodo: ['Filtração inadequada do fluido'],
      material: ['Material com baixa resistência à abrasão']
    }
  };

  const tipo = tipoAnalise[issue.corrosionType] || {};
  Object.keys(tipo).forEach(cat => {
    const key = cat as keyof Analysis['causas6M'];
    causas[key].push(...(tipo[key] || []));
  });

  // Análise baseada no equipamento
  if (issue.equipment === 'Tubulação') {
    causas.maquina.push('Vibrações mecânicas', 'Juntas mal dimensionadas');
    causas.medida.push('Monitoramento de espessura irregular');
  }
  if (issue.equipment === 'Tanque') {
    causas.meioAmbiente.push('Condensação interna', 'Variação de temperatura');
  }

  // Análise baseada em taxa de corrosão
  if (issue.corrosionRate && issue.corrosionRate > 0.5) {
    causas.medida.push('Falta de inspeção periódica', 'Controle de pH inadequado');
    causas.maoObra.push('Treinamento insuficiente da equipe');
  }

  // Preencher categorias vazias
  if (causas.metodo.length === 0) causas.metodo.push('Procedimento operacional desatualizado');
  if (causas.maquina.length === 0) causas.maquina.push('Desgaste natural do equipamento');
  if (causas.material.length === 0) causas.material.push('Envelhecimento do material');
  if (causas.maoObra.length === 0) causas.maoObra.push('Necessidade de capacitação técnica');
  if (causas.medida.length === 0) causas.medida.push('Sistema de medição requer calibração');
  if (causas.meioAmbiente.length === 0) causas.meioAmbiente.push('Condições ambientais adversas');

  return causas;
}

function generateRecommendations(issue: CorrosionIssue): string[] {
  const recs: string[] = [];

  // Baseado em severidade
  if (issue.severity === 'Crítica') {
    recs.push('🔴 URGENTE: Parar operação e avaliar segurança estrutural');
    recs.push('Realizar inspeção visual e ultrassom imediatamente');
  }

  // Baseado em tipo
  const tipoRecs: Record<string, string[]> = {
    Pitting: ['Aplicar revestimento epóxi de alta espessura', 'Implementar proteção catódica por anodos de sacrifício'],
    Galvânica: ['Instalar isoladores dielétricos entre metais', 'Aplicar revestimento isolante'],
    Uniforme: ['Renovar pintura de proteção', 'Implementar sistema de proteção catódica'],
    Erosão: ['Reduzir velocidade do fluido', 'Instalar filtros de partículas']
  };

  if (tipoRecs[issue.corrosionType]) {
    recs.push(...tipoRecs[issue.corrosionType]);
  }

  // Taxa de corrosão
  if (issue.corrosionRate && issue.corrosionRate > 0.5) {
    recs.push('Aumentar frequência de inspeções para trimestral');
    recs.push('Avaliar substituição do componente afetado');
  }

  // Genéricas
  recs.push('Documentar todas as intervenções realizadas');
  recs.push('Treinar equipe em identificação de corrosão');

  return recs;
}

function generateActionPlan(): Analysis['planoAcao'] {
  return {
    curto: [
      'Limpar e fotografar área afetada (0-7 dias)',
      'Realizar medição de espessura detalhada (0-7 dias)',
      'Aplicar tratamento anticorrosivo temporário (0-15 dias)'
    ],
    medio: [
      'Implementar programa de inspeção periódica (1-3 meses)',
      'Aplicar revestimento protetor definitivo (1-3 meses)',
      'Revisar procedimentos operacionais (2-3 meses)'
    ],
    longo: [
      'Avaliar substituição por material mais resistente (3-12 meses)',
      'Implementar sistema de monitoramento contínuo (6-12 meses)',
      'Elaborar plano de manutenção preditiva (6-12 meses)'
    ]
  };
}

export function generateOfflineAnalysis(issue: CorrosionIssue): string {
  const analysis: Analysis = {
    risco: calculateRisk(issue),
    causas6M: generate6MAnalysis(issue),
    recomendacoes: generateRecommendations(issue),
    planoAcao: generateActionPlan()
  };

  const riskColorMap = {
    'CRÍTICO': 'red',
    'ALTO': 'orange',
    'MÉDIO': 'yellow',
    'BAIXO': 'green'
  };

  const riskColor = riskColorMap[analysis.risco];

  return `
    <div class="space-y-6">
      <!-- Resumo -->
      <div class="bg-blue-50 p-4 rounded-lg">
        <h3 class="font-semibold text-lg mb-2">📊 Resumo Executivo</h3>
        <p class="text-sm">
          Detectada corrosão do tipo <strong>${issue.corrosionType}</strong> em ${issue.equipment.toLowerCase()}.
          Nível de risco classificado como <strong class="text-${riskColor}-600">${analysis.risco}</strong>.
          ${issue.corrosionRate ? `Taxa de corrosão atual: ${issue.corrosionRate} mm/ano.` : ''}
          Requer ação ${analysis.risco === 'CRÍTICO' || analysis.risco === 'ALTO' ? 'imediata' : 'programada'}.
        </p>
      </div>

      <!-- Análise 6M -->
      <div class="bg-white border rounded-lg p-4">
        <h3 class="font-semibold text-lg mb-3">🔍 Análise 6M (Diagrama de Ishikawa)</h3>
        <div class="grid grid-cols-2 gap-4">
          <div class="border-l-4 border-blue-500 pl-3">
            <h4 class="font-semibold text-sm text-blue-700">🔧 Método</h4>
            <ul class="text-xs mt-1 space-y-1">
              ${analysis.causas6M.metodo.map(c => `<li>• ${c}</li>`).join('')}
            </ul>
          </div>
          <div class="border-l-4 border-orange-500 pl-3">
            <h4 class="font-semibold text-sm text-orange-700">⚙️ Máquina</h4>
            <ul class="text-xs mt-1 space-y-1">
              ${analysis.causas6M.maquina.map(c => `<li>• ${c}</li>`).join('')}
            </ul>
          </div>
          <div class="border-l-4 border-purple-500 pl-3">
            <h4 class="font-semibold text-sm text-purple-700">🧪 Material</h4>
            <ul class="text-xs mt-1 space-y-1">
              ${analysis.causas6M.material.map(c => `<li>• ${c}</li>`).join('')}
            </ul>
          </div>
          <div class="border-l-4 border-green-500 pl-3">
            <h4 class="font-semibold text-sm text-green-700">👷 Mão de Obra</h4>
            <ul class="text-xs mt-1 space-y-1">
              ${analysis.causas6M.maoObra.map(c => `<li>• ${c}</li>`).join('')}
            </ul>
          </div>
          <div class="border-l-4 border-yellow-500 pl-3">
            <h4 class="font-semibold text-sm text-yellow-700">📏 Medida</h4>
            <ul class="text-xs mt-1 space-y-1">
              ${analysis.causas6M.medida.map(c => `<li>• ${c}</li>`).join('')}
            </ul>
          </div>
          <div class="border-l-4 border-teal-500 pl-3">
            <h4 class="font-semibold text-sm text-teal-700">🌡️ Meio Ambiente</h4>
            <ul class="text-xs mt-1 space-y-1">
              ${analysis.causas6M.meioAmbiente.map(c => `<li>• ${c}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>

      <!-- Avaliação de Risco -->
      <div class="bg-${riskColor}-50 p-4 rounded-lg border border-${riskColor}-200">
        <h3 class="font-semibold text-lg mb-2">⚠️ Avaliação de Risco</h3>
        <div class="text-sm">
          <p class="mb-2">Nível de Risco: <strong class="text-${riskColor}-600 text-lg">${analysis.risco}</strong></p>
          <p class="text-xs text-slate-600">
            ${analysis.risco === 'CRÍTICO' ? 'Ação imediata necessária. Risco de falha estrutural.' :
              analysis.risco === 'ALTO' ? 'Requer atenção prioritária nas próximas 48-72h.' :
              analysis.risco === 'MÉDIO' ? 'Programar intervenção em até 30 dias.' :
              'Monitorar e incluir em próxima manutenção programada.'}
          </p>
        </div>
      </div>

      <!-- Recomendações -->
      <div class="bg-white border rounded-lg p-4">
        <h3 class="font-semibold text-lg mb-3">💡 Recomendações Prioritárias</h3>
        <ol class="text-sm space-y-2">
          ${analysis.recomendacoes.map((r, i) => `<li class="flex gap-2"><span class="font-semibold">${i + 1}.</span><span>${r}</span></li>`).join('')}
        </ol>
      </div>

      <!-- Plano de Ação -->
      <div class="bg-white border rounded-lg p-4">
        <h3 class="font-semibold text-lg mb-3">📋 Plano de Ação Sugerido</h3>
        <div class="space-y-3">
          <div>
            <h4 class="font-semibold text-sm text-red-600 mb-1">⏱️ Curto Prazo (0-30 dias)</h4>
            <ul class="text-xs space-y-1">
              ${analysis.planoAcao.curto.map(a => `<li>• ${a}</li>`).join('')}
            </ul>
          </div>
          <div>
            <h4 class="font-semibold text-sm text-orange-600 mb-1">📅 Médio Prazo (1-3 meses)</h4>
            <ul class="text-xs space-y-1">
              ${analysis.planoAcao.medio.map(a => `<li>• ${a}</li>`).join('')}
            </ul>
          </div>
          <div>
            <h4 class="font-semibold text-sm text-blue-600 mb-1">🎯 Longo Prazo (3-12 meses)</h4>
            <ul class="text-xs space-y-1">
              ${analysis.planoAcao.longo.map(a => `<li>• ${a}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>

      <div class="bg-green-50 p-3 rounded text-xs text-green-800">
        ✓ Análise gerada automaticamente pela IA Offline baseada em regras de engenharia de corrosão.
        Sistema 100% gratuito e offline.
      </div>
    </div>
  `;
}
