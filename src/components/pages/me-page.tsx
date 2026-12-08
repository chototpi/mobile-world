'use client';
import { ChangeEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import FooterNav from '@/components/footer-nav';
import SiteHeader from '@/components/site-header';
import { signInWithPi } from '@/lib/services/pi-auth';
const API='https://payofpi.click/wallet-backend-v2/api';
const menu=[
 {icon:'♙',label:'Thông tin người dùng',href:'/account-info'},
 {icon:'▣',label:'Chính sách bảo mật & Điều khoản dịch vụ',href:'/app-tos'},
 {icon:'🎁',label:'Kiếm Pi hàng ngày',href:'/earnpi'},
 {icon:'✦',label:'Đối tác liên kết',href:'/affiliate/commission',badge:'Mới'},
 {icon:'♧',label:'Giới thiệu',href:'/affiliate/inviter',badge:'Mới'},
 {icon:'♡',label:'Donate',href:'/donate'},
 {icon:'ⓘ',label:'Hỗ trợ',href:'/support'},
];
async function resizeImage(file:File,maxSize:number){return new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(new Error('Không đọc được ảnh'));reader.onload=()=>{const img=new Image();img.onerror=()=>reject(new Error('Ảnh không hợp lệ'));img.onload=()=>{const scale=Math.min(1,maxSize/Math.max(img.width,img.height));const canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);const ctx=canvas.getContext('2d');if(!ctx)return reject(new Error('Không xử lý được ảnh'));ctx.drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/jpeg',.82));};img.src=String(reader.result);};reader.readAsDataURL(file);});}
export default function MePage(){
 const [username,setUsername]=useState('');const [uid,setUid]=useState('');const [avatar,setAvatar]=useState('/image/avatapayofpi.jpg');const [kyc,setKyc]=useState('');const [busy,setBusy]=useState(false);const [isAdmin,setIsAdmin]=useState(false);
 useEffect(()=>{const name=localStorage.getItem('username')||'';const id=localStorage.getItem('uid')||'';setUsername(name);setUid(id);setIsAdmin(localStorage.getItem('role')==='admin');if(name){void fetch(`${API}/get-avata/${encodeURIComponent(name)}?t=${Date.now()}`,{cache:'no-store'}).then(r=>r.json()).then(d=>{if(d.success&&d.avatar)setAvatar(d.avatar);}).catch(()=>{});void fetch(`https://payofpi.click/payment-backend/api-proxy/status-kyc?uid=${encodeURIComponent(id)}&username=${encodeURIComponent(name)}`,{headers:{Accept:'application/json'}}).then(r=>r.json()).then(d=>{if(d.success&&d.kyc?.status)setKyc(d.kyc.status);}).catch(()=>{});}},[]);
 const login=async()=>{try{setBusy(true);const user=await signInWithPi();setUsername(user.username);setUid(user.uid);window.location.reload();}catch(e){alert(e instanceof Error?e.message:'Đăng nhập thất bại');}finally{setBusy(false);}};
 const upload=async(e:ChangeEvent<HTMLInputElement>)=>{const file=e.target.files?.[0];if(!file)return;if(!uid||!username){alert('Vui lòng đăng nhập lại trước khi tải ảnh.');return;}if(!file.type.startsWith('image/')){alert('Vui lòng chọn tệp hình ảnh.');return;}if(file.size>8*1024*1024){alert('Ảnh không được vượt quá 8MB.');return;}try{const base64=await resizeImage(file,400);if(!window.confirm('Bạn có muốn lưu ảnh này làm ảnh đại diện?'))return;setAvatar(base64);const res=await fetch(`${API}/upload-avata`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid,username,avatar:base64})});const data=await res.json();if(!res.ok||!data.success)throw new Error(data.message||'Không thể lưu ảnh');alert('Đã cập nhật ảnh đại diện.');}catch(err){alert(err instanceof Error?err.message:'Không thể tải ảnh lên.');setAvatar('/image/avatapayofpi.jpg');}finally{e.target.value='';}};
 const logout=()=>{localStorage.removeItem('username');localStorage.removeItem('uid');localStorage.removeItem('linked-username');window.location.href='/';};
 const kycLabel=kyc==='approved'?'Đã xác minh':kyc==='pending'?'Chờ duyệt':kyc==='rejected'?'Bị từ chối':kyc?'Chưa xác minh':'';
 return <main className="app-page me-page"><SiteHeader />
 <section className="profile-card"><label className="avatar-picker" title={username?'Thay đổi ảnh đại diện':'Ảnh đại diện'}><img src={avatar} alt="Ảnh đại diện"/><input type="file" accept="image/*" onChange={upload} disabled={!username}/><span>＋</span></label>{username?<div className="profile-details"><h2>{username}</h2><span className="verified-pill">● Đã đăng nhập</span>{kycLabel&&<span className={`kyc-pill ${kyc}`}>{kycLabel}</span>}</div>:<div className="profile-details"><h2>Chào mừng bạn</h2><p>Đăng nhập để sử dụng đầy đủ dịch vụ Pay Of Pi.</p><button className="primary-button" onClick={login} disabled={busy}>{busy?'Đang đăng nhập...':'Login with Pi'}</button></div>}</section>
 <section className="menu-card">{menu.map(item=><Link href={item.href} key={item.href} className="account-menu-item"><span className="menu-symbol">{item.icon}</span><span className="menu-label">{item.label}</span>{item.badge&&<span className="new-pill">{item.badge}</span>}<span className="menu-chevron">›</span></Link>)}{username&&<button className="account-menu-item logout-item" onClick={logout}><span className="menu-symbol">⇥</span><span className="menu-label">Đăng xuất</span><span className="menu-chevron">›</span></button>}</section>
 <div className="social-links">{[['facebook.png','Facebook','https://www.facebook.com/share/g/19cQbEEAp1/?mibextid=wwXIfr'],['telegram.png','Telegram','https://t.me/payofpi'],['x.png','X','https://x.com/payofpi'],['youtube.png','YouTube','https://youtube.com/@payofpi']].map(([image,label,url])=><a key={label} href={url} target="_blank" rel="noreferrer"><img src={`/image/${image}`} alt={label}/></a>)}{isAdmin&&<Link href="/ad4525"><img src="/image/admin.png" alt="Admin"/></Link>}</div><div className="page-bottom-space"/><FooterNav/></main>;
}
