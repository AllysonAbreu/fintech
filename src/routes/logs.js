const express = require('express');
const logger = require('../services/logger');

const router = express.Router();

const escapeHtml = (value) => String(value)
       .replace(/&/g, '&amp;')
       .replace(/</g, '&lt;')
       .replace(/>/g, '&gt;')
       .replace(/"/g, '&quot;')
       .replace(/'/g, '&#39;');

const formatMessage = (message) => {
       try {
              return JSON.stringify(JSON.parse(message), null, 2);
       } catch (error) {
              return message;
       }
};

router.get('/visualizaLogs', (req, res) => {
       const logs = logger.getLogs().reverse();
       const rows = logs.map((entry) => (
              `<tr><td>${escapeHtml(entry.timestamp)}</td><td><pre>${escapeHtml(formatMessage(entry.message))}</pre></td></tr>`
       )).join('');

       const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Logs do servidor</title>
  <style>
    body { margin: 0; padding: 24px; color: #172033; background: #f3f6fb; font: 15px/1.5 Arial, sans-serif; }
    main { max-width: 1100px; margin: 0 auto; }
    h1 { margin: 0 0 6px; font-size: 26px; }
    .subtitle { margin: 0 0 20px; color: #586579; }
    .table-wrap { overflow-x: auto; border: 1px solid #dce3ed; border-radius: 10px; background: #fff; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 12px 16px; border-bottom: 1px solid #e8edf4; text-align: left; vertical-align: top; }
    th { color: #475569; background: #f8fafc; font-size: 12px; text-transform: uppercase; letter-spacing: .05em; }
    td:first-child { width: 170px; white-space: nowrap; color: #526179; font-variant-numeric: tabular-nums; }
    tr:last-child td { border-bottom: 0; }
    pre { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font: 13px/1.5 Consolas, monospace; }
    .empty { padding: 24px; color: #64748b; text-align: center; }
    @media (max-width: 600px) { body { padding: 14px; } th, td { padding: 10px; } td:first-child { width: auto; } }
  </style>
</head>
<body>
  <main>
    <h1>Logs do servidor</h1>
    <p class="subtitle">${logs.length} registros recentes (mais novos primeiro)</p>
    <div class="table-wrap">
      ${rows ? `<table><thead><tr><th>Data e hora</th><th>Evento</th></tr></thead><tbody>${rows}</tbody></table>` : '<div class="empty">Nenhum log registrado.</div>'}
    </div>
  </main>
</body>
</html>`;

       return res.status(200).type('html').send(html);
});

module.exports = router;
