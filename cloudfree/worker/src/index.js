import pg from 'pg'

function json(body, status = 200, origin = '*') {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
      'access-control-allow-origin': origin,
      'access-control-allow-headers': 'content-type,x-user-id,x-display-name',
      'access-control-allow-methods': 'GET,POST,DELETE,OPTIONS'
    }
  })
}

const DASHBOARD_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>王总的后厨 - 后台</title>
  <style>
    :root {
      --primary: #c95a2e;
      --primary-light: #ed8a4d;
      --ink: #24170d;
      --warm-bg: #f5e6cf;
      --card-bg: rgba(255, 252, 246, 0.9);
      --text-primary: #2f2418;
      --text-secondary: #7d6048;
      --text-muted: #aa8f75;
      --line: rgba(105, 72, 42, 0.12);
      --lunch-bg: #fff4dc;
      --lunch-text: #b56a07;
      --lunch-border: #f7d899;
      --dinner-bg: #eef3ff;
      --dinner-text: #4863b0;
      --dinner-border: #cbd8ff;
      --shadow-sm: 0 10px 26px rgba(79, 49, 23, 0.07);
      --shadow-md: 0 18px 48px rgba(79, 49, 23, 0.12);
      --shadow-lg: 0 26px 76px rgba(79, 49, 23, 0.18);
      --radius: 28px;
      --radius-sm: 18px;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background:
        radial-gradient(circle at 8% 4%, rgba(244, 178, 92, 0.38), transparent 28%),
        radial-gradient(circle at 92% 10%, rgba(84, 119, 75, 0.20), transparent 30%),
        radial-gradient(circle at 52% 100%, rgba(197, 90, 46, 0.16), transparent 30%),
        linear-gradient(180deg, #fff1dc 0%, var(--warm-bg) 52%, #efe0cc 100%);
      color: var(--text-primary);
      min-height: 100vh;
      -webkit-font-smoothing: antialiased;
    }
    body::before {
      content: '';
      position: fixed;
      inset: 0;
      pointer-events: none;
      background-image:
        linear-gradient(rgba(105,72,42,0.035) 1px, transparent 1px),
        linear-gradient(90deg, rgba(105,72,42,0.035) 1px, transparent 1px);
      background-size: 34px 34px;
      mask-image: linear-gradient(180deg, rgba(0,0,0,0.48), transparent 72%);
    }
    .hero {
      background:
        radial-gradient(circle at 82% 16%, rgba(255, 214, 143, 0.28), transparent 24%),
        linear-gradient(135deg, #25180e 0%, #5a341c 52%, #c86431 100%);
      padding: 48px 24px 84px;
      position: relative;
      overflow: hidden;
      border-bottom: 1px solid rgba(255, 237, 204, 0.18);
    }
    .hero::before {
      content: '';
      position: absolute;
      top: -130px; right: max(-80px, calc(50% - 620px));
      width: 340px; height: 340px;
      background: radial-gradient(circle, rgba(255,229,184,0.22) 0%, transparent 68%);
      border-radius: 50%;
    }
    .hero::after {
      content: '';
      position: absolute;
      bottom: -120px; left: max(-80px, calc(50% - 620px));
      width: 260px; height: 260px;
      background: radial-gradient(circle, rgba(255,255,255,0.10) 0%, transparent 70%);
      border-radius: 50%;
    }
    .hero-content { position: relative; z-index: 1; max-width: 980px; margin: 0 auto; }
    .hero-label {
      display: inline-block;
      background: rgba(255, 244, 224, 0.14);
      backdrop-filter: blur(14px);
      padding: 6px 16px;
      border-radius: 999px;
      font-size: 12px;
      color: rgba(255, 247, 232, 0.82);
      letter-spacing: 1.8px;
      font-weight: 800;
      margin-bottom: 16px;
      border: 1px solid rgba(255, 244, 224, 0.16);
    }
    .hero h1 {
      color: #fff7e8;
      font-size: clamp(34px, 5vw, 58px);
      font-weight: 900;
      margin-bottom: 12px;
      letter-spacing: -1.2px;
      line-height: 1.05;
    }
    .hero-sub {
      color: rgba(255, 247, 232, 0.72);
      font-size: 15px;
      font-weight: 400;
    }
    .stats-row {
      display: flex;
      gap: 12px;
      max-width: 980px;
      margin: -42px auto 0;
      padding: 0 22px;
      position: relative;
      z-index: 2;
    }
    .stat-card {
      flex: 1;
      background: linear-gradient(180deg, rgba(255,255,255,0.94), rgba(255,248,238,0.86));
      padding: 22px 18px;
      border-radius: var(--radius);
      box-shadow: var(--shadow-lg);
      text-align: center;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      border: 1px solid rgba(255,255,255,0.62);
      backdrop-filter: blur(16px);
    }
    .stat-card:hover { transform: translateY(-3px); box-shadow: 0 30px 80px rgba(79,49,23,0.20); }
    .stat-icon { font-size: 24px; margin-bottom: 6px; }
    .stat-num {
      font-size: 32px;
      font-weight: 700;
      color: var(--ink);
      line-height: 1.1;
    }
    .stat-label {
      font-size: 12px;
      color: var(--text-muted);
      margin-top: 4px;
      font-weight: 500;
    }
    .main {
      max-width: 980px;
      margin: 24px auto 0;
      padding: 0 22px 16px;
    }
    .filter-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 18px;
      padding: 6px;
      width: fit-content;
      background: rgba(255,255,255,0.52);
      border: 1px solid rgba(255,255,255,0.72);
      border-radius: 999px;
      box-shadow: var(--shadow-sm);
      backdrop-filter: blur(12px);
    }
    .filter-btn {
      padding: 9px 18px;
      border: 0;
      border-radius: 999px;
      background: transparent;
      color: var(--text-secondary);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .filter-btn:hover { color: var(--primary); background: rgba(255,255,255,0.55); }
    .filter-btn.active {
      background: var(--primary);
      color: white;
      box-shadow: 0 10px 24px rgba(201, 90, 46, 0.24);
    }
    .date-group { margin-bottom: 20px; }
    .date-header {
      font-size: 13px;
      font-weight: 600;
      color: var(--text-secondary);
      padding: 0 4px 8px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .date-header::after {
      content: '';
      flex: 1;
      height: 1px;
      background: var(--line);
    }
    .date-badge {
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      color: white;
      padding: 2px 10px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 500;
    }
    .record-card {
      background: rgba(255, 252, 246, 0.82);
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow-sm);
      padding: 17px;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 14px;
      transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
      animation: slideIn 0.3s ease both;
      border: 1px solid rgba(255,255,255,0.75);
      backdrop-filter: blur(10px);
    }
    .record-card:hover {
      transform: translateY(-1px);
      box-shadow: var(--shadow-md);
      border-color: rgba(201,90,46,0.18);
    }
    @keyframes slideIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .avatar {
      width: 44px; height: 44px;
      border-radius: 50%;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      font-weight: 700;
      color: white;
      position: relative;
      box-shadow: 0 8px 18px rgba(79,49,23,0.16);
    }
    .avatar img {
      position: absolute;
      inset: 0;
      width: 100%; height: 100%;
      border-radius: 50%;
      object-fit: cover;
    }
    .record-body { flex: 1; min-width: 0; }
    .record-top {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }
    .record-name {
      font-size: 15px;
      font-weight: 600;
      color: var(--text-primary);
    }
    .record-dish {
      font-size: 15px;
      font-weight: 500;
      color: var(--text-primary);
      margin-top: 2px;
    }
    .record-dish strong {
      color: var(--primary);
      font-weight: 700;
    }
    .record-bottom {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 6px;
    }
    .meal-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.3px;
    }
    .meal-lunch {
      background: var(--lunch-bg);
      color: var(--lunch-text);
      border: 1px solid var(--lunch-border);
    }
    .meal-dinner {
      background: var(--dinner-bg);
      color: var(--dinner-text);
      border: 1px solid var(--dinner-border);
    }
    .meal-breakfast {
      background: #eafaf0;
      color: #2e8b57;
      border: 1px solid #bfe8cd;
    }
    .meal-snack {
      background: #f3ecff;
      color: #7c5cbf;
      border: 1px solid #ddd0f5;
    }
    .record-time {
      font-size: 12px;
      color: var(--text-muted);
    }
    .empty-state {
      text-align: center;
      padding: 60px 20px;
    }
    .empty-icon { font-size: 56px; margin-bottom: 16px; }
    .empty-title {
      font-size: 17px;
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: 6px;
    }
    .empty-desc {
      font-size: 14px;
      color: var(--text-muted);
    }
    .loading-state {
      text-align: center;
      padding: 60px 20px;
    }
    .spinner {
      width: 32px; height: 32px;
      border: 3px solid #e8e4df;
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin: 0 auto 16px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .loading-text { font-size: 14px; color: var(--text-muted); }
    .footer {
      text-align: center;
      padding: 24px 16px 32px;
      color: var(--text-muted);
      font-size: 12px;
    }
    .footer span { opacity: 0.6; }
    .refresh-btn {
      position: fixed;
      bottom: 24px;
      right: 24px;
      width: 48px; height: 48px;
      border-radius: 50%;
      background: var(--primary);
      color: white;
      border: none;
      font-size: 20px;
      cursor: pointer;
      box-shadow: 0 4px 16px rgba(232,85,58,0.35);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10;
    }
    .refresh-btn:hover { transform: scale(1.08); box-shadow: 0 6px 24px rgba(232,85,58,0.45); }
    .refresh-btn.spinning { animation: spin 0.6s ease; }
    .section-card {
      background:
        linear-gradient(180deg, rgba(255, 253, 248, 0.94), rgba(255, 247, 236, 0.84));
      border-radius: var(--radius);
      box-shadow: var(--shadow-md);
      padding: 24px;
      margin-bottom: 20px;
      border: 1px solid rgba(255,255,255,0.72);
      backdrop-filter: blur(16px);
    }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 14px;
    }
    .section-title {
      font-size: 22px;
      font-weight: 900;
      color: var(--text-primary);
    }
    .section-desc {
      font-size: 13px;
      color: var(--text-muted);
      margin-top: 4px;
      line-height: 1.5;
    }
    .recipe-count {
      flex-shrink: 0;
      background: linear-gradient(135deg, #fff3e6, #ffe1c7);
      color: var(--primary);
      border: 1px solid rgba(201, 90, 46, 0.18);
      border-radius: 999px;
      padding: 5px 11px;
      font-size: 12px;
      font-weight: 700;
    }
    .recipe-form {
      display: grid;
      grid-template-columns: 1fr 110px;
      gap: 10px;
      margin-bottom: 14px;
    }
    .recipe-form .full { grid-column: 1 / -1; }
    .field,
    .select,
    .textarea {
      width: 100%;
      border: 1.5px solid rgba(105,72,42,0.12);
      border-radius: 16px;
      background: rgba(255, 250, 246, 0.82);
      color: var(--text-primary);
      font: inherit;
      font-size: 14px;
      outline: none;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .field,
    .select { height: 46px; padding: 0 14px; }
    .textarea {
      min-height: 84px;
      resize: vertical;
      padding: 10px 12px;
      line-height: 1.5;
    }
    .field:focus,
    .select:focus,
    .textarea:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(232,85,58,0.10);
    }
    .primary-btn,
    .ghost-btn,
    .danger-btn {
      border: none;
      border-radius: 16px;
      height: 46px;
      padding: 0 14px;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      transition: transform 0.15s ease, opacity 0.15s ease;
    }
    .primary-btn:hover,
    .ghost-btn:hover,
    .danger-btn:hover { transform: translateY(-1px); }
    .primary-btn {
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      color: white;
      box-shadow: 0 12px 28px rgba(201,90,46,0.24);
    }
    .ghost-btn {
      background: rgba(255,247,242,0.86);
      color: var(--primary);
      border: 1px solid #ffd7c4;
    }
    .danger-btn {
      height: 34px;
      border-radius: 12px;
      background: #fff1f1;
      color: #c84d34;
      font-size: 12px;
      box-shadow: none;
    }
    .recipe-toolbar {
      display: flex;
      gap: 8px;
      margin-bottom: 12px;
      align-items: center;
    }
    .recipe-toolbar .select { max-width: 130px; }
    .recipe-list {
      display: grid;
      gap: 8px;
      max-height: 520px;
      overflow: auto;
      padding-right: 2px;
    }
    .recipe-row {
      display: flex;
      gap: 10px;
      align-items: center;
      justify-content: space-between;
      border: 1px solid rgba(105,72,42,0.10);
      border-radius: 16px;
      padding: 13px 14px;
      background: rgba(255,253,251,0.78);
      transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .recipe-row:hover {
      transform: translateY(-1px);
      border-color: rgba(201,90,46,0.18);
      box-shadow: var(--shadow-sm);
    }
    .recipe-name {
      font-size: 14px;
      font-weight: 700;
      color: var(--text-primary);
    }
    .recipe-note {
      display: block;
      margin-top: 3px;
      color: var(--text-muted);
      font-size: 12px;
      line-height: 1.4;
    }
    .meal-chip {
      display: inline-flex;
      margin-left: 6px;
      padding: 2px 7px;
      border-radius: 999px;
      background: #f6eadf;
      color: var(--text-secondary);
      font-size: 11px;
      font-weight: 700;
      vertical-align: 1px;
    }
    .toast {
      position: fixed;
      left: 50%;
      bottom: 84px;
      transform: translateX(-50%) translateY(10px);
      background: rgba(36, 23, 13, 0.92);
      color: white;
      border-radius: 999px;
      padding: 9px 16px;
      font-size: 13px;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease, transform 0.2s ease;
      z-index: 20;
    }
    .toast.show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
    .admin-grid {
      display: grid;
      gap: 12px;
    }
    .status-line {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px;
      border-radius: 18px;
      background: rgba(255,250,246,0.82);
      border: 1px solid rgba(105,72,42,0.10);
    }
    .status-main {
      min-width: 0;
    }
    .status-title {
      display: block;
      color: var(--text-primary);
      font-size: 14px;
      font-weight: 800;
    }
    .status-desc {
      display: block;
      margin-top: 3px;
      color: var(--text-muted);
      font-size: 12px;
      word-break: break-all;
    }
    .switch-btn {
      min-width: 86px;
      height: 38px;
      border: none;
      border-radius: 999px;
      color: white;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
      background: linear-gradient(135deg, #297a43, #45a35f);
      box-shadow: 0 10px 22px rgba(41,122,67,0.18);
    }
    .switch-btn.off { background: linear-gradient(135deg, #a8a29e, #78716c); box-shadow: none; }
    .webhook-row {
      display: grid;
      grid-template-columns: 1fr 96px;
      gap: 10px;
    }
    .manual-picker {
      margin-bottom: 18px;
      padding: 18px;
      border-radius: var(--radius);
      background:
        radial-gradient(circle at 92% 12%, rgba(237, 138, 77, 0.18), transparent 30%),
        linear-gradient(180deg, rgba(255,253,248,0.94), rgba(255,247,236,0.84));
      border: 1px solid rgba(255,255,255,0.72);
      box-shadow: var(--shadow-md);
      backdrop-filter: blur(16px);
    }
    .manual-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 14px;
    }
    .manual-title {
      display: block;
      font-size: 20px;
      font-weight: 900;
      color: var(--text-primary);
    }
    .manual-desc {
      display: block;
      margin-top: 4px;
      color: var(--text-muted);
      font-size: 13px;
      line-height: 1.5;
    }
    .manual-form {
      display: grid;
      grid-template-columns: 120px 1fr 128px;
      gap: 10px;
    }
    .tabs-shell {
      max-width: 980px;
      margin: 24px auto 0;
      padding: 0 22px 16px;
    }
    .tabs-bar {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      padding: 8px;
      border-radius: 24px;
      background: rgba(255,255,255,0.52);
      border: 1px solid rgba(255,255,255,0.72);
      box-shadow: var(--shadow-sm);
      backdrop-filter: blur(12px);
    }
    .tab-btn {
      height: 46px;
      border: 0;
      border-radius: 18px;
      background: transparent;
      color: var(--text-secondary);
      font-size: 14px;
      font-weight: 900;
      cursor: pointer;
    }
    .tab-btn.active {
      color: white;
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      box-shadow: 0 12px 28px rgba(201,90,46,0.24);
    }
    .tab-panel { display: none; }
    .tab-panel.active { display: block; }
    .primary-btn:disabled,
    .ghost-btn:disabled,
    .danger-btn:disabled,
    .switch-btn:disabled {
      opacity: 0.55;
      cursor: not-allowed;
      transform: none;
    }
    @media (max-width: 520px) {
      .hero { padding: 36px 18px 72px; }
      .stats-row { gap: 8px; padding: 0 14px; }
      .stat-card { padding: 16px 8px; border-radius: var(--radius-sm); }
      .stat-num { font-size: 24px; }
      .main { padding: 0 14px 14px; }
      .recipe-form { grid-template-columns: 1fr; }
      .recipe-toolbar { align-items: stretch; flex-direction: column; }
      .recipe-toolbar .select { max-width: none; }
      .section-head { flex-direction: column; }
      .webhook-row { grid-template-columns: 1fr; }
      .tabs-shell { padding: 0 14px 14px; }
      .tabs-bar { grid-template-columns: 1fr; }
      .manual-form { grid-template-columns: 1fr; }
      .manual-head { flex-direction: column; }
    }
  </style>
</head>
<body>
  <div class="hero">
    <div class="hero-content">
      <div class="hero-label">WANG'S KITCHEN CONSOLE</div>
      <h1>王总的后厨</h1>
      <div class="hero-sub" id="heroSub">正在同步后厨今日菜单...</div>
    </div>
  </div>
  <div class="stats-row">
    <div class="stat-card">
      <div class="stat-icon">📋</div>
      <div class="stat-num" id="totalCount">-</div>
      <div class="stat-label">总记录</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon">📅</div>
      <div class="stat-num" id="todayCount">-</div>
      <div class="stat-label">今日</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon">👥</div>
      <div class="stat-num" id="peopleCount">-</div>
      <div class="stat-label">参与者</div>
    </div>
  </div>
  <div class="tabs-shell">
    <div class="tabs-bar" id="tabsBar">
      <button class="tab-btn active" type="button" data-tab="history">点菜记录</button>
      <button class="tab-btn" type="button" data-tab="recipes">食谱管理</button>
      <button class="tab-btn" type="button" data-tab="notify">通知设置</button>
    </div>
  </div>
  <div class="main tab-panel active" data-panel="history">
    <div class="manual-picker">
      <div class="manual-head">
        <div>
          <span class="manual-title">手动定今天吃什么</span>
          <span class="manual-desc">不抽奖，直接从云端食谱里选择一道菜，确认后会写入记录并发送通知。</span>
        </div>
        <div class="recipe-count" id="manualRecipeCount">菜单加载中</div>
      </div>
      <div class="manual-form">
        <select class="select" id="manualMealType">
          <option value="午餐" selected>午餐</option>
          <option value="早餐">早餐</option>
          <option value="晚餐">晚餐</option>
          <option value="夜宵">夜宵</option>
        </select>
        <select class="select" id="manualRecipeSelect">
          <option value="">正在加载食谱...</option>
        </select>
        <button class="primary-btn" type="button" onclick="confirmManualDish(this)">确认点菜</button>
      </div>
    </div>
    <div class="filter-bar" id="filterBar">
      <button class="filter-btn active" data-filter="all">全部记录</button>
      <button class="filter-btn" data-filter="早餐">🌅 早餐</button>
      <button class="filter-btn" data-filter="午餐">☀️ 午餐</button>
      <button class="filter-btn" data-filter="晚餐">🌙 晚餐</button>
      <button class="filter-btn" data-filter="夜宵">🌃 夜宵</button>
    </div>
    <div id="list">
      <div class="loading-state">
        <div class="spinner"></div>
        <div class="loading-text">加载中...</div>
      </div>
    </div>
  </div>
  <div class="main tab-panel" data-panel="recipes">
    <div class="section-card">
      <div class="section-head">
        <div>
          <div class="section-title">云端食谱</div>
          <div class="section-desc">这里添加或删除后，小程序首页和食谱库会同步使用同一份菜单。</div>
        </div>
        <div class="recipe-count" id="recipeCount">0 道</div>
      </div>
      <form class="recipe-form" id="recipeForm">
        <input class="field" id="recipeName" placeholder="菜名，如 青椒肉丝" autocomplete="off">
        <select class="select" id="recipeMealType">
          <option value="午餐" selected>午餐</option>
          <option value="早餐">早餐</option>
          <option value="晚餐">晚餐</option>
          <option value="夜宵">夜宵</option>
        </select>
        <input class="field full" id="recipeNote" placeholder="备注，可不填，如 15 分钟快手菜" autocomplete="off">
        <textarea class="textarea full" id="recipeSteps" placeholder="精简做法，可不填。一行一步。"></textarea>
        <textarea class="textarea full" id="recipeDetailSteps" placeholder="详细做法，可不填。一行一步。"></textarea>
        <button class="primary-btn full" type="submit">添加到云端菜单</button>
      </form>
      <div class="recipe-toolbar">
        <select class="select" id="recipeFilter">
          <option value="全部">全部餐别</option>
          <option value="早餐">早餐</option>
          <option value="午餐" selected>午餐</option>
          <option value="晚餐">晚餐</option>
          <option value="夜宵">夜宵</option>
        </select>
        <button class="ghost-btn" type="button" onclick="loadRecipes()">刷新食谱</button>
      </div>
      <div class="recipe-list" id="recipeList">
        <div class="loading-state">
          <div class="spinner"></div>
          <div class="loading-text">加载食谱中...</div>
        </div>
      </div>
    </div>
  </div>
  <div class="main tab-panel" data-panel="notify">
    <div class="section-card">
      <div class="section-head">
        <div>
          <div class="section-title">企业微信机器人</div>
          <div class="section-desc">控制点菜确认后是否推送企业微信，也可以直接替换机器人 webhook。</div>
        </div>
        <div class="recipe-count" id="wecomBadge">加载中</div>
      </div>
      <div class="admin-grid">
        <div class="status-line">
          <div class="status-main">
            <span class="status-title" id="wecomStatusTitle">企业微信通知</span>
            <span class="status-desc" id="wecomStatusDesc">正在读取配置...</span>
          </div>
          <button class="switch-btn off" id="wecomToggleBtn" type="button" onclick="toggleWeCom(this)">开关</button>
        </div>
        <div class="webhook-row">
          <input class="field" id="wecomWebhookInput" placeholder="粘贴新的企业微信机器人 webhook">
          <button class="primary-btn" type="button" onclick="saveWeComWebhook(this)">更换</button>
        </div>
        <button class="ghost-btn" type="button" onclick="testWeCom(this)">发送测试消息</button>
      </div>
    </div>
  </div>
  <div class="footer"><span>数据由服务端持久保存 · 不会自动清理</span></div>
  <div class="toast" id="toast"></div>
  <button class="refresh-btn" id="refreshBtn" onclick="refresh()" title="刷新">↻</button>
  <script>
    const API = '/v1/global/draws';
    const RECIPES_API = '/v1/global/recipes';
    const WECOM_API = '/v1/admin/wecom';
    const WEB_USER_HEADERS = { 'content-type': 'application/json', 'x-user-id': 'web-dashboard', 'x-display-name': 'Web Dashboard' };
    let allDraws = [];
    let allRecipes = [];
    let wecomConfig = { enabled: false, hasWebhook: false, webhookMasked: '' };
    let currentFilter = 'all';
    let recipeFilter = '午餐';
    let activeTab = 'history';

    const avatarColors = ['#e8553a','#f59e0b','#10b981','#3b82f6','#8b5cf6','#ec4899','#14b8a6','#f97316'];
    function getColor(name) { let h=0; for(let i=0;i<name.length;i++) h=name.charCodeAt(i)+((h<<5)-h); return avatarColors[Math.abs(h)%avatarColors.length]; }
    function escapeHtml(value) {
      return String(value || '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
    }
    function splitLines(value) {
      return String(value || '').split(/\\n+/).map(s => s.trim()).filter(Boolean);
    }
    function showToast(message) {
      const el = document.getElementById('toast');
      el.textContent = message;
      el.classList.add('show');
      clearTimeout(showToast.timer);
      showToast.timer = setTimeout(() => el.classList.remove('show'), 1800);
    }
    function setBusy(btn, busy) {
      if (!btn) return;
      btn.disabled = busy;
      if (busy) {
        btn.dataset.label = btn.textContent;
        btn.textContent = '处理中...';
      } else if (btn.dataset.label) {
        btn.textContent = btn.dataset.label;
        delete btn.dataset.label;
      }
    }
    function normalizeMealType(mealType) {
      if (mealType === 'lunch' || mealType === '午餐') return '午餐';
      if (mealType === 'dinner' || mealType === '晚餐') return '晚餐';
      if (mealType === 'breakfast' || mealType === '早餐') return '早餐';
      if (mealType === 'snack' || mealType === '夜宵') return '夜宵';
      return mealType || '午餐';
    }
    function mealClass(mealType) {
      const normalized = normalizeMealType(mealType);
      if (normalized === '晚餐') return 'meal-dinner';
      if (normalized === '早餐') return 'meal-breakfast';
      if (normalized === '夜宵') return 'meal-snack';
      return 'meal-lunch';
    }

    function formatDateLabel(dateStr) {
      const today = new Date(Date.now()+8*3600000).toISOString().slice(0,10);
      const yesterday = new Date(Date.now()+8*3600000-86400000).toISOString().slice(0,10);
      if (dateStr === today) return '今天';
      if (dateStr === yesterday) return '昨天';
      const [,m,d] = dateStr.split('-');
      return Number(m)+'月'+Number(d)+'日';
    }

    function render() {
      const draws = currentFilter === 'all' ? allDraws : allDraws.filter(d => normalizeMealType(d.mealType) === currentFilter);
      const today = new Date(Date.now()+8*3600000).toISOString().slice(0,10);
      document.getElementById('totalCount').textContent = allDraws.length;
      document.getElementById('todayCount').textContent = allDraws.filter(d=>d.date===today).length;
      document.getElementById('peopleCount').textContent = new Set(allDraws.map(d=>d.displayName)).size;

      const todayDishes = allDraws.filter(d=>d.date===today).map(d=>d.name);
      const sub = todayDishes.length ? '今天已点: ' + [...new Set(todayDishes)].join('、') : '今天还没有人点菜';
      document.getElementById('heroSub').textContent = sub;

      if (draws.length === 0) {
        document.getElementById('list').innerHTML = \`
          <div class="empty-state">
            <div class="empty-icon">🍽️</div>
            <div class="empty-title">暂无记录</div>
            <div class="empty-desc">去小程序点一个吧</div>
          </div>\`;
        return;
      }

      const groups = {};
      draws.forEach(d => { if(!groups[d.date]) groups[d.date]=[]; groups[d.date].push(d); });
      const sortedDates = Object.keys(groups).sort((a,b)=>b.localeCompare(a));

      let html = '';
      sortedDates.forEach(date => {
        const badge = date === today ? '<span class="date-badge">TODAY</span>' : '';
        html += \`<div class="date-group"><div class="date-header">\${formatDateLabel(date)} \${badge}</div>\`;
        groups[date].forEach((d, i) => {
          const safeName = escapeHtml(d.displayName);
          const initial = escapeHtml(String(d.displayName || '客')[0]);
          const avatarHtml = \`<div class="avatar" style="background:\${getColor(String(d.displayName || ''))}">\${initial}\${d.avatarUrl ? \`<img src="\${escapeHtml(d.avatarUrl)}" alt="" onerror="this.remove()">\` : ''}</div>\`;
          html += \`
            <div class="record-card" style="animation-delay:\${Math.min(i, 8)*0.05}s">
              \${avatarHtml}
              <div class="record-body">
                <div class="record-name">\${safeName}</div>
                <div class="record-dish">点了 <strong>\${escapeHtml(d.name)}</strong></div>
                <div class="record-bottom">
                  <span class="meal-tag \${mealClass(d.mealType)}">\${escapeHtml(normalizeMealType(d.mealType))}</span>
                  <span class="record-time">\${escapeHtml(d.time)}</span>
                </div>
              </div>
            </div>\`;
        });
        html += '</div>';
      });
      document.getElementById('list').innerHTML = html;
    }

    async function load() {
      try {
        const res = await fetch(API);
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        allDraws = data.data.draws || [];
        render();
      } catch(e) {
        document.getElementById('list').innerHTML = \`
          <div class="empty-state">
            <div class="empty-icon">😅</div>
            <div class="empty-title">加载失败</div>
            <div class="empty-desc">\${e.message}</div>
          </div>\`;
      }
    }

    function renderRecipes() {
      const recipes = recipeFilter === '全部' ? allRecipes : allRecipes.filter(r => r.mealType === recipeFilter);
      document.getElementById('recipeCount').textContent = recipeFilter === '全部'
        ? allRecipes.length + ' 道'
        : recipes.length + ' 道 / 共 ' + allRecipes.length + ' 道';
      renderManualPicker();

      if (!recipes.length) {
        document.getElementById('recipeList').innerHTML = \`
          <div class="empty-state">
            <div class="empty-icon">🥢</div>
            <div class="empty-title">暂无食谱</div>
            <div class="empty-desc">切换餐别或添加一道新菜</div>
          </div>\`;
        return;
      }

      document.getElementById('recipeList').innerHTML = recipes.map(recipe => {
        const stepsCount = (recipe.detailSteps?.length || recipe.steps?.length || 0);
        return \`
        <div class="recipe-row">
          <div>
            <span class="recipe-name">\${escapeHtml(recipe.name)}</span>
            <span class="meal-chip">\${escapeHtml(recipe.mealType)}</span>
            \${stepsCount ? \`<span class="meal-chip">做法 \${stepsCount} 步</span>\` : ''}
            \${recipe.note ? \`<span class="recipe-note">\${escapeHtml(recipe.note)}</span>\` : ''}
          </div>
          <button class="danger-btn" type="button" onclick="deleteRecipe('\${encodeURIComponent(recipe.id)}', this)">删除</button>
        </div>\`;
      }).join('');
    }

    async function loadRecipes() {
      document.getElementById('recipeList').innerHTML = \`
        <div class="loading-state">
          <div class="spinner"></div>
          <div class="loading-text">加载食谱中...</div>
        </div>\`;
      try {
        const res = await fetch(RECIPES_API);
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || '加载失败');
        allRecipes = data.data.recipes || [];
        renderRecipes();
      } catch (e) {
        document.getElementById('recipeList').innerHTML = \`
          <div class="empty-state">
            <div class="empty-icon">😅</div>
            <div class="empty-title">食谱加载失败</div>
            <div class="empty-desc">\${escapeHtml(e.message)}</div>
          </div>\`;
      }
    }

    function renderManualPicker() {
      const mealType = document.getElementById('manualMealType')?.value || '午餐';
      const select = document.getElementById('manualRecipeSelect');
      const count = document.getElementById('manualRecipeCount');
      if (!select || !count) return;

      const recipes = allRecipes.filter(recipe => recipe.mealType === mealType);
      count.textContent = recipes.length ? mealType + ' ' + recipes.length + ' 道' : mealType + '暂无菜';
      select.innerHTML = recipes.length
        ? recipes.map(recipe => \`<option value="\${escapeHtml(recipe.name)}">\${escapeHtml(recipe.name)}</option>\`).join('')
        : '<option value="">当前餐别没有食谱</option>';
    }

    async function addRecipe(event) {
      event.preventDefault();
      const nameEl = document.getElementById('recipeName');
      const mealEl = document.getElementById('recipeMealType');
      const noteEl = document.getElementById('recipeNote');
      const stepsEl = document.getElementById('recipeSteps');
      const detailStepsEl = document.getElementById('recipeDetailSteps');
      const name = nameEl.value.trim();
      if (!name) {
        showToast('先填写菜名');
        nameEl.focus();
        return;
      }

      const recipe = {
        id: 'web-' + Date.now(),
        name,
        mealType: mealEl.value,
        note: noteEl.value.trim(),
        steps: splitLines(stepsEl.value),
        detailSteps: splitLines(detailStepsEl.value)
      };

      const submitBtn = event.target.querySelector('button[type="submit"]');
      setBusy(submitBtn, true);
      try {
        const res = await fetch(RECIPES_API, {
          method: 'POST',
          headers: WEB_USER_HEADERS,
          body: JSON.stringify(recipe)
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || '添加失败');
        nameEl.value = '';
        noteEl.value = '';
        stepsEl.value = '';
        detailStepsEl.value = '';
        recipeFilter = recipe.mealType;
        document.getElementById('recipeFilter').value = recipeFilter;
        showToast('已添加到云端菜单');
        await loadRecipes();
      } catch (e) {
        showToast(e.message || '添加失败');
      } finally {
        setBusy(submitBtn, false);
      }
    }

    async function deleteRecipe(encodedId, btn) {
      const id = decodeURIComponent(encodedId);
      const recipe = allRecipes.find(r => r.id === id);
      if (!recipe) return;
      if (!confirm('删除「' + recipe.name + '」？小程序也会同步删除。')) return;

      setBusy(btn, true);
      try {
        const res = await fetch(RECIPES_API + '/' + encodeURIComponent(id), {
          method: 'DELETE',
          headers: WEB_USER_HEADERS
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || '删除失败');
        showToast('已从云端删除');
        await loadRecipes();
      } catch (e) {
        showToast(e.message || '删除失败');
        setBusy(btn, false);
      }
    }

    async function confirmManualDish(btn) {
      const mealType = document.getElementById('manualMealType').value;
      const name = document.getElementById('manualRecipeSelect').value;

      if (!name) {
        showToast('先选择一道菜');
        return;
      }

      if (!confirm('确认今天' + mealType + '吃「' + name + '」？')) return;

      setBusy(btn, true);
      try {
        const res = await fetch(API, {
          method: 'POST',
          headers: WEB_USER_HEADERS,
          body: JSON.stringify({ mealType, name })
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || '确认失败');
        showToast('已确认并通知');
        await load();
      } catch (e) {
        showToast(e.message || '确认失败');
      } finally {
        setBusy(btn, false);
      }
    }

    function renderWeCom() {
      const enabled = Boolean(wecomConfig.enabled);
      document.getElementById('wecomBadge').textContent = enabled ? '已开启' : '已关闭';
      document.getElementById('wecomStatusTitle').textContent = enabled ? '企业微信通知已开启' : '企业微信通知已关闭';
      document.getElementById('wecomStatusDesc').textContent = wecomConfig.hasWebhook
        ? '当前 webhook: ' + (wecomConfig.webhookMasked || '已配置')
        : '还没有配置 webhook，开启后也不会发送。';
      const btn = document.getElementById('wecomToggleBtn');
      btn.textContent = enabled ? '关闭' : '开启';
      btn.classList.toggle('off', !enabled);
    }

    async function loadWeCom() {
      try {
        const res = await fetch(WECOM_API);
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || '读取失败');
        wecomConfig = data.data || wecomConfig;
        renderWeCom();
      } catch (e) {
        showToast(e.message || '企业微信配置读取失败');
      }
    }

    async function saveWeCom(payload) {
      const res = await fetch(WECOM_API, {
        method: 'POST',
        headers: WEB_USER_HEADERS,
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || '保存失败');
      wecomConfig = data.data || wecomConfig;
      renderWeCom();
    }

    async function toggleWeCom(btn) {
      setBusy(btn, true);
      try {
        await saveWeCom({ enabled: !wecomConfig.enabled });
        showToast(wecomConfig.enabled ? '企业微信通知已开启' : '企业微信通知已关闭');
      } catch (e) {
        showToast(e.message || '操作失败');
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    async function saveWeComWebhook(btn) {
      const input = document.getElementById('wecomWebhookInput');
      const webhook = input.value.trim();
      if (!webhook) {
        showToast('先粘贴 webhook');
        input.focus();
        return;
      }
      if (!webhook.startsWith('https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=')) {
        showToast('webhook 格式不对');
        return;
      }
      setBusy(btn, true);
      try {
        await saveWeCom({ webhook, enabled: true });
        input.value = '';
        showToast('webhook 已更换并开启');
      } catch (e) {
        showToast(e.message || '保存失败');
      } finally {
        setBusy(btn, false);
      }
    }

    async function testWeCom(btn) {
      setBusy(btn, true);
      try {
        const res = await fetch('/v1/admin/wecom/test', { method: 'POST', headers: WEB_USER_HEADERS });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || '测试失败');
        if (data.data?.wecom?.errcode !== 0) throw new Error(data.data?.wecom?.errmsg || '企业微信返回失败');
        showToast('测试消息已发送');
      } catch (e) {
        showToast(e.message || '测试失败');
      } finally {
        setBusy(btn, false);
      }
    }

    function refresh() {
      const btn = document.getElementById('refreshBtn');
      btn.classList.add('spinning');
      setTimeout(()=>btn.classList.remove('spinning'), 600);
      if (activeTab === 'history') load();
      if (activeTab === 'recipes') loadRecipes();
      if (activeTab === 'notify') loadWeCom();
    }

    function switchTab(tab) {
      activeTab = tab;
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
      });
      document.querySelectorAll('.tab-panel').forEach(panel => {
        panel.classList.toggle('active', panel.dataset.panel === tab);
      });

      if (tab === 'history' && !allDraws.length) load();
      if (tab === 'recipes' && !allRecipes.length) loadRecipes();
      if (tab === 'notify') loadWeCom();
    }

    document.getElementById('filterBar').addEventListener('click', e => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      render();
    });

    document.getElementById('tabsBar').addEventListener('click', e => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      switchTab(btn.dataset.tab);
    });

    document.getElementById('recipeForm').addEventListener('submit', addRecipe);
    document.getElementById('recipeFilter').addEventListener('change', e => {
      recipeFilter = e.target.value;
      renderRecipes();
    });
    document.getElementById('manualMealType').addEventListener('change', renderManualPicker);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && activeTab === 'history') load();
    });

    load();
    loadRecipes();
    loadWeCom();
  </script>
</body>
</html>`

function html(body, status = 200) {
  return new Response(body, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'access-control-allow-origin': '*'
    }
  })
}

async function ensureUser(client, userId, displayName) {
  if (!userId) throw new Error('缺少用户ID')
  await client.query(`alter table members add column if not exists avatar_url text default ''`)
  await client.query(
    `INSERT INTO members (room_id, member_name, member_token, avatar_url) VALUES (1, $1, $2, '') ON CONFLICT (member_token) DO UPDATE SET member_name=excluded.member_name`,
    [displayName || `用户${String(userId).slice(-4)}`, userId]
  )
}

async function ensureRecipesTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS recipes (
      id text primary key,
      room_id bigint not null references rooms(id) on delete cascade default 1,
      name text not null,
      meal_type text not null,
      note text not null default '',
      steps jsonb not null default '[]'::jsonb,
      detail_steps jsonb not null default '[]'::jsonb,
      created_by text not null default '',
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `)
  await client.query(`UPDATE recipes SET note='' WHERE note IS NULL`)
  await client.query(`CREATE INDEX IF NOT EXISTS idx_recipes_room_created_at ON recipes(room_id, created_at DESC)`)
}

function cleanText(value) {
  return value == null ? '' : String(value)
}

function cleanNote(value) {
  const note = cleanText(value).trim()
  return note || ' '
}

async function ensureNotificationTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS notification_subscribers (
      member_token text primary key,
      enabled boolean not null default true,
      quota_remaining integer not null default 0,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `)
  await client.query(`
    ALTER TABLE notification_subscribers
    ADD COLUMN IF NOT EXISTS quota_remaining integer not null default 0
  `)
}

async function ensureSettingsTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS app_settings (
      setting_key text primary key,
      setting_value text not null default '',
      updated_at timestamptz not null default now()
    )
  `)
}

async function getSetting(client, key, fallback = '') {
  await ensureSettingsTable(client)
  const result = await client.query(`SELECT setting_value FROM app_settings WHERE setting_key=$1 LIMIT 1`, [key])
  return result.rows[0]?.setting_value ?? fallback
}

async function setSetting(client, key, value) {
  await ensureSettingsTable(client)
  await client.query(
    `INSERT INTO app_settings (setting_key, setting_value)
     VALUES ($1, $2)
     ON CONFLICT (setting_key) DO UPDATE SET setting_value=excluded.setting_value, updated_at=now()`,
    [key, value]
  )
}

function maskWebhook(webhook) {
  if (!webhook) return ''
  const key = webhook.split('key=')[1] || ''
  return key ? `...${key.slice(-8)}` : '已配置'
}

async function getWeComConfig(client, env) {
  const enabled = (await getSetting(client, 'wecom_enabled', 'true')) !== 'false'
  const storedWebhook = await getSetting(client, 'wecom_webhook', '')
  const webhook = storedWebhook || env.WECOM_WEBHOOK || ''
  return {
    enabled,
    webhook,
    hasWebhook: Boolean(webhook),
    webhookMasked: maskWebhook(webhook),
    source: storedWebhook ? 'dashboard' : (env.WECOM_WEBHOOK ? 'secret' : 'none')
  }
}

async function getWeChatAccessToken(env) {
  if (!env.WECHAT_APPID || !env.WECHAT_SECRET) return ''
  const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${env.WECHAT_APPID}&secret=${env.WECHAT_SECRET}`
  const resp = await fetch(url)
  const data = await resp.json()
  return data.access_token || ''
}

async function notifySubscribers(client, env, draw) {
  if (!env.NOTIFY_TEMPLATE_ID) return
  await ensureNotificationTable(client)

  const subscribers = await client.query(
    `SELECT member_token FROM notification_subscribers WHERE enabled=true AND quota_remaining > 0`
  )
  if (!subscribers.rows.length) return

  const accessToken = await getWeChatAccessToken(env)
  if (!accessToken) return

  const notifyUrl = `https://api.weixin.qq.com/cgi-bin/message/subscribe/send?access_token=${accessToken}`
  const messageData = {
    thing5: { value: cleanText(draw.displayName).slice(0, 20) || '有人' },
    thing6: { value: cleanText(draw.name).slice(0, 20) },
    time2: { value: `${draw.date} ${draw.time}` },
    thing7: { value: `${cleanText(draw.mealType).slice(0, 16)} 已确认` }
  }

  await Promise.allSettled(subscribers.rows.map(async (row) => {
    const resp = await fetch(notifyUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        touser: row.member_token,
        template_id: env.NOTIFY_TEMPLATE_ID,
        page: 'pages/history/history',
        miniprogram_state: env.WECHAT_MINIPROGRAM_STATE || 'developer',
        lang: 'zh_CN',
        data: messageData
      })
    })
    const result = await resp.json().catch(() => ({}))
    if (result.errcode === 0) {
      await client.query(
        `UPDATE notification_subscribers
         SET quota_remaining=greatest(quota_remaining - 1, 0), updated_at=now()
         WHERE member_token=$1`,
        [row.member_token]
      )
    }
  }))
}

async function notifyWeCom(client, env, draw) {
  const config = await getWeComConfig(client, env)
  if (!config.enabled || !config.webhook) return null

  const content = [
    '王总的后厨',
    `${cleanText(draw.displayName) || '有人'} 确认了${cleanText(draw.mealType) || '午餐'}吃：${cleanText(draw.name)}`,
    `时间：${draw.date} ${draw.time}`
  ].join('\n')

  const resp = await fetch(config.webhook, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      msgtype: 'text',
      text: { content }
    })
  })
  return resp.json()
}

