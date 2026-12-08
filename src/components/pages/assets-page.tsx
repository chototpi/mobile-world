'use client';
import { useCallback, useEffect, useState } from 'react';
import FooterNav from '@/components/footer-nav';
import SiteHeader from '@/components/site-header';
import { signInWithPi } from '@/lib/services/pi-auth';

type HistoryItem = { created_at?: string; amount_change?: string | number; balance_after?: string | number | null; note?: string };
const money = (value: unknown) => Number(value ?? 0).toLocaleString('vi-VN', { minimumFractionDigits: 4, maximumFractionDigits: 4 });

export default function AssetsPage() {
  const [username, setUsername] = useState(''); const [uid, setUid] = useState('');
  const [balance, setBalance] = useState('0.0000'); const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false); const [showBalance, setShowBalance] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async (currentUid: string, currentUsername: string) => {
    if (!currentUid || !currentUsername) { setHistory([]); return; }
    setLoading(true); setError('');
    try {
      const [balanceRes, historyRes] = await Promise.all([
        fetch('/wallet-backend-v2/api/get-balance', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uid: currentUid }), cache: 'no-store' }),
        fetch('/wallet-backend-v2/api/balance-history', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: currentUsername, uid: currentUid }), cache: 'no-store' }),
      ]);
      const balanceData = await balanceRes.json(); const historyData = await historyRes.json();
      if (balanceData.success) setBalance(String(balanceData.balance ?? 0));
      if (historyData.success && Array.isArray(historyData.data)) setHistory(historyData.data);
      else if (!historyData.success) setError(historyData.error || 'Không tải được lịch sử số dư.');
    } catch { setError('Không thể kết nối máy chủ. Vui lòng thử lại.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { const u = localStorage.getItem('username') || ''; const id = localStorage.getItem('uid') || ''; setUsername(u); setUid(id); if (u && id) void load(id, u); }, [load]);
  const login = async () => { try { const user = await signInWithPi(); setUsername(user.username); setUid(user.uid); await load(user.uid, user.username); } catch (e) { alert(e instanceof Error ? e.message : 'Đăng nhập thất bại'); } };
  const requireLogin = (href: string) => { if (!uid || !username) { alert('Vui lòng đăng nhập bằng Pi trước.'); return; } window.location.href = href; };
  return <main className="app-page assets-page"><SiteHeader /><header className="app-page-header"><p className="eyebrow">PAY OF PI WALLET</p><h1>Tài sản của bạn</h1><p>Theo dõi số dư Pi và biến động tài khoản</p></header>
    <section className="wallet-card"><div className="wallet-card-top"><span>Tổng số dư (π)</span><button className="icon-button" onClick={() => setShowBalance(v => !v)} aria-label="Ẩn hoặc hiện số dư">{showBalance ? '◉' : '◎'}</button></div>
      {username ? <><div className="wallet-username">Xin chào, {username}</div><div className="wallet-amount">{showBalance ? money(balance) : '••••••••'} <small>π</small></div></> : <div className="wallet-login"><p>Đăng nhập để xem số dư và lịch sử giao dịch</p><button className="primary-button" onClick={login}>Login with Pi</button></div>}
      <div className="wallet-actions"><button onClick={() => requireLogin('/depositpi')}>＋ Nạp Pi</button><button onClick={() => requireLogin('/sendpi')}>↗ Gửi Pi</button><button onClick={() => requireLogin('/buypi')}>◎ Mua π mới</button><button onClick={() => requireLogin('/d-w')}>▤ Lịch sử</button></div>
    </section>
    <section className="content-card"><div className="section-heading"><div><h2>Biến động số dư</h2><p>Lịch sử thay đổi số dư Pi</p></div><span className="soft-pill">{history.length} giao dịch</span></div>
      {!username ? <div className="empty-state">Đăng nhập để xem lịch sử số dư.</div> : loading ? <div className="empty-state">Đang tải dữ liệu...</div> : error ? <div className="error-state">{error}</div> : history.length === 0 ? <div className="empty-state">Chưa có biến động số dư.</div> : <div className="table-scroll"><table className="data-table"><thead><tr><th>Thời gian</th><th>Thay đổi (π)</th><th>Số dư (π)</th><th>Nội dung</th></tr></thead><tbody>{history.map((item, index) => { const amount = Number(item.amount_change || 0); const date = item.created_at ? new Date(item.created_at) : null; return <tr key={`${item.created_at || 'row'}-${index}`}><td>{date && !Number.isNaN(date.getTime()) ? <>{date.toLocaleTimeString('vi-VN')}<small>{date.toLocaleDateString('vi-VN')}</small></> : '—'}</td><td className={amount >= 0 ? 'positive' : 'negative'}>{amount > 0 ? '+' : ''}{money(amount)}</td><td>{item.balance_after == null ? '—' : money(item.balance_after)}</td><td>{item.note || '—'}</td></tr>; })}</tbody></table></div>}
    </section><div className="page-bottom-space"/><FooterNav /></main>;
}
