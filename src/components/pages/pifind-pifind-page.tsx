'use client';

import LegacyShell from '@/components/legacy-shell';

const STYLES = String.raw`:root{--bg:#09070e;--panel:#14111b;--panel2:#191522;--line:#30283f;--purple:#8738f5;--purple2:#a66cff;--text:#f7f3fc;--muted:#c1b8ce;--green:#5ad394;--red:#ff718b;--yellow:#f6c768}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.45 Inter,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background-image:radial-gradient(ellipse at 50% 0%,#24113d55,transparent 45%)}
a{color:#caaaff;text-decoration:none}
button,input,select{font:inherit}
.wrap{width:min(1160px,calc(100% - 32px));margin:auto}
header{border-bottom:1px solid #282132;background:#09070eea;position:sticky;top:0;z-index:5;backdrop-filter:blur(15px)}
.nav{height:78px;display:flex;align-items:center;justify-content:space-between;gap:20px}
.brand{display:flex;align-items:center;gap:12px;color:var(--text);font-size:29px;font-weight:950;letter-spacing:-1.3px}
.navright{display:flex;align-items:center;gap:10px}
.navbtn{height:48px;min-width:48px;padding:0 15px;border:1px solid #33283f;background:#15111d;color:#f7f3fc;border-radius:13px;cursor:pointer}
.network{border:1px solid #3e2c59;border-radius:99px;padding:9px 12px;color:#d8c5ff;font-size:12px}
.dot{display:inline-block;width:7px;height:7px;background:var(--green);border-radius:50%;margin-right:6px}
.hero{padding:40px 0 24px}
.search{display:flex;gap:10px;border:2px solid var(--purple);border-radius:17px;padding:8px;background:#14111b}
.search input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:white;padding:12px;font-size:clamp(15px,2.4vw,21px)}
.search input::placeholder{color:#c8bfd1}
.primary{background:var(--purple);color:white;border:0;border-radius:12px;padding:0 24px;font-weight:800;cursor:pointer}
.primary:hover{background:#9a54ff}
.tagline{color:var(--muted);margin:11px 2px 0;font-size:12px}
.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:8px 0 20px}
.stat{min-width:0;text-align:center;background:var(--panel);border:1px solid var(--line);border-radius:21px;padding:20px 10px 18px}
.stat .label{color:#d1c7dd;font-size:14px}
.stat .value{font-size:clamp(19px,3vw,29px);font-weight:850;letter-spacing:-.5px;margin-top:8px;overflow-wrap:anywhere}
.stat .note{font-size:11px;color:#93879f;margin-top:5px}
.value.green{color:var(--green)}
.value.purple{color:#bd92ff}
.value.warn{color:var(--yellow)}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:22px;overflow:hidden;margin-bottom:16px}
.panel-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px;border-bottom:1px solid var(--line);flex-wrap:wrap}
.panel-title{font-size:18px;font-weight:800}
.panel-sub{color:var(--muted);font-size:12px;margin-top:3px}
.range{display:flex;gap:6px;flex-wrap:wrap}
.range button{border:0;border-radius:99px;padding:7px 13px;color:#d0c7dc;background:transparent;cursor:pointer}
.range button.active{background:#f5f0f7;color:#17111d;font-weight:800}
.pricearea{padding:24px 20px 14px}
.price{font-size:clamp(36px,7vw,58px);font-weight:850;letter-spacing:-1.7px;color:var(--green);line-height:1.2}
.change{font-size:16px;margin-top:4px}
.chartbox{height:260px;margin-top:20px;position:relative}
.chartbox canvas{width:100%;height:100%;display:block}
.chartfoot{display:flex;justify-content:space-between;color:#bdb3ca;font-size:12px;margin-top:4px}
.source{font-size:11px;color:#92879e;padding:0 20px 17px}
.sectiontitle{display:flex;align-items:end;justify-content:space-between;gap:12px;margin:28px 0 13px}
.sectiontitle h2{font-size:21px;margin:0;letter-spacing:-.4px}
.sectiontitle p{margin:4px 0 0;color:var(--muted);font-size:12px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.metricrows{padding:5px 20px 17px}
.metric{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:15px 0;border-bottom:1px solid #2b2436}
.metric:last-child{border-bottom:0}
.metricname{font-size:13px}
.metricdesc{font-size:11px;color:#968aa3;margin-top:3px}
.metricval{text-align:right;font-weight:800;font-size:17px}
.badge{display:inline-block;border-radius:99px;background:#2a2039;color:#d5b8ff;font-size:10px;padding:4px 8px;margin-top:5px}
.callout{margin:0 20px 18px;border:1px solid #493a24;background:#211a13;border-radius:12px;padding:12px;color:#e9c994;font-size:12px}
.tablewrap{overflow:auto}
table{width:100%;border-collapse:collapse;white-space:nowrap;font-size:12px}
th,td{text-align:left;padding:13px 16px;border-bottom:1px solid #2b2436}
th{font-weight:600;color:#a99db8}
td{color:#e8e0ef}
tbody tr:last-child td{border-bottom:0}
.empty{text-align:center;color:#a99db8;padding:24px}
.filters{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.filters input,.filters select{background:#201a2a;border:1px solid #42354e;border-radius:9px;padding:9px;color:white;max-width:100%}
.smallbtn{background:#241a34;border:1px solid #4b3566;border-radius:9px;padding:9px 12px;color:#e3d2ff;cursor:pointer}
.disclaimer{font-size:12px;color:#a99db8;padding:15px 0 30px}
.foot{border-top:1px solid #282132;color:#94889f;padding:20px 0;font-size:11px}
.footinner{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
#notice{display:none;border-radius:10px;padding:10px 13px;margin-top:10px;font-size:12px;background:#251d12;border:1px solid #5a4626;color:#f4d69b}
#notice.show{display:block}
@media(min-width:850px){.hero{padding-top:34px}.stats{grid-template-columns:repeat(3,minmax(0,1fr))}.chartbox{height:330px}}
@media(max-width:600px){
.wrap{width:calc(100% - 24px)}
.nav{height:68px}
.brand{font-size:24px;gap:10px}
.brand-mark1{width:40px;height:40px;border-width:6px;font-size:22px}
.network{display:none}
.navbtn{height:42px;min-width:42px;padding:0 11px}
.hero{padding-top:25px}
.search{gap:5px;padding:5px}
.search input{padding:10px 7px}
.primary{padding:0 15px}
.stats{gap:8px}
.stat{padding:15px 5px;border-radius:17px}
.stat .label{font-size:12px}
.stat .value{font-size:20px}
.stat .note{font-size:10px}
.panel{border-radius:18px}
.panel-head{padding:15px}
.pricearea{padding:20px 14px 12px}
.chartbox{height:220px}
.two{grid-template-columns:1fr}
.sectiontitle h2{font-size:19px}
.metricrows{padding-left:15px;padding-right:15px}
.crypto-card {
  background-color: #120d18;
  border: 1px solid #281f35;
  border-radius: 12px;
  padding: 20px;
  color: #fff;
  font-family: system-ui, -apple-system, sans-serif;
  max-width: 600px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.4);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.brand-pair {
  display: flex;
  align-items: center;
  gap: 8px;
}

.brand-mark {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.pair-text {
  font-weight: 700;
  font-size: 16px;
  letter-spacing: 0.5px;
}

.range-buttons {
  display: flex;
  gap: 4px;
  background: #1d1627;
  padding: 3px;
  border-radius: 8px;
}

.range-buttons button {
  background: transparent;
  border: none;
  color: #9b8da9;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s;
}

.range-buttons button.active {
  background: #fff;
  color: #120d18;
}

.price-main {
  margin-bottom: 16px;
}

.current-price {
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 4px;
}

.price-change {
  font-size: 13px;
  font-weight: 500;
}

.chart-container {
  position: relative;
  width: 100%;
  height: 220px;
}

.chart-container canvas {
  width: 100%;
  height: 100%;
  display: block;
}

/* Tooltip nổi khi hover chuột */
.chart-tooltip {
  position: absolute;
  background: #1d1627;
  border: 1px solid #30283b;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  color: #f7f3fc;
  pointer-events: none;
  z-index: 10;
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
  transform: translateY(-100%);
  white-space: nowrap;
}

/* Trục giá bên phải canvas */
.price-axis-right {
  position: absolute;
  right: 4px;
  top: 14px;
  bottom: 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  font-size: 10px;
  color: #6b5d7a;
  text-align: right;
  pointer-events: none;
}

.chart-footer-time {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: #9b8da9;
  margin-top: 8px;
  margin-bottom: 16px;
}

/* Bảng thống kê 24h chi tiết bên dưới */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  padding-top: 12px;
  border-top: 1px solid #20182c;
  margin-bottom: 12px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-label {
  font-size: 12px;
  color: #9b8da9;
}

.stat-value {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.price-source {
  font-size: 11px;
  color: #6b5d7a;
  margin-top: 8px;
}
}`;

