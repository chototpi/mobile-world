/* =========================================
   PIFIND - UNLOCK SCHEDULE + BAR CHART
========================================= */

(function () {

    const API_URL = '/payment-backend/api/pifind/unlocks';

    let unlockData = null;

    const formatPi = value => {
        const n = Number(value);

        if (!Number.isFinite(n)) return '—';

        if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B PI';
        if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M PI';
        if (n >= 1e3) return (n / 1e3).toFixed(2) + 'K PI';

        return n.toFixed(2) + ' PI';
    };

    function getVietnamDate() {
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Ho_Chi_Minh',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).formatToParts(new Date());

        const result = {};

        parts.forEach(p => result[p.type] = p.value);

        return {
            year: Number(result.year),
            month: Number(result.month),
            day: Number(result.day)
        };
    }

    // =================================
    // VẼ BIỂU ĐỒ CỘT
    // =================================

    function renderUnlockChart(items, type) {

        const chartBox = document.getElementById('unlockChartBox');
        const chart = document.getElementById('unlockChart');
        const chartTitle = document.getElementById('unlockChartTitle');
        const tooltip = document.getElementById('unlockChartTooltip');

        if (!chartBox || !chart || !chartTitle || !tooltip) return;

        // Không hiển thị biểu đồ ở tab hàng năm
        if (type === 'yearly') {
            chartBox.hidden = true;
            return;
        }

        chartBox.hidden = false;

        chartTitle.textContent =
            type === 'daily'
                ? ''
                : '';

        chart.innerHTML = '';

        const maxValue = Math.max(
            ...items.map(item => item.value),
            0
        );

        const hasData = maxValue > 0;

        items.forEach((item, index) => {

            const height = hasData
                ? Math.max((item.value / maxValue) * 100, 2)
                : 2;

            const column = document.createElement('div');
            column.className = 'unlock-chart-column';

            const bar = document.createElement('div');
            bar.className = 'unlock-chart-bar';
            bar.style.height = height + '%';

            column.appendChild(bar);

            column.addEventListener('click', () => {

                chart.querySelectorAll('.unlock-chart-column')
                    .forEach(el => el.classList.remove('selected'));

                column.classList.add('selected');

                tooltip.innerHTML = `
                    <strong>${item.label}</strong><br>
                    ${formatPi(item.value)}
                `;
            });

            chart.appendChild(column);

        });

        // Nhãn trục ngang
        let labels = [];

        if (type === 'daily') {
            labels = [
                items[0]?.shortLabel || '',
                items[Math.floor(items.length / 2)]?.shortLabel || '',
                items[items.length - 1]?.shortLabel || ''
            ];
        } else {
            labels = ['T1', 'T6', 'T12'];
        }

        let labelBox = document.getElementById('unlockChartLabels');

        if (!labelBox) {
            labelBox = document.createElement('div');
            labelBox.id = 'unlockChartLabels';
            labelBox.className = 'unlock-chart-labels';
            chart.after(labelBox);
        }

        labelBox.innerHTML = labels.map(label =>
            `<span>${label}</span>`
        ).join('');

        // Mặc định chọn cột đầu tiên
        const firstColumn = chart.querySelector('.unlock-chart-column');

        if (firstColumn) {
            firstColumn.click();
        } else {
            tooltip.textContent = 'Chưa có dữ liệu mở khóa';
        }
    }

    // =================================
    // XỬ LÝ DỮ LIỆU UNLOCK
    // =================================

    function renderUnlock(data) {

        const now = getVietnamDate();

        const dailyMap = new Map();
        const monthlyMap = new Map();
        const yearlyMap = new Map();

        data.days.forEach(item => {

            const pi = Number(item.pi);

            if (!Number.isFinite(pi) || pi < 0) return;

            const [year, month] = item.day.split('-').map(Number);

            dailyMap.set(
                item.day,
                (dailyMap.get(item.day) || 0) + pi
            );

            const monthKey =
                year + '-' + String(month).padStart(2, '0');

            monthlyMap.set(
                monthKey,
                (monthlyMap.get(monthKey) || 0) + pi
            );

            yearlyMap.set(
                year,
                (yearlyMap.get(year) || 0) + pi
            );
        });

        // =================================
        // 1. HÀNG NGÀY - THÁNG HIỆN TẠI
        // =================================

        const lastDay = new Date(
            now.year,
            now.month,
            0
        ).getDate();

        const dailyItems = Array.from(
            { length: lastDay },
            (_, i) => {

                const day = i + 1;

                const date =
                    now.year + '-' +
                    String(now.month).padStart(2, '0') + '-' +
                    String(day).padStart(2, '0');

                return {
                    label: String(day).padStart(2, '0') + '/' +
                        String(now.month).padStart(2, '0') + '/' +
                        now.year,

                    shortLabel: String(day).padStart(2, '0'),

                    value: dailyMap.get(date) || 0
                };
            }
        );

        const todayDate =
		    now.year + '-' +
		    String(now.month).padStart(2, '0') + '-' +
		    String(now.day).padStart(2, '0');
		
		const dailyTotal = dailyMap.get(todayDate) || 0;

        document.getElementById('daily').textContent =
            formatPi(dailyTotal);

        // =================================
        // 2. HÀNG THÁNG - NĂM HIỆN TẠI
        // =================================

        const monthlyItems = Array.from(
            { length: 12 },
            (_, i) => {

                const month = i + 1;

                const key =
                    now.year + '-' +
                    String(month).padStart(2, '0');

                return {
                    label: 'Tháng ' +
                        String(month).padStart(2, '0') +
                        '/' + now.year,

                    shortLabel: 'T' + month,

                    value: monthlyMap.get(key) || 0
                };
            }
        );

        const currentMonthKey =
		    now.year + '-' +
		    String(now.month).padStart(2, '0');
		
		const monthlyTotal = monthlyMap.get(currentMonthKey) || 0;

        document.getElementById('monthly').textContent =
            formatPi(monthlyTotal);

        // =================================
        // 3. HÀNG NĂM - 3 NĂM TIẾP THEO
        // =================================

        const nextYears = [1, 2, 3].map(
            offset => now.year + offset
        );

        const displayYears = [
		    now.year,
		    now.year + 1,
		    now.year + 2,
		    now.year + 3
		];
		
		const yearlyTotal = yearlyMap.get(now.year) || 0;

        document.getElementById('yearly').textContent =
            formatPi(yearlyTotal);

        // =================================
        // CHI TIẾT HÀNG NGÀY
        // =================================

        document.getElementById('dailyDetails').innerHTML =
            dailyItems.map(item => `
                <div class="unlock-row">
                    <span>${item.label}</span>
                    <span>${formatPi(item.value)}</span>
                </div>
            `).join('');

        // =================================
        // CHI TIẾT HÀNG THÁNG
        // =================================

        document.getElementById('monthlyDetails').innerHTML =
            monthlyItems.map(item => `
                <div class="unlock-row">
                    <span>${item.label}</span>
                    <span>${formatPi(item.value)}</span>
                </div>
            `).join('');

        // =================================
        // CHI TIẾT HÀNG NĂM
        // =================================

        document.getElementById('yearlyDetails').innerHTML =
		    displayYears.map(year => {
		
		        const pi = yearlyMap.get(year) || 0;
		
		        return `
		            <div class="unlock-row">
		                <span>Năm ${year}</span>
		                <span>${formatPi(pi)}</span>
		            </div>
		        `;
		    }).join('');

        // Lưu dữ liệu để chuyển tab
        unlockData = {
            dailyItems,
            monthlyItems
        };

        showTab('daily');
    }

    // =================================
    // CHUYỂN TAB
    // =================================

    function showTab(tab) {

        const tabs = ['daily', 'monthly', 'yearly'];

        tabs.forEach(name => {

            const card = document.querySelector(
                `.unlock-tab[data-tab="${name}"]`
            );

            const detail = document.getElementById(
                name + 'Details'
            );

            if (card) {
                card.classList.toggle('active', name === tab);
            }

            if (detail) {
                detail.hidden = name !== tab;
            }
        });

        const titles = {
            daily: 'Pi mở khóa hàng ngày',
            monthly: 'Pi mở khóa hàng tháng',
            yearly: 'Pi mở khóa hàng năm'
        };

        const totals = {
            daily: document.getElementById('daily')?.textContent,
            monthly: document.getElementById('monthly')?.textContent,
            yearly: document.getElementById('yearly')?.textContent
        };

        document.getElementById('unlockTitle').textContent =
            titles[tab];

        document.getElementById('unlockTotal').textContent =
            totals[tab] || '—';

        if (unlockData) {

            if (tab === 'daily') {
                renderUnlockChart(unlockData.dailyItems, 'daily');
            }

            else if (tab === 'monthly') {
                renderUnlockChart(unlockData.monthlyItems, 'monthly');
            }

            else {
                renderUnlockChart([], 'yearly');
            }
        }
    }

    // =================================
    // BẮT SỰ KIỆN CLICK 3 THẺ
    // =================================

    function initUnlockTabs() {

        document.querySelectorAll('.unlock-tab').forEach(card => {

            card.addEventListener('click', () => {
                showTab(card.dataset.tab);
            });

        });
    }

    // =================================
    // TẢI API
    // =================================

    async function loadUnlockData() {

        try {

            const response = await fetch(API_URL, {
                cache: 'no-store'
            });

            if (!response.ok) {
                throw new Error('HTTP ' + response.status);
            }

            const result = await response.json();

            if (!result.success || !result.data ||
                !Array.isArray(result.data.days)) {

                throw new Error('Dữ liệu Unlock không hợp lệ');
            }

            renderUnlock(result.data);

            console.log(
                '[PiFind] Unlock loaded:',
                result.data.days.length
            );

        } catch (error) {

            console.error('[PiFind Unlock]', error);

            ['daily', 'monthly', 'yearly'].forEach(id => {

                const el = document.getElementById(id);

                if (el) el.textContent = '—';

            });
        }
    }

    // =================================
    // KHỞI TẠO
    // =================================

    function init() {

        initUnlockTabs();

        loadUnlockData();

        setInterval(loadUnlockData, 5 * 60 * 1000);
    }

    if (document.readyState === 'loading') {

        document.addEventListener('DOMContentLoaded', init);

    } else {

        init();

    }

})();
