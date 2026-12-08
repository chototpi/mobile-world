 /* PiFind — hiển thị giá Pi, biểu đồ OKX API, tooltip chuột, trục giá và thống kê 24h.
 * Nạp TRƯỚC script chính của trang.
 */
(() => {
  'use strict';

  const OKX_API = 'https://www.okx.com/api/v5';
  const INST_ID = 'PI-USDT';
  const PRICE_TTL_MS = 60000;

  const $ = id => document.getElementById(id);

  let chartPoints = []; // Mảng chứa [timestamp, price]
  let currentDays = '365';
  let loadSeq = 0;
  let resizeTimer;

  let market = null;
  let marketAt = 0;

  let sourceBase = '';
  let sourceNote = '';
  let sourceSuffix = '';
  let sourceWarn = '';

  let refreshTimer;
  let lastOkAt = 0;
  let displayOk = false;

  let hoverIndex = null; // Quản lý vị trí chuột trên biểu đồ

  const LABELS = {
    '1': 'in 24h',
    '7': 'in 7 day',
    '30': 'in 30 day',
    '365': 'in 1 year',
    'max': 'all time'
  };

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function cacheGet(key, ttl, allowStale) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || 'null');
      if (raw && (allowStale || Date.now() - raw.t < ttl)) return raw.v;
    } catch (e) {}
    return null;
  }

  function cacheSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify({ t: Date.now(), v: value }));
    } catch (e) {}
  }

  const inflight = new Map();

  function okxJson(url, key, ttl) {
    const fresh = cacheGet(key, ttl);
    if (fresh) return Promise.resolve(fresh);
    if (inflight.has(key)) return inflight.get(key);

    const request = (async () => {
      try {
        const response = await fetch(url, { headers: { accept: 'application/json' } });
        if (!response.ok) {
          throw new Error(response.status === 429 ? 'OKX đang giới hạn tần suất.' : 'HTTP ' + response.status);
        }
        const json = await response.json();
        if (json.code !== '0') {
          throw new Error(json.msg || 'Lỗi từ API OKX (code ' + json.code + ')');
        }
        cacheSet(key, json);
        return json;
      } catch (error) {
        const stale = cacheGet(key, ttl, true);
        if (stale) return stale;
        throw error;
      }
    })().finally(() => inflight.delete(key));

    inflight.set(key, request);
    return request;
  }

  function getCandleParams(days) {
    switch (days) {
      case '1': return { bar: '15m', limit: '96' };
      case '7': return { bar: '1H', limit: '168' };
      case '30': return { bar: '4H', limit: '180' };
      case '365': return { bar: '1D', limit: '365' };
      case 'max':
      default: return { bar: '1D', limit: '300' };
    }
  }

  async function fetchAllHistoryCandles(bar) {
    let allData = [];
    let beforeParam = '';
    let safetyCounter = 0;

    while (safetyCounter < 15) {
      safetyCounter++;
      let url = `${OKX_API}/market/history-candles?instId=${encodeURIComponent(INST_ID)}&bar=${bar}&limit=300`;
      if (beforeParam) url += `&after=${beforeParam}`;

      const response = await fetch(url, { headers: { accept: 'application/json' } });
      if (!response.ok) break;
      const json = await response.json();

      if (json.code !== '0' || !Array.isArray(json.data) || json.data.length === 0) break;

      const chunk = json.data;
      allData = allData.concat(chunk);
      const oldestItem = chunk[chunk.length - 1];
      const nextBefore = oldestItem ? oldestItem[0] : null;

      if (!nextBefore || nextBefore === beforeParam || chunk.length < 10) break;
      beforeParam = nextBefore;
      if (chunk.length < 300) break;
    }
    return allData;
  }

  async function fetchChart(days) {
    const { bar, limit } = getCandleParams(days);
    let rawCandles = [];

    if (days === 'max') {
      const cacheKey = 'pifind:okx:history:max';
      const cached = cacheGet(cacheKey, 600000);
      if (cached) {
        rawCandles = cached;
      } else {
        rawCandles = await fetchAllHistoryCandles(bar);
        if (rawCandles.length > 0) cacheSet(cacheKey, rawCandles);
      }
    }

    if (!rawCandles.length) {
      const url = `${OKX_API}/market/candles?instId=${encodeURIComponent(INST_ID)}&bar=${bar}&limit=${limit}`;
      const json = await okxJson(url, 'pifind:okx:chart:' + days, days === '1' ? 60000 : 300000);
      if (!json || !Array.isArray(json.data) || !json.data.length) {
        throw new Error('OKX không có dữ liệu biểu đồ cho ' + INST_ID);
      }
      rawCandles = json.data;
    }

    const sorted = [...rawCandles].reverse();
    const prices = sorted.map(c => [Number(c[0]), Number(c[4])]);
    const isFallback = days === 'max' || days === '365';

    return {
      data: { prices },
      actualDays: days,
      fallback: isFallback,
      message: days === 'max' ? 'Hiển thị toàn bộ lịch sử giao dịch trên OKX.' : ''
    };
  }

  // Hàm làm tròn và rút gọn số (ví dụ: 1401000 -> 1.40M)
  function formatCompact(n) {
    if (!n || !Number.isFinite(Number(n)) || n <= 0) return '—';
    const val = Number(n);
    if (val >= 1e9) return (val / 1e9).toFixed(2) + 'B';
    if (val >= 1e6) return (val / 1e6).toFixed(2) + 'M';
    if (val >= 1e3) return (val / 1e3).toFixed(2) + 'K';
    return val.toFixed(2);
  }

  function renderMarketStats(m) {
    if (!m) return;
    if ($('statHigh')) $('statHigh').textContent = fmtPrice(m.high24h);
    if ($('statLow')) $('statLow').textContent = fmtPrice(m.low24h);
    
    if ($('statVolume')) {
      const volText = formatCompact(m.vol24h);
      const ccyText = formatCompact(m.volCcy24h);
      
      let parts = [];
      if (volText !== '—') parts.push(`Pi ${volText}`);
      if (ccyText !== '—') parts.push(`$${ccyText}`);
      
      $('statVolume').textContent = parts.length > 0 ? parts.join(' / ') : '—';
    }
  }
	
  async function fetchMarket() {
    const url = `${OKX_API}/market/ticker?instId=${encodeURIComponent(INST_ID)}`;
    const json = await okxJson(url, 'pifind:okx:market', PRICE_TTL_MS);
    const coin = Array.isArray(json.data) ? json.data[0] : null;

    if (!coin) throw new Error('OKX không trả về ticker cho ' + INST_ID);

    const last = Number(coin.last);
    const open24h = Number(coin.open24h);
    const change24h = (open24h && Number.isFinite(open24h) && open24h > 0)
      ? ((last - open24h) / open24h) * 100
      : null;

    return {
      data: {
        price: last,
        high24h: Number(coin.high24h),
        low24h: Number(coin.low24h),
        vol24h: Number(coin.vol24h),       // Khối lượng giao dịch tính bằng PI
        volCcy24h: Number(coin.volCcy24h), // Giá trị giao dịch tính bằng USDT ($)
        change24h: change24h
      }
    };
  }
	
  function fmtPrice(n) {
    if (n == null || !Number.isFinite(Number(n))) return '—';
    n = Number(n);
    return new Intl.NumberFormat('en-US', {
      style: 'currency', currency: 'USD',
      minimumFractionDigits: n < 1 ? 5 : 2,
      maximumFractionDigits: n < 1 ? 6 : 2
    }).format(n);
  }

  function fmtDate(timestamp, dateOnly) {
    if (!timestamp) return '—';
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return '—';
    const options = { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' };
    const dateStr = date.toLocaleDateString('en-US', options);
    return dateOnly ? `${dateStr} UTC` : `${dateStr} UTC · ${date.toLocaleTimeString()}`;
  }

  function renderSource() {
    const el = $('priceSource');
    if (!el) return;
    el.textContent = [sourceBase, sourceNote, sourceWarn, sourceSuffix].filter(Boolean).join(' · ');
  }

  function setActiveButton(days) {
    document.querySelectorAll('#ranges button').forEach(button => {
      button.classList.toggle('active', button.dataset.days === days);
    });
  }

  // Vẽ biểu đồ Canvas kết hợp đường gióng và Tooltip tương tác
  function drawChart(points, activeIdx = null) {
    const canvas = $('priceChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = rect.width;
    const h = rect.height;

    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const message = text => {
      ctx.fillStyle = '#bcb1c8';
      ctx.font = '13px system-ui';
      ctx.fillText(text, 12, 28);
    };

    if (!points || points.length < 2 || !w || !h) {
      message('Biểu đồ chưa có dữ liệu');
      return;
    }

    const values = points.map(p => Number(p[1])).filter(Number.isFinite);
    if (values.length < 2) {
      message('Dữ liệu giá không hợp lệ');
      return;
    }

    const pad = { l: 8, r: 8, t: 14, b: 12 };
    const min = Math.min(...values);
    const max = Math.max(...values);
    const spread = max - min || Math.abs(max) * 0.01 || 0.00001;

    const lo = min - spread * 0.08;
    const hi = max + spread * 0.08;

    // Cập nhật trục giá bên phải giao diện
    if ($('axisMax')) $('axisMax').textContent = max.toFixed(4);
    if ($('axisMid')) $('axisMid').textContent = ((max + min) / 2).toFixed(4);
    if ($('axisMin')) $('axisMin').textContent = min.toFixed(4);

    const x = i => pad.l + i * (w - pad.l - pad.r) / (points.length - 1);
    const y = v => pad.t + (hi - v) * (h - pad.t - pad.b) / (hi - lo);

    const up = Number(points[points.length - 1][1]) >= Number(points[0][1]);
    const color = up ? '#5ad394' : '#ff718b';
    const rgb = up ? '90,211,148' : '255,113,139';

    // Đường lưới ngang
    ctx.strokeStyle = '#30283b';
    ctx.lineWidth = 1;
    for (let j = 0; j < 3; j++) {
      const yy = pad.t + j * (h - pad.t - pad.b) / 2;
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.lineTo(w, yy);
      ctx.stroke();
    }

    const tracePath = () => {
      ctx.beginPath();
      points.forEach((point, i) => {
        const px = x(i);
        const py = y(Number(point[1]));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
    };

    // Vùng màu gradient bên dưới biểu đồ
    const gradient = ctx.createLinearGradient(0, pad.t, 0, h);
    gradient.addColorStop(0, 'rgba(' + rgb + ',.22)');
    gradient.addColorStop(1, 'rgba(' + rgb + ',.015)');

    tracePath();
    ctx.lineTo(x(points.length - 1), h - pad.b);
    ctx.lineTo(x(0), h - pad.b);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Đường giá chính
    tracePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Vẽ hiệu ứng khi người dùng rê chuột chọn một điểm trên biểu đồ
    const tooltipEl = $('chartTooltip');
    if (activeIdx != null && points[activeIdx]) {
      const pt = points[activeIdx];
      const px = x(activeIdx);
      const py = y(Number(pt[1]));

      // Đường gióng dọc đứt nét màu hồng cam giống mẫu
      ctx.strokeStyle = '#ff718b';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(px, pad.t);
      ctx.lineTo(px, h - pad.b);
      ctx.stroke();
      ctx.setLineDash([]); // Reset dash

      // Chấm tròn tại điểm giao
      ctx.fillStyle = '#ff718b';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();

      // Hiển thị nội dung Tooltip
      if (tooltipEl) {
        $('tooltipTime').textContent = fmtDate(pt[0], currentDays === '365' || currentDays === 'max');
        $('tooltipPrice').textContent = Number(pt[1]).toFixed(5);
        tooltipEl.style.display = 'block';

        // Căn vị trí tooltip không bị tràn ra ngoài khung
        const boxWidth = tooltipEl.offsetWidth || 160;
        let leftPos = px - boxWidth / 2;
        if (leftPos < 10) leftPos = 10;
        if (leftPos + boxWidth > w - 10) leftPos = w - boxWidth - 10;
        tooltipEl.style.left = leftPos + 'px';
        tooltipEl.style.top = '35px';
      }
    } else {
      if (tooltipEl) tooltipEl.style.display = 'none';
    }
  }

  function getChange(m, days) {
    if (!m) return null;
    if (days === '1') return m.change24h;
    return null;
  }

  function changeFromPoints(points) {
    if (points.length < 2 || !(points[0][1] > 0)) return null;
    return (points[points.length - 1][1] / points[0][1] - 1) * 100;
  }

  function renderChange(change, days) {
    const el = $('priceChange');
    const statChangeEl = $('statChange');
    const label = LABELS[days] || '';

    if (change == null || !Number.isFinite(Number(change))) {
      if (el) el.textContent = 'Chưa có dữ liệu biến động ' + label;
      if (statChangeEl) statChangeEl.textContent = '—';
      return;
    }

    const value = Number(change);
    const color = value >= 0 ? '#5ad394' : '#ff718b';
    const sign = value > 0 ? '+' : '';
    const textFormatted = sign + value.toFixed(2) + '%';

    if (el) {
      el.innerHTML = `<span style="color:${color}">${textFormatted}</span> ${esc(label)}`;
    }
    if (statChangeEl) {
      statChangeEl.style.color = color;
      statChangeEl.textContent = textFormatted;
    }
  }

  function showError(error) {
    console.error('[PiFind] price:', error);
    if ($('price')) $('price').textContent = 'Không khả dụng';
    if ($('priceChange')) $('priceChange').textContent = 'Không tải được giá hoặc biểu đồ.';
    chartPoints = [];
    drawChart([]);
    sourceBase = 'Lỗi tải dữ liệu: ' + (error && error.message || error);
    renderSource();
  }

  const refreshInterval = days => (days === '1' ? 60000 : 300000);

  function scheduleRefresh(delay) {
    clearTimeout(refreshTimer);
    if (document.hidden) return;
    const wait = delay == null ? refreshInterval(currentDays) : delay;
    refreshTimer = setTimeout(() => load(currentDays, true, displayOk), wait);
  }

  async function load(days = currentDays, force = false, silent = false) {
    currentDays = days;
    const seq = ++loadSeq;
    clearTimeout(refreshTimer);
    hoverIndex = null;

    if (!silent) {
      setActiveButton(days);
      if ($('price')) $('price').textContent = '…';
      if ($('priceChange')) $('priceChange').textContent = 'Đang tải dữ liệu…';
      sourceBase = days === 'max' ? 'Đang tải toàn bộ lịch sử từ OKX...' : 'Đang lấy dữ liệu từ OKX (' + INST_ID + ')…';
      renderSource();
    }

    const needPrice = force || !market || Date.now() - marketAt > PRICE_TTL_MS;

    const [priceR, chartR] = await Promise.allSettled([
      needPrice ? fetchMarket() : Promise.resolve({ data: market }),
      fetchChart(days)
    ]);

    if (seq !== loadSeq) return;
    scheduleRefresh();

    if (priceR.status === 'fulfilled' && priceR.value && priceR.value.data) {
      if (needPrice) {
        market = priceR.value.data;
        marketAt = Date.now();
      }
    }

    if (chartR.status === 'rejected') {
      if (!silent) showError(chartR.reason);
      return;
    }

    const chart = chartR.value;
    const history = chart && chart.data;
    if (!history) return;

    chartPoints = (history.prices || [])
      .filter(p => Array.isArray(p) && p.length >= 2 && Number.isFinite(Number(p[0])) && Number.isFinite(Number(p[1])))
      .map(p => [Number(p[0]), Number(p[1])]);

    const lastPoint = chartPoints[chartPoints.length - 1];
    const price = market ? market.price : (lastPoint ? lastPoint[1] : null);
    if ($('price')) $('price').textContent = fmtPrice(price);

    const actual = chart.actualDays || days;
    const change = (actual === days ? getChange(market, days) : null) ?? changeFromPoints(chartPoints);

    renderChange(change, actual);
    renderMarketStats(market);
    drawChart(chartPoints, null);

    const dateOnly = actual === '365' || actual === 'max';
    if ($('chartStart')) $('chartStart').textContent = chartPoints.length ? fmtDate(chartPoints[0][0], dateOnly) : '—';
    if ($('chartEnd')) $('chartEnd').textContent = lastPoint ? fmtDate(lastPoint[0], dateOnly) : '—';

    sourceBase = 'Nguồn: OKX (' + INST_ID + ') · Cập nhật ' + new Date().toLocaleTimeString();
    displayOk = true;
    lastOkAt = Date.now();
    renderSource();
  }

  function init() {
    const ranges = $('ranges');
    if (ranges) {
      ranges.addEventListener('click', event => {
        const button = event.target.closest('button[data-days]');
        if (!button) return;
        load(button.dataset.days);
      });
    }

    // Sự kiện tương tác rê chuột trên biểu đồ để hiển thị Tooltip
    const container = $('chartContainer');
    const canvas = $('priceChart');
    if (container && canvas) {
      const handleMouseMove = e => {
        if (!chartPoints.length) return;
        const rect = canvas.getBoundingClientRect();
        const xPos = e.clientX - rect.left;
        const w = rect.width;
        const padL = 8;
        const padR = 8;
        const usableWidth = w - padL - padR;

        let ratio = (xPos - padL) / usableWidth;
        if (ratio < 0) ratio = 0;
        if (ratio > 1) ratio = 1;

        const index = Math.round(ratio * (chartPoints.length - 1));
        if (index !== hoverIndex) {
          hoverIndex = index;
          drawChart(chartPoints, hoverIndex);
        }
      };

      container.addEventListener('mousemove', handleMouseMove);
      container.addEventListener('mouseleave', () => {
        if (hoverIndex !== null) {
          hoverIndex = null;
          drawChart(chartPoints, null);
        }
      });
    }

    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => drawChart(chartPoints, hoverIndex), 120);
    });

    load('365'); // Mặc định mở tab 1Y như mẫu
  }

  window.PiFindPrice = {
    load,
    reload: () => load(currentDays, true),
    setSourceSuffix: text => { sourceSuffix = text || ''; renderSource(); }
  };

  init();
})();
