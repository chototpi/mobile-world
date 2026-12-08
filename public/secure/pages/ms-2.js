        
        const data = datas[getQueryVariable('locale')] || datas['en-US'];
        for (let key of Object.keys(data)) {
            // console.log(key + ': ', document.getElementById(key));
            document.getElementById(key).textContent = data[key];
        }
    
        const UA = getUa();
        if (UA.mobile === false || (!UA.ios && !UA.android) || ((UA.ios && !UA.safari) || (UA.android && !UA.chrome))) {
            document.getElementById('W_container').style.display = 'block';
        } else {
            if (UA.android) {
                document.getElementById('J_step_1_img_android').style.display = 'block';
                document.getElementById('J_step_2_img_android').style.display = 'block';
            } else {
                
                document.getElementById('J_step_1_img_ios').style.display = 'block';
                document.getElementById('J_step_2_img_ios').style.display = 'block';
            }
            function isStandalone() {
                return window.navigator.standalone || (window.matchMedia('(display-mode: fullscreen)').matches)||(window.matchMedia('(display-mode: standalone)').matches);
            }
            if (isStandalone()) {
                document.getElementById('B_container').style.display = 'block';
                window.location.href = 'pi://minesweeperaaab7130.pinet.com';
            } else {
                document.getElementById('J_container').style.display = 'block';
            }
        }