const SCRIPTS = [
  "/secure/pages/pifind-pifind-1.js",
  "/secure/pages/pifind-pifind-2.js",
  "/secure/pages/pifind-pifind-3.js",
  "/secure/lang.js",
];

export default function PifindPifindPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <header>
        <div className="wrap nav">
          <a href="#" className="brand">
            <img src="/image/pi-logo.svg" alt="Pi Logo" className="brand-mark1" />
            {' '}
            <span style={{ color: "#f5a742" }}>
              PI
              <span style={{ color: "#f7f3fc" }}>FIND</span>
            </span>
          </a>
          <div className="navright">
            <span className="network">
              <span className="dot"></span>
              MAINNET
            </span>
            <button className="navbtn" id="refresh">↻</button>
            <button className="navbtn" id="menuBtn" aria-label="Menu">☰</button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <br />
        <section className="stats" aria-label="Chỉ số Pi Network">
          <article className="stat">
            <div className="label">Max supply</div>
            <div className="value" id="totalsupply">100B Pi</div>
            <div className="note">Nguồn cung tối đa</div>
          </article>
          <article className="stat">
            <div className="label">Migrated</div>
            <div className="value" id="migrated">—</div>
            <div className="note">Tổng Pi lưu thông</div>
          </article>
          <article className="stat">
            <div className="label">Locked Pi</div>
            <div className="value" id="locked">—</div>
            <div className="note">Tổng Pi đang khóa</div>
          </article>
          <article className="stat">
            <div className="label">Unlock Schedule</div>
            <div className="value warn" id="unlock">—</div>
            <div className="note">Lịch mở khóa Pi</div>
          </article>
          <article className="stat">
            <div className="label">Largest today</div>
            <div className="value" id="largest">—</div>
            <div className="note">Giao dịch lớn</div>
          </article>
          <article className="stat">
            <div className="label">Explorer</div>
            <div className="value" id="explorer">—</div>
            <div className="note">Khám phá chuỗi khối</div>
          </article>
        </section>
        <div className="crypto-card">
          <div className="card-header">
            <div className="brand-pair">
              <img src="/image/pi-logo.svg" alt="Pi Logo" className="brand-mark" />
              {' '}
              <span className="pair-text">PI/USDT</span>
            </div>
            <div id="ranges" className="range-buttons">
              <button data-days="1">24H</button>
              {' '}
              <button data-days="7">7D</button>
              {' '}
              <button data-days="30">30D</button>
              {' '}
              <button data-days="365" className="active">1Y</button>
              {' '}
              <button data-days="max">ALL</button>
            </div>
          </div>
          <div className="price-main">
            <div id="price" className="current-price">—</div>
            <div id="priceChange" className="price-change">—</div>
          </div>
          <div className="chart-container" id="chartContainer">
            <div id="chartTooltip" className="chart-tooltip" style={{ display: "none" }}>
              <span id="tooltipTime">—</span>
              {' '}
              •
              {' '}
              <span id="tooltipPrice">—</span>
            </div>
            <div className="price-axis-right">
              <span id="axisMax">—</span>
              {' '}
              <span id="axisMid">—</span>
              {' '}
              <span id="axisMin">—</span>
            </div>
            <canvas id="priceChart"></canvas>
          </div>
          <div className="chart-footer-time">
            <span id="chartStart">—</span>
            {' '}
            <span id="chartEnd">—</span>
          </div>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-label">24h high</span>
              {' '}
              <span id="statHigh" className="stat-value">—</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">24h low</span>
              {' '}
              <span id="statLow" className="stat-value">—</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">24h Vol / Value</span>
              {' '}
              <span id="statVolume" className="stat-value">—</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Change</span>
              {' '}
              <span id="statChange" className="stat-value">—</span>
            </div>
          </div>
          <div id="priceSource" className="price-source"></div>
        </div>
        <div className="disclaimer">
          Lưu ý: PiFind là công cụ cộng đồng độc lập, không phải sản phẩm chính thức của Pi Core Team. Dữ liệu giá lấy từ nhà cung cấp thị trường; dữ liệu blockchain lấy từ Horizon khi API cho phép. Thông tin chỉ phục vụ nghiên cứu, không phải lời khuyên đầu tư.
        </div>
        <br />
        <br />
      </main>
      <br />
      <br />
    </LegacyShell>
  );
}
