(function () {

    const SUPPLY_API = '/payment-backend/api/pifind/supply';
    const UNLOCK_API = '/payment-backend/api/pifind/unlocks';

    function formatPi(value) {
        const number = Number(value);

        if (!Number.isFinite(number)) return '—';

        if (number >= 1_000_000_000) {
            return (number / 1_000_000_000).toFixed(2) + 'B PI';
        }

        if (number >= 1_000_000) {
            return (number / 1_000_000).toFixed(2) + 'M PI';
        }

        return number.toFixed(2) + ' PI';
    }

    // Lấy ngày hiện tại theo múi giờ Việt Nam
    function getTodayVietnam() {
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Ho_Chi_Minh',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).formatToParts(new Date());

        const date = {};

        parts.forEach(p => {
            date[p.type] = p.value;
        });

        return date.year + '-' + date.month + '-' + date.day;
    }

    // =================================
    // LOAD PI SUPPLY
    // =================================

    async function loadPiSupply() {

        const migratedEl = document.getElementById('migrated');
        const lockedEl = document.getElementById('locked');

        if (!migratedEl || !lockedEl) {
            console.error('[PiFind] Không tìm thấy phần tử Supply');
            return;
        }

        try {
            const response = await fetch(SUPPLY_API, {
                cache: 'no-store'
            });

            if (!response.ok) {
                throw new Error('HTTP ' + response.status);
            }

            const result = await response.json();

            if (!result.success || !result.data) {
                throw new Error(result.message || 'API không có dữ liệu');
            }

            const data = result.data;

            migratedEl.textContent = formatPi(data.migrated_rewards);
            lockedEl.textContent = formatPi(data.locked_rewards);

            console.log('[PiFind] Supply updated:', data);

        } catch (error) {
            console.error('[PiFind Supply]', error);

            migratedEl.textContent = 'Lỗi tải dữ liệu';
            lockedEl.textContent = 'Lỗi tải dữ liệu';
        }
    }

    // =================================
    // LOAD PI UNLOCK HÔM NAY
    // =================================

		async function loadTodayUnlock() {
		
		    const unlockEl = document.getElementById('unlock');
		
		    if (!unlockEl) {
		        console.error('[PiFind] Không tìm thấy phần tử unlock');
		        return;
		    }
		
		    try {
		
		        console.log('[PiFind Unlock] Đang gọi API:', UNLOCK_API);
		
		        const response = await fetch(UNLOCK_API, {
		            cache: 'no-store'
		        });
		
		        console.log('[PiFind Unlock] HTTP Status:', response.status);
		
		        // Đọc phản hồi dạng text trước để xác định lỗi JSON
		        const responseText = await response.text();
		
		        console.log('[PiFind Unlock] Raw response:', responseText);
		
		        if (!response.ok) {
		            throw new Error(
		                'HTTP ' + response.status + ': ' + responseText
		            );
		        }
		
		        let result;
		
		        try {
		            result = JSON.parse(responseText);
		        } catch (jsonError) {
		            throw new Error(
		                'API trả về không phải JSON hợp lệ: ' + jsonError.message
		            );
		        }
		
		        console.log('[PiFind Unlock] Parsed response:', result);
		
		        if (!result.success) {
		            throw new Error(
		                'API success=false: ' +
		                (result.message || result.error || 'Không rõ nguyên nhân')
		            );
		        }
		
		        if (!result.data) {
		            throw new Error('API không có trường data');
		        }
		
		        if (!Array.isArray(result.data.days)) {
		            throw new Error('Trường data.days không phải mảng');
		        }
		
		        const today = getTodayVietnam();
		
		        const todayUnlock = result.data.days
		            .filter(item => item.day === today)
		            .reduce((sum, item) => {
		
		                const pi = Number(item.pi);
		
		                return sum + (
		                    Number.isFinite(pi) && pi >= 0 ? pi : 0
		                );
		
		            }, 0);
		
		        unlockEl.textContent = formatPi(todayUnlock);
		
		        console.log(
		            '[PiFind Unlock] Thành công:',
		            today,
		            todayUnlock
		        );
		
		    } catch (error) {
		
		        console.error('[PiFind Unlock] NGUYÊN NHÂN:', error);
		        unlockEl.textContent = 'Lỗi dữ liệu';
		
		    }
		}

    // =================================
    // KHỞI TẠO
    // =================================

    function init() {
        loadPiSupply();
        loadTodayUnlock();

        // Cập nhật mỗi 5 phút
        setInterval(loadPiSupply, 5 * 60 * 1000);
        setInterval(loadTodayUnlock, 5 * 60 * 1000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