async function sendTestNotification(env, touser) {
  if (!env.NOTIFY_TEMPLATE_ID) {
    return { ok: false, error: 'NOTIFY_TEMPLATE_ID 未配置' }
  }

  const accessToken = await getWeChatAccessToken(env)
  if (!accessToken) {
    return { ok: false, error: '微信 access_token 获取失败' }
  }

  const notifyUrl = `https://api.weixin.qq.com/cgi-bin/message/subscribe/send?access_token=${accessToken}`
  const resp = await fetch(notifyUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      touser,
      template_id: env.NOTIFY_TEMPLATE_ID,
      page: 'pages/history/history',
      miniprogram_state: env.WECHAT_MINIPROGRAM_STATE || 'developer',
      lang: 'zh_CN',
      data: {
        thing5: { value: '测试用户' },
        thing6: { value: '通知测试菜' },
        time2: { value: '2026-06-03 12:00' },
        thing7: { value: '午餐 已确认' }
      }
    })
  })
  const data = await resp.json()
  return { ok: data.errcode === 0, data }
}

async function sendTestNotificationToSubscribers(client, env) {
  await ensureNotificationTable(client)
  const subscribers = await client.query(
    `SELECT member_token FROM notification_subscribers WHERE enabled=true`
  )

  const results = []
  for (const row of subscribers.rows) {
    const result = await sendTestNotification(env, row.member_token)
    results.push({
      user: `${row.member_token.slice(0, 6)}...${row.member_token.slice(-6)}`,
      ...result
    })
  }
  return results
}

