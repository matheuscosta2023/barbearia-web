'use client';

import { useState, useEffect } from 'react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('finances');
  const [summary, setSummary] = useState({ revenue: 0, expense: 0, balance: 0 });
  const [services, setServices] = useState<any[]>([]);
  const [financesInfo, setFinancesInfo] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [barbers, setBarbers] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({ business_start: '09:00', business_end: '19:00', lunch_start: '12:00', lunch_end: '13:00' });

  // Filters
  const [finStartDate, setFinStartDate] = useState('');
  const [finEndDate, setFinEndDate] = useState('');
  const [agendaDate, setAgendaDate] = useState(new Date().toISOString().split('T')[0]);
  const [bookingsDate, setBookingsDate] = useState(new Date().toISOString().split('T')[0]);

  // Form states
  const [newSvcName, setNewSvcName] = useState('');
  const [newSvcPrice, setNewSvcPrice] = useState('');
  const [newSvcDur, setNewSvcDur] = useState('');

  const [newFinType, setNewFinType] = useState('revenue');
  const [newFinAmount, setNewFinAmount] = useState('');
  const [newFinDesc, setNewFinDesc] = useState('');

  const [newSubName, setNewSubName] = useState('');
  const [newSubPhone, setNewSubPhone] = useState('');
  const [newSubDueDate, setNewSubDueDate] = useState('');
  const [newSubPrice, setNewSubPrice] = useState('');

  // New Booking State
  const [showNewBooking, setShowNewBooking] = useState(false);
  const [newBkgCustName, setNewBkgCustName] = useState('');
  const [newBkgCustPhone, setNewBkgCustPhone] = useState('');
  const [newBkgServiceId, setNewBkgServiceId] = useState('');
  const [newBkgBarberId, setNewBkgBarberId] = useState('');
  const [newBkgDate, setNewBkgDate] = useState('');
  const [newBkgTime, setNewBkgTime] = useState('');
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);

  // Customer search
  const [custSearchQuery, setCustSearchQuery] = useState('');
  const [custSearchResults, setCustSearchResults] = useState<any[]>([]);
  const [showCustSearch, setShowCustSearch] = useState(false);

  // Edit State
  const [editingItem, setEditingItem] = useState<any>(null);
  const [editingType, setEditingType] = useState<string | null>(null);

  const loadData = () => {
    let financeUrl = '/api/finances?';
    if (finStartDate) financeUrl += `startDate=${finStartDate}&`;
    if (finEndDate) financeUrl += `endDate=${finEndDate}&`;

    fetch(financeUrl).then(res => res.json()).then(data => {
      if (data.summary) setSummary(data.summary);
      if (data.history) setFinancesInfo(data.history);
    }).catch(console.error);
      
    fetch('/api/services').then(res => res.json()).then(data => Array.isArray(data) && setServices(data)).catch(console.error);
    fetch('/api/bookings').then(res => res.json()).then(data => Array.isArray(data) && setBookings(data)).catch(console.error);
    fetch('/api/subscribers').then(res => res.json()).then(data => Array.isArray(data) && setSubscribers(data)).catch(console.error);
    fetch('/api/barbers').then(res => res.json()).then(data => Array.isArray(data) && setBarbers(data)).catch(console.error);
    fetch('/api/settings').then(res => res.json()).then(data => data.id && setSettings(data)).catch(console.error);
  };

  useEffect(() => { loadData(); }, [finStartDate, finEndDate]);

  const handleCreateService = async (e: any) => {
    e.preventDefault();
    await fetch('/api/services', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newSvcName, price: parseFloat(newSvcPrice), duration: parseInt(newSvcDur, 10), description: '' }) });
    setNewSvcName(''); setNewSvcPrice(''); setNewSvcDur(''); loadData();
  };

  const handleCreateFinance = async (e: any) => {
    e.preventDefault();
    await fetch('/api/finances', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: newFinType, amount: parseFloat(newFinAmount), description: newFinDesc }) });
    setNewFinAmount(''); setNewFinDesc(''); loadData();
  };

  const handleCreateSubscriber = async (e: any) => {
    e.preventDefault();
    await fetch('/api/subscribers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newSubName, phone: newSubPhone, payment_status: 'pending', due_date: newSubDueDate, price: parseFloat(newSubPrice) }) });
    setNewSubName(''); setNewSubPhone(''); setNewSubDueDate(''); setNewSubPrice(''); loadData();
  };

  const handleCreateBooking = async (e: any) => {
    e.preventDefault();
    await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ 
      customerName: newBkgCustName, 
      customerPhone: newBkgCustPhone, 
      serviceId: parseInt(newBkgServiceId), 
      barberId: parseInt(newBkgBarberId), 
      date: newBkgDate, 
      time: newBkgTime 
    }) });
    setShowNewBooking(false);
    setNewBkgCustName(''); setNewBkgCustPhone(''); setNewBkgServiceId(''); setNewBkgBarberId(''); setNewBkgDate(''); setNewBkgTime('');
    setAvailableSlots([]);
    loadData();
  };

  const changeBookingsDay = (offset: number) => {
    const d = new Date(bookingsDate + 'T12:00:00');
    d.setDate(d.getDate() + offset);
    setBookingsDate(d.toISOString().split('T')[0]);
  };

  const formatDateLabel = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    const d = new Date(dateStr + 'T12:00:00');
    const label = d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
    if (dateStr === today) return `Hoje — ${label}`;
    return label.charAt(0).toUpperCase() + label.slice(1);
  };

  const searchCustomers = async (q: string) => {
    setCustSearchQuery(q);
    if (q.length < 2) { setCustSearchResults([]); return; }
    try {
      const res = await fetch(`/api/customers?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setCustSearchResults(Array.isArray(data) ? data : []);
    } catch { setCustSearchResults([]); }
  };

  const selectCustomer = (cust: any) => {
    setNewBkgCustName(cust.name);
    setNewBkgCustPhone(cust.phone);
    setShowCustSearch(false);
    setCustSearchQuery('');
    setCustSearchResults([]);
  };

  const fetchAvailableSlots = async (selectedDate: string) => {
    setNewBkgDate(selectedDate);
    setNewBkgTime('');
    if (!selectedDate) { setAvailableSlots([]); return; }
    try {
      const res = await fetch(`/api/calendar?date=${selectedDate}`);
      const data = await res.json();
      setAvailableSlots(data.slots || []);
    } catch { setAvailableSlots([]); }
  };

  const handleEditSave = async (e: any) => {
    e.preventDefault();
    if (!editingItem || !editingType) return;
    
    await fetch(`/api/${editingType}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editingItem) });
    setEditingItem(null);
    setEditingType(null);
    loadData();
  };

  const updateBookingPayment = async (id: number, status: string) => {
    await fetch('/api/bookings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, payment_status: status }) });
    loadData();
  };

  const updateSubscriberPayment = async (id: number, status: string) => {
    await fetch('/api/subscribers', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, payment_status: status }) });
    loadData();
  };

  const saveSettings = async () => {
    await fetch('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) });
    alert('Configurações salvas!');
  };

  const isOverdue = (dueDate: string, lastPaymentDate: string) => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const dueDay = parseInt(dueDate);
    
    if (!lastPaymentDate) return today.getDate() > dueDay;
    const lastPayment = new Date(lastPaymentDate);
    // Offset timezone issues for simple month check
    const lpMonth = lastPayment.getUTCMonth();
    const lpYear = lastPayment.getUTCFullYear();
    
    if (lpMonth === currentMonth && lpYear === currentYear) return false;
    return today.getDate() > dueDay;
  };

  const generateTimeSlots = () => {
    if (!settings.business_start || !settings.business_end) return [];
    
    const slots = [];
    const [startH, startM] = settings.business_start.split(':').map(Number);
    const [endH, endM] = settings.business_end.split(':').map(Number);
    const [lunchStartH, lunchStartM] = (settings.lunch_start || '12:00').split(':').map(Number);
    const [lunchEndH, lunchEndM] = (settings.lunch_end || '13:00').split(':').map(Number);

    const timeToMinutes = (h: number, m: number) => h * 60 + m;
    
    const startMins = timeToMinutes(startH, startM);
    const endMins = timeToMinutes(endH, endM);
    const lunchStartMins = timeToMinutes(lunchStartH, lunchStartM);
    const lunchEndMins = timeToMinutes(lunchEndH, lunchEndM);

    for (let m = startMins; m < endMins; m += 30) {
      if (m >= lunchStartMins && m < lunchEndMins) continue;
      
      const hour = Math.floor(m / 60).toString().padStart(2, '0');
      const min = (m % 60).toString().padStart(2, '0');
      slots.push(`${hour}:${min}`);
    }
    return slots;
  };

  const inputStyle = { width: '100%', padding: '10px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '4px' };

  return (
    <div style={{ display: 'flex', gap: '30px', marginTop: '40px', position: 'relative' }} className="animate-fade-in">
      {/* Sidebar */}
      <div className="glass-panel" style={{ width: '250px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '15px', height: 'fit-content' }}>
        <h3 className="gold-text" style={{ marginTop: 0 }}>Menu Administrativo</h3>
        <button className={activeTab === 'finances' ? 'btn-primary' : 'btn-glass'} onClick={() => setActiveTab('finances')}>Financeiro</button>
        <button className={activeTab === 'services' ? 'btn-primary' : 'btn-glass'} onClick={() => setActiveTab('services')}>Serviços</button>
        <button className={activeTab === 'bookings' ? 'btn-primary' : 'btn-glass'} onClick={() => setActiveTab('bookings')}>Agendamentos (Todos)</button>
        <button className={activeTab === 'daily_agenda' ? 'btn-primary' : 'btn-glass'} onClick={() => setActiveTab('daily_agenda')}>Agenda do Dia</button>
        <button className={activeTab === 'subscribers' ? 'btn-primary' : 'btn-glass'} onClick={() => setActiveTab('subscribers')}>Mensalistas</button>
        <button className={activeTab === 'settings' ? 'btn-primary' : 'btn-glass'} onClick={() => setActiveTab('settings')}>Configurações</button>
      </div>

      <div className="glass-panel" style={{ flex: 1, padding: '30px', overflowY: 'auto', maxHeight: '80vh' }}>
        
        {/* FINANCES */}
        {activeTab === 'finances' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="gold-text" style={{ marginTop: 0 }}>Gestão Financeira</h2>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <label style={{ color: 'var(--text-muted)' }}>De:</label>
                <input type="date" value={finStartDate} onChange={e => setFinStartDate(e.target.value)} style={inputStyle} />
                <label style={{ color: 'var(--text-muted)' }}>Até:</label>
                <input type="date" value={finEndDate} onChange={e => setFinEndDate(e.target.value)} style={inputStyle} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', margin: '20px 0' }}>
              <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}><p style={{ color: 'var(--text-muted)' }}>Receitas</p><h3 style={{ margin: 0, color: 'var(--success)', fontSize: '2rem' }}>R$ {summary.revenue.toFixed(2)}</h3></div>
              <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}><p style={{ color: 'var(--text-muted)' }}>Despesas</p><h3 style={{ margin: 0, color: 'var(--danger)', fontSize: '2rem' }}>R$ {summary.expense.toFixed(2)}</h3></div>
              <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', borderColor: 'var(--gold)' }}><p style={{ color: 'var(--text-muted)' }}>Saldo Atual</p><h3 style={{ margin: 0, color: 'var(--gold)', fontSize: '2rem' }}>R$ {summary.balance.toFixed(2)}</h3></div>
            </div>

            <form onSubmit={handleCreateFinance} className="glass-panel" style={{ padding: '20px', marginTop: '30px', display: 'flex', gap: '15px', alignItems: 'flex-end' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Tipo</label>
                <select value={newFinType} onChange={e => setNewFinType(e.target.value)} style={inputStyle}>
                  <option value="revenue">Receita</option>
                  <option value="expense">Despesa</option>
                </select>
              </div>
              <div style={{ flex: 2 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Descrição</label>
                <input required value={newFinDesc} onChange={e => setNewFinDesc(e.target.value)} placeholder="Ex: Pagamento Fornecedor" style={inputStyle} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Valor (R$)</label>
                <input required type="number" step="0.01" value={newFinAmount} onChange={e => setNewFinAmount(e.target.value)} placeholder="0.00" style={inputStyle} />
              </div>
              <button type="submit" className="btn-primary" style={{ padding: '10px 20px' }}>Lançar</button>
            </form>

            <table style={{ width: '100%', marginTop: '30px', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
                <th style={{ textAlign: 'left', padding: '15px' }}>Data</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Origem</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Descrição</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Valor</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Ações</th>
              </tr></thead>
              <tbody>
                {financesInfo.map((f: any) => {
                  const sourceLabel = f.source === 'booking' ? 'Agendamento' : f.source === 'subscriber' ? 'Mensalidade' : 'Manual';
                  const sourceColor = f.source === 'booking' ? '#3498db' : f.source === 'subscriber' ? '#9b59b6' : 'var(--gold)';
                  return (
                  <tr key={f.id} style={{ borderBottom: '1px solid var(--border-glass)' }}>
                    <td style={{ padding: '15px' }}>{f.date ? new Date(f.date).toLocaleDateString() : '-'}</td>
                    <td style={{ padding: '15px' }}>
                      <span style={{ padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold', background: `${sourceColor}22`, color: sourceColor }}>{sourceLabel}</span>
                    </td>
                    <td style={{ padding: '15px' }}>{f.description}</td>
                    <td style={{ padding: '15px', color: f.type === 'revenue' ? 'var(--success)' : 'var(--danger)' }}>R$ {f.amount.toFixed(2)}</td>
                    <td style={{ padding: '15px' }}>
                      {f.source === 'manual' ? (
                        <button className="btn-glass" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => { setEditingItem({...f}); setEditingType('finances'); }}>Editar</button>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Automático</span>
                      )}
                    </td>
                  </tr>
                )})}
              </tbody>
            </table>
          </div>
        )}

        {/* SERVICES */}
        {activeTab === 'services' && (
          <div>
            <h2 className="gold-text" style={{ marginTop: 0 }}>Cadastro de Serviços</h2>
            <form onSubmit={handleCreateService} className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '15px', alignItems: 'flex-end' }}>
              <div style={{ flex: 2 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Nome do Serviço</label>
                <input required value={newSvcName} onChange={e => setNewSvcName(e.target.value)} placeholder="Corte Clássico" style={inputStyle} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Duração (min)</label>
                <input required type="number" value={newSvcDur} onChange={e => setNewSvcDur(e.target.value)} placeholder="30" style={inputStyle} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Preço (R$)</label>
                <input required type="number" step="0.01" value={newSvcPrice} onChange={e => setNewSvcPrice(e.target.value)} placeholder="40.00" style={inputStyle} />
              </div>
              <button type="submit" className="btn-primary" style={{ padding: '10px 20px' }}>Adicionar</button>
            </form>
            
            <table style={{ width: '100%', marginTop: '30px', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
                <th style={{ textAlign: 'left', padding: '15px' }}>Serviço</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Duração</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Preço</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Ações</th>
              </tr></thead>
              <tbody>
                {services.map(svc => (
                  <tr key={svc.id} style={{ borderBottom: '1px solid var(--border-glass)' }}>
                    <td style={{ padding: '15px' }}>{svc.name}</td>
                    <td style={{ padding: '15px', color: 'var(--text-muted)' }}>{svc.duration} min</td>
                    <td style={{ padding: '15px', color: 'var(--success)' }}>R$ {svc.price.toFixed(2)}</td>
                    <td style={{ padding: '15px' }}>
                      <button className="btn-glass" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => { setEditingItem({...svc}); setEditingType('services'); }}>Editar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* DAILY AGENDA */}
        {activeTab === 'daily_agenda' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 className="gold-text" style={{ marginTop: 0 }}>Agenda Diária</h2>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <label style={{ color: 'var(--text-muted)' }}>Data:</label>
                <input type="date" value={agendaDate} onChange={e => setAgendaDate(e.target.value)} style={{ ...inputStyle, width: 'auto' }} />
              </div>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
                <th style={{ textAlign: 'left', padding: '15px' }}>Horário</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Status</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Detalhes</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Pagamento</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Ações</th>
              </tr></thead>
              <tbody>
                {generateTimeSlots().map(time => {
                  const bkg = bookings.find(b => b.date === agendaDate && b.time === time);
                  return (
                    <tr key={time} style={{ borderBottom: '1px solid var(--border-glass)', background: bkg ? 'rgba(231, 76, 60, 0.05)' : 'transparent' }}>
                      <td style={{ padding: '15px', fontWeight: 'bold' }}>{time}</td>
                      <td style={{ padding: '15px' }}>
                        {bkg ? (
                           <span style={{ color: 'var(--danger)', fontWeight: 'bold' }}>Ocupado</span>
                        ) : (
                           <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>Disponível</span>
                        )}
                      </td>
                      <td style={{ padding: '15px', color: 'var(--text-muted)' }}>
                        {bkg ? `${bkg.customerName} - ${bkg.serviceName} (${bkg.barberName})` : '-'}
                      </td>
                      <td style={{ padding: '15px' }}>
                        {bkg ? (
                           <button 
                             onClick={() => updateBookingPayment(bkg.id, bkg.payment_status === 'paid' ? 'pending' : 'paid')}
                             className={bkg.payment_status === 'paid' ? 'btn-primary' : 'btn-glass'}
                             style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                           >
                             {bkg.payment_status === 'paid' ? 'Pago' : 'Pendente'}
                           </button>
                        ) : '-'}
                      </td>
                      <td style={{ padding: '15px' }}>
                        {bkg ? (
                          <button className="btn-glass" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => { setEditingItem({...bkg}); setEditingType('bookings'); }}>Editar</button>
                        ) : (
                          <button className="btn-primary" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => { setNewBkgDate(agendaDate); setNewBkgTime(time); setNewBkgCustName(''); setNewBkgCustPhone(''); setNewBkgServiceId(''); setNewBkgBarberId(''); setShowNewBooking(true); setActiveTab('bookings'); }}>+ Agendar</button>
                        )}
                      </td>
                    </tr>
                  )
                })}
                {generateTimeSlots().length === 0 && <tr><td colSpan={5} style={{ padding: '15px', textAlign: 'center', color: 'var(--text-muted)' }}>Configurações de horário não definidas.</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        {/* ALL BOOKINGS */}
        {activeTab === 'bookings' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <button className="btn-glass" style={{ padding: '8px 14px', fontSize: '1.2rem' }} onClick={() => changeBookingsDay(-1)}>&larr;</button>
                <h2 className="gold-text" style={{ marginTop: 0, marginBottom: 0, whiteSpace: 'nowrap' }}>{formatDateLabel(bookingsDate)}</h2>
                <button className="btn-glass" style={{ padding: '8px 14px', fontSize: '1.2rem' }} onClick={() => changeBookingsDay(1)}>&rarr;</button>
              </div>
              <button onClick={() => setShowNewBooking(!showNewBooking)} className="btn-primary" style={{ padding: '10px 20px' }}>
                {showNewBooking ? 'Cancelar' : '+ Novo Agendamento'}
              </button>
            </div>

            {showNewBooking && (
              <form onSubmit={handleCreateBooking} className="glass-panel" style={{ padding: '20px', marginBottom: '30px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={{ gridColumn: 'span 2', position: 'relative' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Buscar Cliente Cadastrado</label>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                      value={custSearchQuery}
                      onChange={e => searchCustomers(e.target.value)}
                      onFocus={() => setShowCustSearch(true)}
                      placeholder="Digite o nome ou telefone para buscar..."
                      style={{ ...inputStyle, flex: 1 }}
                    />
                    <button type="button" className="btn-glass" style={{ padding: '10px 15px', fontSize: '1.1rem' }} onClick={() => { setShowCustSearch(!showCustSearch); if (custSearchQuery.length >= 2) searchCustomers(custSearchQuery); }}>&#128269;</button>
                  </div>
                  {showCustSearch && custSearchResults.length > 0 && (
                    <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50, background: '#1a1a1a', border: '1px solid var(--border-glass)', borderRadius: '4px', maxHeight: '200px', overflowY: 'auto', marginTop: '4px' }}>
                      {custSearchResults.map((c: any) => (
                        <div key={c.id} onClick={() => selectCustomer(c)} style={{ padding: '12px 15px', cursor: 'pointer', borderBottom: '1px solid #333', display: 'flex', justifyContent: 'space-between' }}
                          onMouseEnter={e => (e.currentTarget.style.background = '#2a2a2a')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                        >
                          <span style={{ color: '#fff', fontWeight: 'bold' }}>{c.name}</span>
                          <span style={{ color: 'var(--text-muted)' }}>{c.phone}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {showCustSearch && custSearchQuery.length >= 2 && custSearchResults.length === 0 && (
                    <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50, background: '#1a1a1a', border: '1px solid var(--border-glass)', borderRadius: '4px', padding: '12px 15px', marginTop: '4px', color: 'var(--text-muted)' }}>Nenhum cliente encontrado. Preencha manualmente abaixo.</div>
                  )}
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Nome do Cliente</label>
                  <input required value={newBkgCustName} onChange={e => setNewBkgCustName(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Telefone do Cliente</label>
                  <input required value={newBkgCustPhone} onChange={e => setNewBkgCustPhone(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Serviço</label>
                  <select required value={newBkgServiceId} onChange={e => setNewBkgServiceId(e.target.value)} style={inputStyle}>
                    <option value="">Selecione...</option>
                    {services.map(s => <option key={s.id} value={s.id}>{s.name} (R$ {s.price})</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Barbeiro</label>
                  <select required value={newBkgBarberId} onChange={e => setNewBkgBarberId(e.target.value)} style={inputStyle}>
                    <option value="">Selecione...</option>
                    {barbers.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Data</label>
                  <input required type="date" value={newBkgDate} onChange={e => fetchAvailableSlots(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Hora</label>
                  <select required value={newBkgTime} onChange={e => setNewBkgTime(e.target.value)} style={inputStyle}>
                    <option value="">{!newBkgDate ? 'Selecione a data primeiro' : availableSlots.length === 0 ? 'Nenhum horário disponível' : 'Selecione o horário...'}</option>
                    {availableSlots.map(slot => <option key={slot} value={slot}>{slot}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                  <button type="submit" className="btn-primary">Criar Agendamento</button>
                </div>
              </form>
            )}

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
                <th style={{ textAlign: 'left', padding: '15px' }}>Hora</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Cliente</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Serviço</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Barbeiro</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Ações</th>
              </tr></thead>
              <tbody>
                {bookings.filter(b => b.date === bookingsDate).map(b => (
                  <tr key={b.id} style={{ borderBottom: '1px solid var(--border-glass)' }}>
                    <td style={{ padding: '15px', fontWeight: 'bold' }}>{b.time}</td>
                    <td style={{ padding: '15px' }}>{b.customerName} <br/><span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{b.customerPhone}</span></td>
                    <td style={{ padding: '15px' }}>{b.serviceName}</td>
                    <td style={{ padding: '15px' }}>{b.barberName}</td>
                    <td style={{ padding: '15px', display: 'flex', gap: '10px' }}>
                      <button 
                        onClick={() => updateBookingPayment(b.id, b.payment_status === 'paid' ? 'pending' : 'paid')}
                        className={b.payment_status === 'paid' ? 'btn-primary' : 'btn-glass'}
                        style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                      >
                        {b.payment_status === 'paid' ? 'Pago' : 'Pendente'}
                      </button>
                      <button className="btn-glass" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => { setEditingItem({...b}); setEditingType('bookings'); }}>Editar</button>
                    </td>
                  </tr>
                ))}
                {bookings.filter(b => b.date === bookingsDate).length === 0 && <tr><td colSpan={5} style={{ padding: '15px', textAlign: 'center', color: 'var(--text-muted)' }}>Nenhum agendamento para este dia.</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        {/* SUBSCRIBERS */}
        {activeTab === 'subscribers' && (
          <div>
            <h2 className="gold-text" style={{ marginTop: 0 }}>Gestão de Mensalistas</h2>
            <form onSubmit={handleCreateSubscriber} className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 200px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Nome do Cliente</label>
                <input required value={newSubName} onChange={e => setNewSubName(e.target.value)} placeholder="João Mensalista" style={inputStyle} />
              </div>
              <div style={{ flex: '1 1 150px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Telefone</label>
                <input required value={newSubPhone} onChange={e => setNewSubPhone(e.target.value)} placeholder="11999999999" style={inputStyle} />
              </div>
              <div style={{ flex: '1 1 120px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Vencimento (Dia)</label>
                <input required type="number" min="1" max="31" value={newSubDueDate} onChange={e => setNewSubDueDate(e.target.value)} placeholder="15" style={inputStyle} />
              </div>
              <div style={{ flex: '1 1 150px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Valor (R$)</label>
                <input required type="number" step="0.01" value={newSubPrice} onChange={e => setNewSubPrice(e.target.value)} placeholder="80.00" style={inputStyle} />
              </div>
              <div style={{ flex: '1 1 100%' }}>
                <button type="submit" className="btn-primary" style={{ padding: '10px 20px', width: '100%' }}>Adicionar Mensalista</button>
              </div>
            </form>
            
            <table style={{ width: '100%', marginTop: '30px', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
                <th style={{ textAlign: 'left', padding: '15px' }}>Cliente</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Vencimento</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Valor</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Últ. Pagamento</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Status</th>
                <th style={{ textAlign: 'left', padding: '15px' }}>Ações</th>
              </tr></thead>
              <tbody>
                {subscribers.map(sub => {
                  const overdue = isOverdue(sub.due_date, sub.last_payment_date);
                  return (
                  <tr key={sub.id} style={{ borderBottom: '1px solid var(--border-glass)' }}>
                    <td style={{ padding: '15px' }}>{sub.name} <br/><span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{sub.phone}</span></td>
                    <td style={{ padding: '15px' }}>Dia {sub.due_date}</td>
                    <td style={{ padding: '15px', color: 'var(--success)' }}>R$ {(sub.price || 0).toFixed(2)}</td>
                    <td style={{ padding: '15px', color: 'var(--text-muted)' }}>
                      {sub.last_payment_date ? new Date(sub.last_payment_date).toLocaleDateString() : 'Nunca'}
                    </td>
                    <td style={{ padding: '15px' }}>
                      <span style={{ 
                        padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold',
                        background: overdue ? 'rgba(231, 76, 60, 0.2)' : 'rgba(46, 204, 113, 0.2)',
                        color: overdue ? 'var(--danger)' : 'var(--success)'
                      }}>
                        {overdue ? 'Atrasado' : 'Em Dia'}
                      </span>
                    </td>
                    <td style={{ padding: '15px', display: 'flex', gap: '10px' }}>
                      <button 
                        onClick={() => updateSubscriberPayment(sub.id, sub.payment_status === 'paid' ? 'pending' : 'paid')}
                        className={sub.payment_status === 'paid' ? 'btn-primary' : 'btn-glass'}
                        style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                      >
                        {sub.payment_status === 'paid' ? 'Pago' : 'Pendente'}
                      </button>
                      <button className="btn-glass" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => { setEditingItem({...sub}); setEditingType('subscribers'); }}>Editar</button>
                    </td>
                  </tr>
                )})}
              </tbody>
            </table>
          </div>
        )}

        {/* SETTINGS */}
        {activeTab === 'settings' && (
          <div>
            <h2 className="gold-text" style={{ marginTop: 0 }}>Configurações de Horário</h2>
            <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', gap: '20px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Início Expediente</label>
                  <input type="time" value={settings.business_start} onChange={e => setSettings({...settings, business_start: e.target.value})} style={inputStyle} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Fim Expediente</label>
                  <input type="time" value={settings.business_end} onChange={e => setSettings({...settings, business_end: e.target.value})} style={inputStyle} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '20px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Início Almoço</label>
                  <input type="time" value={settings.lunch_start} onChange={e => setSettings({...settings, lunch_start: e.target.value})} style={inputStyle} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Fim Almoço</label>
                  <input type="time" value={settings.lunch_end} onChange={e => setSettings({...settings, lunch_end: e.target.value})} style={inputStyle} />
                </div>
              </div>
              <button onClick={saveSettings} className="btn-primary" style={{ padding: '15px', marginTop: '10px' }}>Salvar Configurações</button>
            </div>
            
            <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '30px', border: '1px solid var(--gold)' }}>
              <h3 className="gold-text" style={{ marginTop: 0, marginBottom: '5px' }}>Portal Avançado</h3>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>Gerencie integrações com Google Agenda, Banco de Dados, Pagamentos, WhatsApp e outras credenciais.</p>
              <button onClick={() => window.location.href='/config'} className="btn-primary" style={{ padding: '15px', marginTop: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
                Acessar Portal de Integrações <span>&rarr;</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Modal Component */}
      {editingItem && editingType && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="glass-panel animate-fade-in" style={{ padding: '30px', width: '500px', maxWidth: '90%' }}>
            <h2 className="gold-text" style={{ marginTop: 0 }}>Editar Registro</h2>
            <form onSubmit={handleEditSave} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              {editingType === 'finances' && (
                <>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Descrição</label>
                    <input required value={editingItem.description} onChange={e => setEditingItem({...editingItem, description: e.target.value})} style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Valor</label>
                    <input required type="number" step="0.01" value={editingItem.amount} onChange={e => setEditingItem({...editingItem, amount: e.target.value})} style={inputStyle} />
                  </div>
                </>
              )}

              {editingType === 'services' && (
                <>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Nome do Serviço</label>
                    <input required value={editingItem.name} onChange={e => setEditingItem({...editingItem, name: e.target.value})} style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Preço (R$)</label>
                    <input required type="number" step="0.01" value={editingItem.price} onChange={e => setEditingItem({...editingItem, price: e.target.value})} style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Duração (min)</label>
                    <input required type="number" value={editingItem.duration} onChange={e => setEditingItem({...editingItem, duration: e.target.value})} style={inputStyle} />
                  </div>
                </>
              )}

              {editingType === 'subscribers' && (
                <>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Nome</label>
                    <input required value={editingItem.name} onChange={e => setEditingItem({...editingItem, name: e.target.value})} style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Telefone</label>
                    <input required value={editingItem.phone} onChange={e => setEditingItem({...editingItem, phone: e.target.value})} style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Dia do Vencimento</label>
                    <input required type="number" min="1" max="31" value={editingItem.due_date} onChange={e => setEditingItem({...editingItem, due_date: e.target.value})} style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Valor (R$)</label>
                    <input required type="number" step="0.01" value={editingItem.price || 0} onChange={e => setEditingItem({...editingItem, price: e.target.value})} style={inputStyle} />
                  </div>
                </>
              )}

              {editingType === 'bookings' && (
                <>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Serviço</label>
                    <select required value={editingItem.serviceId} onChange={e => setEditingItem({...editingItem, serviceId: e.target.value})} style={inputStyle}>
                      <option value="">Selecione...</option>
                      {services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Barbeiro</label>
                    <select required value={editingItem.barberId} onChange={e => setEditingItem({...editingItem, barberId: e.target.value})} style={inputStyle}>
                      <option value="">Selecione...</option>
                      {barbers.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Data</label>
                    <input required type="date" value={editingItem.date} onChange={e => setEditingItem({...editingItem, date: e.target.value})} style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Hora</label>
                    <input required type="time" value={editingItem.time} onChange={e => setEditingItem({...editingItem, time: e.target.value})} style={inputStyle} />
                  </div>
                </>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button type="button" className="btn-glass" onClick={() => { setEditingItem(null); setEditingType(null); }}>Cancelar</button>
                <button type="submit" className="btn-primary">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
