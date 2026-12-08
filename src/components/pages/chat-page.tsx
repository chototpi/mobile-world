'use client';
import { FormEvent, useEffect, useRef, useState } from 'react';
import FooterNav from '@/components/footer-nav';
import SiteHeader from '@/components/site-header';
type Message = { id: number; text: string; from: 'bot' | 'user' };
export default function ChatPage() {
 const [username,setUsername]=useState('Ẩn danh'); const [input,setInput]=useState(''); const [messages,setMessages]=useState<Message[]>([]); const listRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{const linked=localStorage.getItem('linked-username');const name=localStorage.getItem('username');setUsername(linked||name||'Ẩn danh');setMessages([{id:1,from:'bot',text:`Xin chào ${linked||name||'bạn'} 👋!`},{id:2,from:'bot',text:'Tôi là trợ lý ảo của Pay Of Pi. Chức năng Trợ lý ảo hiện đang xây dựng. Để được hỗ trợ nhanh hơn, hãy tham gia kênh Telegram của chúng tôi.'}]);},[]);
 useEffect(()=>{listRef.current?.scrollTo({top:listRef.current.scrollHeight,behavior:'smooth'});},[messages]);
 const send=(event:FormEvent)=>{event.preventDefault();const text=input.trim();if(!text)return;const id=Date.now();setMessages(old=>[...old,{id,from:'user',text}]);setInput('');window.setTimeout(()=>setMessages(old=>[...old,{id:id+1,from:'bot',text:'Cảm ơn bạn đã gửi tin nhắn. Trợ lý ảo đang trong quá trình phát triển. Bạn có thể liên hệ đội ngũ hỗ trợ qua Telegram.'}]),500);};
 return <main className="app-page chat-page"><SiteHeader showLocale={false} /><header className="app-page-header chat-header"><p className="eyebrow">PAY OF PI SUPPORT</p><h1>Trò chuyện</h1><p>Xin chào {username}</p></header><section className="chat-panel"><div className="chat-status"><span className="status-dot"/> Pay Of Pi Assistant <span className="soft-pill">Đang phát triển</span></div><div className="chat-messages" ref={listRef}>{messages.map(m=><div key={m.id} className={`chat-bubble ${m.from}`}>{m.text}{m.from==='bot'&&m.id===2?<a href="https://t.me/payofpi" target="_blank" rel="noreferrer">https://t.me/payofpi</a>:null}</div>)}</div><form className="chat-compose" onSubmit={send}><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Nhập tin nhắn..." aria-label="Nội dung tin nhắn"/><button type="submit" disabled={!input.trim()}>Gửi</button></form></section><div className="page-bottom-space"/><FooterNav/></main>;
}