export default {
  async fetch(request, env) {
    const origin = env.ALLOWED_ORIGIN || '*'
    if (request.method === 'OPTIONS') return json({ ok: true }, 200, origin)

    const conn = env.DATABASE_URL || (env.NILE_DB && env.NILE_DB.connectionString)
    const client = new pg.Client({ connectionString: conn, ssl: true })
    await client.connect()

    try {
      const url = new URL(request.url)
      const path = url.pathname

      // Dashboard at root
      if (path === '/' || path === '/dashboard') {
        return html(DASHBOARD_HTML)
      }

      // Ensure global room exists
      await client.query(`INSERT INTO rooms (id, room_code) VALUES (1, 'GLOBAL') ON CONFLICT (id) DO NOTHING`)

      const userId = request.headers.get('x-user-id') || ''
      const displayName = request.headers.get('x-display-name') || ''

      if (path === '/v1/health') return json({ ok: true, data: { status: 'ok' } }, 200, origin)

      if (path === '/v1/auth/login' && request.method === 'POST') {
        const body = await request.json()
        if (!body?.code) return json({ ok: false, error: '缺少code' }, 400, origin)
        const loginResp = await fetch(`https://api.weixin.qq.com/sns/jscode2session?appid=${env.WECHAT_APPID}&secret=${env.WECHAT_SECRET}&js_code=${body.code}&grant_type=authorization_code`)
        const loginData = await loginResp.json()
        if (!loginData.openid) return json({ ok: false, error: loginData.errmsg || '登录失败' }, 400, origin)
        await ensureUser(client, loginData.openid, '')
        return json({ ok: true, data: { openid: loginData.openid } }, 200, origin)
      }

      if (path === '/v1/auth/profile' && request.method === 'POST') {
        if (!userId) return json({ ok: false, error: '未登录' }, 401, origin)
        await ensureUser(client, userId, displayName)
        const body = await request.json() || {}
        const newName = body.displayName || displayName || `用户${String(userId).slice(-4)}`
        if (body.avatarUrl) {
          await client.query(
            `UPDATE members SET member_name=$1, avatar_url=$2 WHERE member_token=$3`,
            [newName, body.avatarUrl, userId]
          )
        } else {
          await client.query(
            `UPDATE members SET member_name=$1 WHERE member_token=$2`,
            [newName, userId]
          )
        }
        return json({ ok: true, data: { updated: true } }, 200, origin)
      }

      if (path === '/v1/notify/config' && request.method === 'GET') {
        let remain = 0
        if (userId) {
          await ensureNotificationTable(client)
          const quota = await client.query(
            `SELECT quota_remaining FROM notification_subscribers WHERE member_token=$1 LIMIT 1`,
            [userId]
          )
          remain = Number(quota.rows[0]?.quota_remaining || 0)
        }
        return json({
          ok: true,
          data: {
            templateId: env.NOTIFY_TEMPLATE_ID || '',
            enabled: Boolean(env.NOTIFY_TEMPLATE_ID),
            remain
          }
        }, 200, origin)
      }

      if (path === '/v1/notify/subscribe' && request.method === 'POST') {
        if (!userId) return json({ ok: false, error: '未登录' }, 401, origin)
        const body = await request.json().catch(() => ({}))
        const count = Math.max(1, Math.min(3, Number(body.count || 1)))
        await ensureUser(client, userId, displayName)
        await ensureNotificationTable(client)
        const result = await client.query(
          `INSERT INTO notification_subscribers (member_token, enabled, quota_remaining)
           VALUES ($1, true, $2)
           ON CONFLICT (member_token) DO UPDATE
           SET enabled=true,
               quota_remaining=notification_subscribers.quota_remaining + excluded.quota_remaining,
               updated_at=now()
           RETURNING quota_remaining`,
          [userId, count]
        )
        return json({
          ok: true,
          data: {
            subscribed: true,
            added: count,
            remain: result.rows[0]?.quota_remaining || count
          }
        }, 200, origin)
      }

      if (path === '/v1/notify/test' && request.method === 'POST') {
        if (!userId) return json({ ok: false, error: '未登录' }, 401, origin)
        const result = await sendTestNotification(env, userId)
        return json({ ok: true, data: result }, 200, origin)
      }

      if (path === '/v1/notify/test-all' && request.method === 'POST') {
        const results = await sendTestNotificationToSubscribers(client, env)
        return json({ ok: true, data: { count: results.length, results } }, 200, origin)
      }

      if (path === '/v1/notify/templates' && request.method === 'GET') {
        const accessToken = await getWeChatAccessToken(env)
        if (!accessToken) return json({ ok: false, error: '微信 access_token 获取失败' }, 500, origin)
        const resp = await fetch(`https://api.weixin.qq.com/wxaapi/newtmpl/gettemplate?access_token=${accessToken}`)
        const data = await resp.json()
        return json({ ok: true, data }, 200, origin)
      }

      if (path === '/v1/admin/wecom' && request.method === 'GET') {
        const config = await getWeComConfig(client, env)
        return json({
          ok: true,
          data: {
            enabled: config.enabled,
            hasWebhook: config.hasWebhook,
            webhookMasked: config.webhookMasked,
            source: config.source
          }
        }, 200, origin)
      }

      if (path === '/v1/admin/wecom' && request.method === 'POST') {
        const body = await request.json()

        if (typeof body.enabled === 'boolean') {
          await setSetting(client, 'wecom_enabled', body.enabled ? 'true' : 'false')
        }

        if (typeof body.webhook === 'string' && body.webhook.trim()) {
          const webhook = body.webhook.trim()
          if (!webhook.startsWith('https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=')) {
            return json({ ok: false, error: 'webhook 格式不正确' }, 400, origin)
          }
          await setSetting(client, 'wecom_webhook', webhook)
        }

        const config = await getWeComConfig(client, env)
        return json({
          ok: true,
          data: {
            enabled: config.enabled,
            hasWebhook: config.hasWebhook,
            webhookMasked: config.webhookMasked,
            source: config.source
          }
        }, 200, origin)
      }

      if (path === '/v1/admin/wecom/test' && request.method === 'POST') {
        const now = new Date(Date.now() + 8 * 60 * 60 * 1000)
        const pad = (n) => String(n).padStart(2, '0')
        const result = await notifyWeCom(client, env, {
          displayName: '网页后台测试',
          mealType: '午餐',
          name: '企业微信机器人测试',
          date: `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())}`,
          time: `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}`
        })
        return json({ ok: true, data: { wecom: result } }, 200, origin)
      }

      if (path === '/v1/auth/avatar' && request.method === 'POST') {
        if (!userId) return json({ ok: false, error: '未登录' }, 401, origin)
        const body = await request.json()
        const avatarBase64 = body?.avatarBase64 || ''
        // Limit avatar size: ~500KB base64 = ~375KB image
        if (avatarBase64.length > 700000) return json({ ok: false, error: '头像文件过大' }, 400, origin)
        await client.query(
          `UPDATE members SET avatar_url=$1 WHERE member_token=$2`,
          [avatarBase64, userId]
        )
        return json({ ok: true, data: { updated: true } }, 200, origin)
      }

      if (path.startsWith('/v1/global/')) {
        // Only ensure user for write operations
        if (request.method === 'POST' && path !== '/v1/global/draws/clear') {
          await ensureUser(client, userId, displayName)
        }
      }

      if (path === '/v1/global/draws' && request.method === 'GET') {
        const result = await client.query(
          `SELECT d.id, d.draw_date as date, d.draw_time as time, d.meal_type as "mealType", d.dish_name as name, m.member_name as "displayName", m.member_token as "userId", m.avatar_url as "avatarUrl" FROM draws d JOIN members m ON m.id = d.member_id WHERE d.room_id=1 ORDER BY d.created_at DESC LIMIT 300`
        )
        // Convert base64 avatarUrl to API endpoint URL to avoid bloating response
        const draws = result.rows.map(d => {
          const row = { ...d }
          if (d.avatarUrl && d.avatarUrl.startsWith('data:')) {
            row.avatarUrl = `/v1/avatar/${d.userId}`
          }
          return row
        })
        return json({ ok: true, data: { draws } }, 200, origin)
      }

      if (path === '/v1/global/recipes' && request.method === 'GET') {
        await ensureRecipesTable(client)
        const result = await client.query(
          `SELECT id, name, meal_type as "mealType", nullif(note, ' ') as note, steps, detail_steps as "detailSteps" FROM recipes WHERE room_id=1 ORDER BY created_at DESC`
        )
        return json({ ok: true, data: { recipes: result.rows } }, 200, origin)
      }

      if (path === '/v1/global/recipes' && request.method === 'POST') {
        await ensureRecipesTable(client)
        const body = await request.json()
        const recipes = Array.isArray(body?.recipes) ? body.recipes : null

        if (recipes) {
          await client.query('BEGIN')
          await client.query(`DELETE FROM recipes WHERE room_id=1`)
          for (const recipe of recipes) {
            if (!recipe?.id || !recipe?.name || !recipe?.mealType) continue
            await client.query(
              `INSERT INTO recipes (id, room_id, name, meal_type, note, steps, detail_steps, created_by)
               VALUES ($1, 1, $2, $3, $4, $5::jsonb, $6::jsonb, $7)`,
              [
                cleanText(recipe.id),
                cleanText(recipe.name),
                cleanText(recipe.mealType),
                cleanNote(recipe.note),
                JSON.stringify(Array.isArray(recipe.steps) ? recipe.steps : []),
                JSON.stringify(Array.isArray(recipe.detailSteps) ? recipe.detailSteps : []),
                userId || ''
              ]
            )
          }
          await client.query('COMMIT')
          return json({ ok: true, data: { replaced: true, count: recipes.length } }, 200, origin)
        }

        if (!body?.name || !body?.mealType) return json({ ok: false, error: '参数缺失' }, 400, origin)
        const id = String(body.id || `r${Date.now()}`)
        await client.query(
          `INSERT INTO recipes (id, room_id, name, meal_type, note, steps, detail_steps, created_by)
           VALUES ($1, 1, $2, $3, $4, $5::jsonb, $6::jsonb, $7)
           ON CONFLICT (id) DO UPDATE SET
             name=excluded.name,
             meal_type=excluded.meal_type,
             note=excluded.note,
             steps=excluded.steps,
             detail_steps=excluded.detail_steps,
             updated_at=now()`,
          [
            id,
            cleanText(body.name),
            cleanText(body.mealType),
            cleanNote(body.note),
            JSON.stringify(Array.isArray(body.steps) ? body.steps : []),
            JSON.stringify(Array.isArray(body.detailSteps) ? body.detailSteps : []),
            userId || ''
          ]
        )
        return json({ ok: true, data: { saved: true, id } }, 200, origin)
      }

      const recipeDeleteMatch = path.match(/^\/v1\/global\/recipes\/([^/]+)$/)
      if (recipeDeleteMatch && request.method === 'DELETE') {
        await ensureRecipesTable(client)
        const recipeId = decodeURIComponent(recipeDeleteMatch[1])
        const r = await client.query(`DELETE FROM recipes WHERE room_id=1 AND id=$1`, [recipeId])
        return json({ ok: true, data: { deleted: r.rowCount } }, 200, origin)
      }

      if (path.startsWith('/v1/avatar/') && request.method === 'GET') {
        const userId = path.slice('/v1/avatar/'.length)
        const result = await client.query(
          `SELECT avatar_url FROM members WHERE member_token=$1 AND room_id=1 LIMIT 1`,
          [userId]
        )
        const avatarUrl = result.rows[0]?.avatar_url
        if (!avatarUrl || !avatarUrl.startsWith('data:')) {
          return new Response('', { status: 404 })
        }
        // Parse data:image/png;base64,...
        const match = avatarUrl.match(/^data:(image\/\w+);base64,(.+)$/)
        if (!match) return new Response('', { status: 404 })
        const [, mimeType, b64] = match
        const binary = Uint8Array.from(atob(b64), c => c.charCodeAt(0))
        return new Response(binary, {
          headers: {
            'content-type': mimeType,
            'cache-control': 'public, max-age=3600',
            'access-control-allow-origin': '*'
          }
        })
      }

      if (path === '/v1/global/draws' && request.method === 'POST') {
        const body = await request.json()
        if (!body?.mealType || !body?.name) return json({ ok: false, error: '参数缺失' }, 400, origin)
        const member = await client.query(`SELECT id FROM members WHERE member_token=$1 LIMIT 1`, [userId])
        const now = new Date(Date.now() + 8 * 60 * 60 * 1000) // UTC+8 Beijing time
        const pad = (n) => String(n).padStart(2, '0')
        const date = `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())}`
        const time = `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}`
        await client.query(
          `INSERT INTO draws (room_id, member_id, meal_type, dish_name, draw_date, draw_time) VALUES (1, $1, $2, $3, $4, $5)`,
          [member.rows[0].id, String(body.mealType), String(body.name), date, time]
        )
        const newDraw = await client.query(
          `SELECT id FROM draws WHERE member_id=$1 AND dish_name=$2 AND draw_date=$3 AND draw_time=$4 ORDER BY created_at DESC LIMIT 1`,
          [member.rows[0].id, String(body.name), date, time]
        )
        await notifySubscribers(client, env, {
          displayName,
          mealType: String(body.mealType),
          name: String(body.name),
          date,
          time
        })
        await notifyWeCom(client, env, {
          displayName,
          mealType: String(body.mealType),
          name: String(body.name),
          date,
          time
        })
        return json({ ok: true, data: { saved: true, id: newDraw.rows[0]?.id || null } }, 200, origin)
      }

      // Delete a single draw (only by the owner)
      const deleteMatch = path.match(/^\/v1\/global\/draws\/(\d+)$/)
      if (deleteMatch && request.method === 'DELETE') {
        if (!userId) return json({ ok: false, error: '未登录' }, 401, origin)
        const drawId = deleteMatch[1]
        const member = await client.query(`SELECT id FROM members WHERE member_token=$1 LIMIT 1`, [userId])
        if (!member.rows.length) return json({ ok: false, error: '用户不存在' }, 403, origin)
        const r = await client.query(
          `DELETE FROM draws WHERE id=$1 AND member_id=$2 AND room_id=1`,
          [drawId, member.rows[0].id]
        )
        if (r.rowCount === 0) return json({ ok: false, error: '无权删除或记录不存在' }, 403, origin)
        return json({ ok: true, data: { deleted: true } }, 200, origin)
      }

      // Admin: clear all draws (requires ADMIN_SECRET)
      if (path === '/v1/admin/clear' && request.method === 'POST') {
        const body = await request.json()
        const secret = env.ADMIN_SECRET || 'claw2026'
        if (body?.secret !== secret) return json({ ok: false, error: '密钥错误' }, 403, origin)
        const r = await client.query('DELETE FROM draws WHERE room_id=1')
        return json({ ok: true, data: { deleted: r.rowCount } }, 200, origin)
      }

      return json({ ok: false, error: 'Not Found' }, 404, origin)
    } catch (err) {
      return json({ ok: false, error: err.message || 'server error' }, 500, '*')
    } finally {
      await client.end()
    }
  }
}
