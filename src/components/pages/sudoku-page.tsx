'use client';

import LegacyShell from '@/components/legacy-shell';

const STYLES = String.raw`* {
            margin: 0;
            padding: 0;
        }
    
        html,body {
            height: 100%;
            width: 100%;
            /*overflow: hidden;*/
            background: #F3F2F2;
            text-align: center;
            font-family: PingFangSC-Medium;
        }
    
        .backguide {
            height: 100%;
            width: 100%;
        }
    
        .backguide .enter {
            position: absolute;
            height: 0.44rem;
            width: calc(100% - 0.32rem);
            line-height: 0.44rem;
            background: #6d2b8a;
            border: 0;
            font-size: 0.18rem;
            color: white;
            bottom: 0.52rem;
            left: 0.16rem;
            border-radius: 0.02rem;
            text-decoration: none;
        }
    
        .backguide .tips {
            margin-top: 1.29rem;
            font-size: 0.14rem;
            line-height: 0.2rem;
            color: #999999;
        }
    
        .backguide .icon {
            height: 0.71rem;
            width: 0.71rem;
            border-radius: 0.14rem;
        }
    
        .backguide .appname {
            font-size: 0.18rem;
            line-height: 0.25rem;
            color: #333333;
            margin-top: -0.14rem;
        }
    
        .main {
            color: #333;
            text-align: center;
        }
    
        .subject {
            margin-top: .3rem;
            font-size: 0.2rem;
        }
    
        .preview {
            margin-top: 0.36rem;
            position: relative;
        }
    
        .preview .content {
            position: relative;
            margin: 0 0.55rem;
        }
    
        .preview .bg {
            width: 2.5rem;
            margin-left: 0.05rem;
            position: relative;
        }
    
        .preview .icon {
            position: absolute;
            display: block;
            border-radius: 21%;
        }
    
        .preview .title {
            position: absolute;
            text-align: center;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
    
        .preview .icon.large {
            width: 1.25rem;
            height: 1.25rem;
            left: 1.22rem;
            top: .42rem
        }
    
        .preview .title.large {
            width: 1.5rem;
            left: 1.13rem;
            top: 1.70rem;
            font-size: 0.17rem;
        }
    
        .preview .icon.small {
            width: 0.14rem;
            height: 0.14rem;
            left: 0.8rem;
            top: 1.125rem;
        }
    
        .preview .title.small {
            width: 0.16rem;
            left: 0.78rem;
            top: 1.266rem;
            font-size: 0.025rem;
        }
    
        .guide-v13 {
            /*display: none;*/
        }
    
        html.ios-v13, html.ios-v13 body {
            height: auto;
            overflow: auto;
        }
    
        .ios-v13 .preview {
            margin: 0.36rem 0 0.32rem;
        }
    
        .ios-v13 .preview .content {
            font-size: 0;
        }
    
        .ios-v13 .guide {
            display: none;
        }
    
        .ios-v13 .guide-v13 {
            display: block;
        }
    
        .guide-v13 {
            margin: 0 0.25rem 0 0.275rem;
            font-size: 0;
            left: 0;
        }
    
        .guide-v13 .tips {
            font-size: .16rem;
            color: #333333;
            letter-spacing: 0;
            text-align: left;
            line-height: .225rem;
        }
    
        .guide-v13 .tips label {
            color: #1677FF;
        }
    
        .guide-v13 .toolbar {
            width: 100%;
            margin: 0.14rem 0 0.235rem;
        }
    
        .guide-v13 .toolbar .action-sheet {
            margin-bottom: 0;
        }
        #W_container {
            font-size: 14px;
            padding: 20px;
            color: #666;
        }`;

const SCRIPTS = [
  "/secure/pages/sudoku-1.js",
  "/secure/pages/sudoku-2.js",
];

export default function SudokuPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS}>
      <div id="B_container" className="backguide" style={{ display: "none" }}>
        <div id="B_title" className="tips">你即将进入</div>
        <img id="B_icon" className="icon" src="/image/sdk_favicon.png" />
        <div id="B_appname" className="appname">Mobile World</div>
        <a id="B_enter_now" className="enter" href="pi://sudoku4197.pinet.com">立即进入</a>
      </div>
      <div className="main" id="J_container" style={{ display: "none" }}>
        <div id="J_add_app_to_desk" className="subject" data-language="string-0">添加服务到桌面</div>
        <div className="preview">
          <div className="content">
            <img className="bg" src="https://gw.alipayobjects.com/zos/rmsportal/ceOiTFtaubdHkhSrNfPj.jpg" />
            {' '}
            <img id="J_iconsmall" className="icon small" src="/image/sdk_favicon.png" />
            {' '}
            <img id="J_iconlarge" className="icon large" src="/image/sdk_favicon.png" />
            <div id="J_appname" className="title large">Mobile World</div>
          </div>
        </div>
        <div className="guide-v13">
          <p className="tips">
            <label id="J_step_1" data-language="string-1">第一步</label>
            {' '}
            <span id="J_click_bottom_tool" data-language="string-2">：点击此按钮</span>
          </p>
          <img className="toolbar" id="J_step_1_img_ios" style={{ display: "none" }} src="https://gw.alipayobjects.com/mdn/rms_b17773/afts/img/A*x5gFQIzsNm8AAAAAAAAAAAAAARQnAQ" />
          {' '}
          <img className="toolbar" id="J_step_1_img_android" style={{ display: "none" }} src="/image/sdk_favicon.png" />
          <p className="tips">
            <label id="J_step_2" data-language="string-3">第二步</label>
            {' '}
            <span id="J_click_add" data-language="string-4">：在弹出框中点击“添加到主屏幕”</span>
          </p>
          <img data-language="img-0" id="J_step_2_img_ios" style={{ display: "none" }} className="toolbar action-sheet" src="https://gw.alipayobjects.com/mdn/rms_b17773/afts/img/A*8h3WTaVxiAAAAAAAAAAAAAAAARQnAQ" />
          {' '}
          <img data-language="img-0" id="J_step_2_img_android" style={{ display: "none" }} className="toolbar action-sheet" src="/image/sdk_favicon.png" />
        </div>
      </div>
      <div className="main" id="W_container" style={{ display: "none" }}>安卓手机请使用Chrome浏览器访问，苹果手机请使用Safari浏览器访问。</div>
    </LegacyShell>
  );
}
