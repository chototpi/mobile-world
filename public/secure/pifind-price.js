/* PiFind — hiển thị giá Pi và biểu đồ, gọi thẳng OKX API (hỗ trợ tải toàn bộ lịch sử cho mục ALL).
 * Nạp TRƯỚC script chính của trang. Cần các phần tử:
 * #price, #priceChange, #priceSource, #priceChart, #chartStart, #chartEnd, #ranges.
 * API công khai: window.PiFindPrice = { load(days, force), reload(), setSourceSuffix(text) }
 */
(() => {
  'use strict';

  const OKX_API = 'https://www.okx.com/api/v5';
  const INST_ID = 'PI-USDT';
  const PRICE_TTL_MS = 60000;

  const $ = id => document.getElementById(id);

  let chartPoints = [];
  let currentDays = '1';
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

  const LABELS = {
    '1': 'trong 24 giờ',
    '7': 'trong 7 ngày',
    '30': 'trong 30 ngày',
    '365': 'trong 1 năm',
    'max': 'toàn bộ lịch sử'
  };

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

  function cacheGet(key, ttl, allowStale) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || 'null');
      if (raw && (allowStale || Date.now() - raw.t < ttl)) return raw.v;
    } catch (e) { /* bỏ qua */ }
    return null;
  }

  function cacheSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify({ t: Date.now(), v: value }));
    } catch (e) { /* bỏ qua */ }
  }

  const inflight = new Map();

  function okxJson(url, key, ttl) {
    const fresh = cacheGet(key, ttl);
    if (fresh) return Promise.resolve(fresh);

    if (inflight.has(key)) return inflight.get(key);

    const request = (async () => {
      try {
        const response = await fetch(url, {
          headers: { accept: 'application/json' }
        });

        if (!response.ok) {
          throw new Error(
            response.status === 429
              ? 'OKX đang giới hạn tần suất, vui lòng thử lại sau ít phút.'
              : 'HTTP ' + response.status
          );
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
      case '1':
        return { bar: '15m', limit: '96' };
      case '7':
        return { bar: '1H', limit: '168' };
      case '30':
        return { bar: '4H', limit: '180' };
      case '365':
        return { bar: '1D', limit: '365' };
      case 'max':
      default:
        return { bar: '1D', limit: '300' }; // Dùng phân trang lịch sử
    }
  }

  // Hàm đệ quy/vòng lặp để tải toàn bộ lịch sử (dành riêng cho mục 'max')
  async function fetchAllHistoryCandles(bar) {
    let allData = [];
    let beforeParam = '';
    let safetyCounter = 0; // Giới hạn tối đa số trang để tránh lặp vô tận (tối đa ~10 năm dữ liệu ngày)

    while (safetyCounter < 15) {
      safetyCounter++;
      let url = `${OKX_API}/market/history-candles?instId=${encodeURIComponent(INST_ID)}&bar=${bar}&limit=300`;
      if (beforeParam) {
        url += `&after=${beforeParam}`;
      }

      // Không dùng cache chung cho phân trang lịch sử sâu để đảm bảo tính thời gian thực
      const response = await fetch(url, { headers: { accept: 'application/json' } });
      if (!response.ok) break;
      const json = await response.json();

      if (json.code !== '0' || !Array.isArray(json.data) || json.data.length === 0) {
        break;
      }

      const chunk = json.data;
      allData = allData.concat(chunk);

      // OKX trả về từ mới -> cũ, phần tử cuối cùng của mảng chunk là cũ nhất trong trang này
      const oldestItem = chunk[chunk.length - 1];
      const nextBefore = oldestItem ? oldestItem[0] : null;

      // Nếu không còn mốc thời gian cũ hơn hoặc số lượng trả về ít hơn limit thì đã lấy hết
      if (!nextBefore || nextBefore === beforeParam || chunk.length < 10) {
        break;
      }
      beforeParam = nextBefore;

      // Tránh dồn request quá dày đặc
      if (chunk.length < 300) break;
    }

    return allData;
  }

  async function fetchChart(days) {
    const { bar, limit } = getCandleParams(days);
    
    let rawCandles = [];

    if (days === 'max') {
      // Đối với mục ALL: Lấy toàn bộ lịch sử bằng cách gọi vét dữ liệu
      const cacheKey = 'pifind:okx:history:max';
      const cached = cacheGet(cacheKey, 600000); // Cache 10 phút cho toàn bộ lịch sử
      if (cached) {
        rawCandles = cached;
      } else {
        rawCandles = await fetchAllHistoryCandles(bar);
        if (rawCandles.length > 0) {
          cacheSet(cacheKey, rawCandles);
        }
      }
    }

    // Nếu mục khác hoặc mục max không lấy được qua history, fallback về endpoint chuẩn
    if (!rawCandles.length) {
      const url = `${OKX_API}/market/candles?instId=${encodeURIComponent(INST_ID)}&bar=${bar}&limit=${limit}`;
      const json = await okxJson(
        url,
        'pifind:okx:chart:' + days,
        days === '1' ? 60000 : 300000
      );

      if (!json || !Array.isArray(json.data) || !json.data.length) {
        throw new Error('OKX không có dữ liệu biểu đồ cho ' + INST_ID);
      }
      rawCandles = json.data;
    }

    if (!rawCandles.length) {
      throw new Error('OKX không có dữ liệu biểu đồ cho ' + INST_ID);
    }

    // OKX trả về từ mới nhất -> cũ nhất, đảo ngược lại thành cũ -> mới để vẽ
    const sorted = [...rawCandles].reverse();
    const prices = sorted.map(c => [Number(c[0]), Number(c[4])]);

    const isFallback = days === 'max' || days === '365';

    return {
      data: { prices },
      actualDays: days,
      fallback: isFallback,
      message: days === 'max'
        ? 'Hiển thị toàn bộ lịch sử giao dịch sẵn có trên sàn OKX.'
        : (days === '365' ? 'Hiển thị biểu đồ trong 1 năm qua.' : '')
    };
  }

  async function fetchMarket() {
    const url = `${OKX_API}/market/ticker?instId=${encodeURIComponent(INST_ID)}`;
    const json = await okxJson(
      url,
      'pifind:okx:market',
      PRICE_TTL_MS
    );

    const coin = Array.isArray(json.data) ? json.data[0] : null;

    if (!coin) throw new Error('OKX không trả về dữ liệu ticker cho ' + INST_ID);

    const last = Number(coin.last);
    const open24h = Number(coin.open24h);
    const change24h = (open24h && Number.isFinite(open24h) && open24h > 0)
      ? ((last - open24h) / open24h) * 100
      : null;

    return {
      data: {
        price: last,
        change24h: change24h,
        change7d: null,
        change30d: null
      }
    };
  }

  function fmtPrice(n) {
    if (n == null || !Number.isFinite(Number(n))) return '—';
    n = Number(n);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: n < 1 ? 5 : 2,
      maximumFractionDigits: n < 1 ? 6 : 2
    }).format(n);
  }

  function fmtDate(timestamp, dateOnly) {
    if (!timestamp) return '—';
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return '—';
    return dateOnly ? date.toLocaleDateString() : date.toLocaleString();
  }

  function renderSource() {
    const el = $('priceSource');
    if (!el) return;
    el.textContent = [sourceBase, sourceNote, sourceWarn, sourceSuffix]
      .filter(Boolean)
      .join(' · ');
  }

  function setActiveButton(days) {
    document.querySelectorAll('#ranges button').forEach(button => {
      button.classList.toggle('active', button.dataset.days === days);
    });
  }

  function drawChart(points) {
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

    const x = i => pad.l + i * (w - pad.l - pad.r) / (points.length - 1);
    const y = v => pad.t + (hi - v) * (h - pad.t - pad.b) / (hi - lo);

    const up = Number(points[points.length - 1][1]) >= Number(points[0][1]);
    const color = up ? '#5ad394' : '#ff718b';
    const rgb = up ? '90,211,148' : '255,113,139';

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

    const gradient = ctx.createLinearGradient(0, pad.t, 0, h);
    gradient.addColorStop(0, 'rgba(' + rgb + ',.22)');
    gradient.addColorStop(1, 'rgba(' + rgb + ',.015)');

    tracePath();
    ctx.lineTo(x(points.length - 1), h - pad.b);
    ctx.lineTo(x(0), h - pad.b);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    tracePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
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
    if (!el) return;

    const label = LABELS[days] || '';

    if (change == null || !Number.isFinite(Number(change))) {
      el.textContent = 'Chưa có dữ liệu biến động ' + label;
      return;
    }

    const value = Number(change);
    const color = value >= 0 ? 'var(--green)' : 'var(--red)';
    const sign = value > 0 ? '+' : '';

    el.innerHTML =
      '<span style="color:' + color + '">' +
      sign + value.toFixed(2) + '%' +
      '</span> ' + esc(label);
  }

  function showError(error) {
    console.error('[PiFind] price:', error);

    if ($('price')) $('price').textContent = 'Không khả dụng';

    if ($('priceChange')) {
      $('priceChange').textContent =
        'Không tải được giá hoặc biểu đồ từ OKX. Vui lòng thử lại.';
    }

    chartPoints = [];
    drawChart([]);

    if ($('chartStart')) $('chartStart').textContent = '—';
    if ($('chartEnd')) $('chartEnd').textContent = '—';

    sourceBase = 'Lỗi tải dữ liệu: ' + (error && error.message || error);
    sourceNote = '';
    renderSource();
  }

  const refreshInterval = days => (days === '1' ? 60000 : 300000);

  function scheduleRefresh(delay) {
    clearTimeout(refreshTimer);
    if (document.hidden) return;
    const wait = delay == null ? refreshInterval(currentDays) : delay;
    refreshTimer = setTimeout(() => load(currentDays, true, displayOk), wait);
  }

  function handleFailure(error, silent) {
    if (silent && displayOk) {
      console.warn('[PiFind] tự động làm mới lỗi:', error);
      sourceWarn =
        'Làm mới tự động lỗi lúc ' + new Date().toLocaleTimeString() +
        ', đang hiển thị dữ liệu trước đó';
      renderSource();
      return;
    }
    displayOk = false;
    showError(error);
  }

  async function load(days = currentDays, force = false, silent = false) {
    currentDays = days;
    const seq = ++loadSeq;
    clearTimeout(refreshTimer);

    if (!silent) {
      setActiveButton(days);
      sourceWarn = '';

      if ($('price')) $('price').textContent = '…';
      if ($('priceChange')) $('priceChange').textContent = 'Đang tải dữ liệu…';

      sourceBase = days === 'max' ? 'Đang tải toàn bộ lịch sử từ OKX...' : 'Đang lấy dữ liệu từ OKX (' + INST_ID + ')…';
      sourceNote = '';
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
      handleFailure(chartR.reason, silent);
      return;
    }

    const chart = chartR.value;
    const history = chart && chart.data;

    if (!history) {
      handleFailure(new Error('Thiếu dữ liệu biểu đồ.'), silent);
      return;
    }

    chartPoints = (history.prices || [])
      .filter(p =>
        Array.isArray(p) &&
        p.length >= 2 &&
        Number.isFinite(Number(p[0])) &&
        Number.isFinite(Number(p[1]))
      )
      .map(p => [Number(p[0]), Number(p[1])]);

    const lastPoint = chartPoints[chartPoints.length - 1];
    const price = market ? market.price : (lastPoint ? lastPoint[1] : null);
    if ($('price')) $('price').textContent = fmtPrice(price);

    const actual = chart.actualDays || days;

    const change =
      (actual === days ? getChange(market, days) : null) ??
      changeFromPoints(chartPoints);

    renderChange(change, actual);

    drawChart(chartPoints);

    const dateOnly = actual === '365' || actual === 'max';

    if ($('chartStart')) {
      $('chartStart').textContent = chartPoints.length
        ? fmtDate(chartPoints[0][0], dateOnly)
        : '—';
    }

    if ($('chartEnd')) {
      $('chartEnd').textContent = lastPoint
        ? fmtDate(lastPoint[0], dateOnly)
        : '—';
    }

    sourceBase =
      'Nguồn: OKX (' + INST_ID + ') · Cập nhật ' +
      new Date().toLocaleTimeString();
    sourceNote = chart.fallback ? (chart.message || '') : '';
    sourceWarn = '';
    displayOk = true;
    lastOkAt = Date.now();
    renderSource();
  }

  function setSourceSuffix(text) {
    sourceSuffix = text || '';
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

    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => drawChart(chartPoints), 120);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearTimeout(refreshTimestampClear => clearTimeout(refreshTimer));
        return;
      }

      const every = refreshInterval(currentDays);
      const age = Date.now() - lastOkAt;

      if (!lastOkAt || age >= every) load(currentDays, true, displayOk);
      else scheduleRefresh(every - age);
    });

    load('1');
  }

  window.PiFindPrice = {
    load,
    reload: () => load(currentDays, true),
    setSourceSuffix
  };

  init();
})();
