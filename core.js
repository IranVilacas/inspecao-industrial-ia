// Lógica pura (testável): score de risco determinístico e transparente.
(function (root) {
  function riskScore(e) {
    var score = 0;
    score += Math.min(40, (Number(e.corrosion) || 0) * 4);          // corrosão 0-10
    score += Math.min(25, Math.max(0, (100 - (Number(e.thickness) || 100))) * 0.5); // perda de espessura %
    score += Math.min(20, (Number(e.ageYears) || 0) * 1.5);         // idade
    if (e.environment === 'offshore') score += 10;
    if (e.environment === 'quimico') score += 8;
    if (e.coating === 'danificado') score += 5;
    return Math.round(Math.min(100, score));
  }
  function riskLevel(score) {
    if (score >= 75) return { label: 'Crítico', action: 'Intervenção imediata e reinspeção em 30 dias' };
    if (score >= 50) return { label: 'Alto', action: 'Plano de manutenção em até 90 dias' };
    if (score >= 25) return { label: 'Médio', action: 'Monitorar e reinspecionar em 6 meses' };
    return { label: 'Baixo', action: 'Inspeção de rotina em 12 meses' };
  }
  function alerts(items) {
    return items.map(function (e) { return { id: e.id, name: e.name, score: riskScore(e), level: riskLevel(riskScore(e)).label }; })
      .filter(function (a) { return a.score >= 50; })
      .sort(function (a, b) { return b.score - a.score; });
  }
  function summary(items) {
    var scores = items.map(riskScore);
    return {
      total: items.length,
      critical: scores.filter(function (s) { return s >= 75; }).length,
      high: scores.filter(function (s) { return s >= 50 && s < 75; }).length,
      avgScore: items.length ? Math.round(scores.reduce(function (a, b) { return a + b; }, 0) / items.length) : 0
    };
  }
  function reportText(e, dateStr) {
    var s = riskScore(e), r = riskLevel(s);
    return ['LAUDO DE INSPEÇÃO — ' + e.name, 'Data: ' + dateStr, 'Local: ' + e.location,
      'Tipo: ' + e.type + ' | Ambiente: ' + e.environment, 'Corrosão (0-10): ' + e.corrosion,
      'Espessura restante (%): ' + e.thickness, 'Score de risco: ' + s + '/100 — ' + r.label,
      'Recomendação: ' + r.action, 'Observações: ' + (e.notes || '—')].join('\n');
  }
  // --- Avanço / progresso das inspeções (início + % + status) ---
  function clampProgress(p) {
    var n = Number(p);
    if (!isFinite(n)) return 0;
    return Math.max(0, Math.min(100, Math.round(n)));
  }
  function progressStatus(p) {
    var v = clampProgress(p);
    if (v >= 100) return 'Concluída';
    if (v > 0) return 'Em andamento';
    return 'Não iniciada';
  }
  function thicknessLoss(nominal, measured) {
    var nom = Number(nominal), med = Number(measured);
    if (!nom || nom <= 0 || !isFinite(med)) return 0;
    return Math.round(Math.max(0, (nom - med) / nom * 100) * 10) / 10;
  }
  function typeSummary(records) {
    var list = records || [];
    var total = list.length;
    var done = list.filter(function (r) { return clampProgress(r.progress) >= 100; }).length;
    var running = list.filter(function (r) { var v = clampProgress(r.progress); return v > 0 && v < 100; }).length;
    var avg = total ? Math.round(list.reduce(function (a, r) { return a + clampProgress(r.progress); }, 0) / total) : 0;
    return { total: total, done: done, running: running, pending: total - done - running, avgProgress: avg };
  }
  function overallProgress(byType) {
    var all = [];
    Object.keys(byType || {}).forEach(function (k) { all = all.concat(byType[k] || []); });
    return typeSummary(all);
  }
  // --- Pintura: DFT por demão e condições ambientais ---
  function parseReadings(value) {
    if (Array.isArray(value)) return value.map(Number).filter(function (n) { return isFinite(n) && n >= 0; });
    return String(value == null ? '' : value).split(/[\s;]+/).filter(Boolean)
      .map(function (s) { return Number(String(s).replace(',', '.')); })
      .filter(function (n) { return isFinite(n) && n >= 0; });
  }
  function dftStats(value) {
    var readings = parseReadings(value);
    if (!readings.length) return { count: 0, min: null, max: null, avg: null, readings: [] };
    var sum = readings.reduce(function (a, b) { return a + b; }, 0);
    return { count: readings.length, min: Math.min.apply(null, readings),
      max: Math.max.apply(null, readings), avg: Math.round(sum / readings.length * 10) / 10,
      readings: readings };
  }
  function dftByCoat(record) {
    var r = record || {};
    return [
      { coat: 'Primer', stats: dftStats(r.dftPrimer) },
      { coat: 'Intermediária', stats: dftStats(r.dftIntermediate) },
      { coat: 'Acabamento', stats: dftStats(r.dftFinish) },
      { coat: 'Total/legado', stats: dftStats(r.dftTotal != null ? r.dftTotal : r.dft) }
    ].filter(function (x) { return x.stats.count > 0; });
  }
  function environmentSummary(record) {
    var r = record || {}, steel = Number(r.steelTemp), dew = Number(r.dewPoint);
    if (!isFinite(steel) || !isFinite(dew)) return { spread: null, condensationRisk: null };
    var spread = Math.round((steel - dew) * 10) / 10;
    return { spread: spread, condensationRisk: steel <= dew };
  }
  // --- Não conformidades ---
  function ncSummary(list, todayStr) {
    var items = list || [], today = todayStr || new Date().toISOString().slice(0, 10);
    var closed = items.filter(function (x) { return x.status === 'Encerrada'; }).length;
    var openItems = items.filter(function (x) { return x.status !== 'Encerrada'; });
    return { total: items.length, open: openItems.length, closed: closed,
      overdue: openItems.filter(function (x) { return x.deadline && x.deadline < today; }).length };
  }
  // --- Backup JSON (exportar/importar) ---
  function makeBackup(data, exportedAt) {
    var d = data || {};
    return { app: 'inspecao-industrial', version: 2,
      exportedAt: exportedAt || new Date().toISOString(),
      equipments: d.equipments || [], records: d.records || {},
      nonconformities: d.nonconformities || [] };
  }
  function parseBackup(input) {
    var data = typeof input === 'string' ? JSON.parse(input) : input;
    if (!data || data.app !== 'inspecao-industrial') throw new Error('Arquivo não é um backup da Inspeção Industrial.');
    if (!Array.isArray(data.equipments) || !data.records || typeof data.records !== 'object' || Array.isArray(data.records)) {
      throw new Error('Backup inválido: faltam equipamentos/registros.');
    }
    Object.keys(data.records).forEach(function (k) {
      if (!Array.isArray(data.records[k])) throw new Error('Backup inválido: registros de ' + k + '.');
    });
    return { equipments: data.equipments, records: data.records,
      nonconformities: Array.isArray(data.nonconformities) ? data.nonconformities : [] };
  }
  // --- Relatório técnico estruturado ---
  function technicalReportText(opts) {
    var o = opts || {}, r = o.record || {};
    var lines = ['RELATÓRIO TÉCNICO — ' + String(o.typeTitle || 'Inspeção').toUpperCase(),
      'Data do relatório: ' + (o.dateStr || '—'),
      'Identificação: ' + (r.title || r.name || '—'),
      'TAG: ' + (r.tag || r.name || '—') + ' | Local: ' + (r.location || '—'),
      'Início: ' + (o.startDateStr || r.startDate || '—') + ' | Avanço: ' + clampProgress(r.progress) + '% (' + progressStatus(r.progress) + ')',
      'Resultado: ' + (r.result || 'Pendente'),
      '', 'RESPONSÁVEIS E RASTREABILIDADE',
      'Inspetor: ' + (r.inspector || r.responsible || '—'),
      'Qualificação do inspetor: ' + (r.qualification || '—'),
      'Procedimento: ' + (r.procedure || '—'),
      'Critérios de aceitação: ' + (r.acceptanceCriteria || r.criterion || '—'),
      'Solicitou: ' + (r.requestedBy || '—') + ' | Executou: ' + (r.executedBy || r.responsible || '—'),
      'Verificou: ' + (r.verifiedBy || '—') + ' | Aprovou: ' + (r.approvedBy || '—')];
    if (o.details && o.details.length) { lines.push('', 'RESULTADOS / EVIDÊNCIAS'); lines.push.apply(lines, o.details); }
    lines.push('', 'CONCLUSÃO TÉCNICA', r.conclusion || '—',
      '', 'Observações: ' + (r.notes || '—'),
      'Nota: relatório de apoio; não substitui procedimento, norma nem profissional certificado.');
    return lines.join('\n');
  }
  var api = { riskScore: riskScore, riskLevel: riskLevel, alerts: alerts, summary: summary, reportText: reportText,
    clampProgress: clampProgress, progressStatus: progressStatus, thicknessLoss: thicknessLoss,
    typeSummary: typeSummary, overallProgress: overallProgress,
    parseReadings: parseReadings, dftStats: dftStats, dftByCoat: dftByCoat,
    environmentSummary: environmentSummary, ncSummary: ncSummary,
    makeBackup: makeBackup, parseBackup: parseBackup, technicalReportText: technicalReportText };
  if (typeof module !== 'undefined') module.exports = api; else root.InspecaoCore = api;
})(typeof window !== 'undefined' ? window : this);
