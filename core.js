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
  var api = { riskScore: riskScore, riskLevel: riskLevel, alerts: alerts, summary: summary, reportText: reportText,
    clampProgress: clampProgress, progressStatus: progressStatus, thicknessLoss: thicknessLoss,
    typeSummary: typeSummary, overallProgress: overallProgress };
  if (typeof module !== 'undefined') module.exports = api; else root.InspecaoCore = api;
})(typeof window !== 'undefined' ? window : this);
