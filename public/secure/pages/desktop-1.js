        function getUa(){
          let ua = navigator.userAgent;
          let uas = ua.toLowerCase();
          let  mobile = /mobile|tablet|ip(ad|hone|od)|android/i.test(ua) || (uas.indexOf('safari') > -1 && /Mac OS/i.test(ua) && /Macintosh/i.test(ua));
          let android = mobile && (uas.indexOf('android') > -1 || uas.indexOf('linux') > -1) || uas.indexOf('adr') > -1;
          let ios = mobile && !android && /Mac OS/i.test(ua);
          let iphone = ios && uas.indexOf('iphone') > -1;
          let ipad = ios && !iphone;
          let wx = /MicroMessenger/i.test(ua);
          let chrome = (/CriOS/i.test(ua) || /Chrome/i.test(ua));
          let tiktok = mobile && /aweme/i.test(ua);
          let weibo = mobile && /Weibo/i.test(ua);
          let safari = ios && !chrome && !wx && !weibo && !tiktok && /Safari|Macintosh/i.test(ua);
          let res = {
            ua,
            mobile,
            android,
            ios,
            wx,
            chrome,
            iphone,
            ipad,
            safari,
            tiktok,
            weibo
          };
          //   return isUA && res.hasOwnProperty(isUA) ? res[isUA] : false;
          return res;
        }
        function getQueryVariable(variable) {
            var query = window.location.search.substring(1);
            var vars = query.split("&");
            for (var i=0;i<vars.length;i++) {
                var pair = vars[i].split("=");
                if(pair[0] == variable){return pair[1];}
            }
            return(false);
        }
        const datas = {
            'zh-CN': {
                'B_title': '你即将进入',
                'B_enter_now': '立即进入',
                'J_add_app_to_desk': '添加Pi应用到桌面',
                'J_step_1': '第一步',
                'J_click_bottom_tool': '点击此按钮',
                'J_step_2': '第二步',
                'J_click_add': '在弹出框中点击“添加到主屏幕”',
                'W_container': '安卓手机请使用Chrome浏览器访问，苹果手机请使用Safari浏览器访问。',
            },
            'en-US': {
                'B_title': 'You are about to enter',
                'B_enter_now': 'Enter Now',
                'J_add_app_to_desk': 'Add pi app to desktop',
                'J_step_1': 'First Step',
                'J_click_bottom_tool': 'Click this button',
                'J_step_2': 'Second Step',
                'J_click_add': 'Click "Add to Home Screen" in the popup',
                'W_container': 'For Android phones, please use the Chrome browser to access, and for Apple phones, please use the Safari browser to access.',
            },
            'id': {
                'B_title': 'Anda akan masuk',
                'B_enter_now': 'Masuk Sekarang',
                'J_add_app_to_desk': 'Tambahkan aplikasi pi ke desktop',
                'J_step_1': 'Langkah pertama',
                'J_click_bottom_tool': 'Klik tombol ini',
                'J_step_2': 'Tahap kedua',
                'J_click_add': 'Klik "Tambahkan ke Layar Beranda" di sembulan',
                'W_container': 'Untuk ponsel Android, silakan gunakan browser Chrome untuk mengakses, dan untuk ponsel Apple, gunakan browser Safari untuk mengakses.',
            },
            'ko-KR': {
                'B_title': '당신은 입력하려고합니다',
                'B_enter_now': '지금 입력',
                'J_add_app_to_desk': '데스크톱에 Pi 앱 추가',
                'J_step_1': '첫 번째 단계',
                'J_click_bottom_tool': '이 버튼을 클릭',
                'J_step_2': '두번째 단계',
                'J_click_add': '팝업에서 "홈 화면에 추가"를 클릭합니다',
                'W_container': '안드로이드 폰의 경우 크롬 브라우저를 이용하여 접속하시고, 애플 폰의 경우 사파리 브라우저를 이용하여 접속하시기 바랍니다.',
            },
        }
