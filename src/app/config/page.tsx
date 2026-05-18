'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function ConfigPortal() {
  const [activeTab, setActiveTab] = useState('google-calendar');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Estados das configurações
  const [googleCalendar, setGoogleCalendar] = useState({ clientId: '', clientSecret: '', redirectUri: '' });
  const [database, setDatabase] = useState({ host: '', port: '', user: '', password: '', dbName: '' });
  const [payments, setPayments] = useState({ provider: 'mercadopago', publicKey: '', accessToken: '' });
  const [notifications, setNotifications] = useState({ whatsappToken: '', smtpHost: '', smtpPort: '', smtpUser: '', smtpPass: '' });
  const [general, setGeneral] = useState({ businessName: 'Barbearia Premium', timezone: 'America/Sao_Paulo', currency: 'BRL' });

  // Simulação de carregamento
  useEffect(() => {
    // Aqui você buscaria as configurações do backend
    // fetch('/api/settings/portal').then(...)
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async (e: React.FormEvent, category: string) => {
    e.preventDefault();
    // Simulação de salvamento no backend
    console.log(`Salvando configurações para ${category}...`);
    showToast(`Configurações de ${category} salvas com sucesso!`);
  };

  return (
    <div className="container animate-fade-in" style={{ paddingTop: '40px', paddingBottom: '40px' }}>
      
      {/* Header do Portal */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 className="gold-text" style={{ fontSize: '2.5rem', margin: '0 0 10px 0' }}>Portal de Configurações</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Gerencie integrações, banco de dados e credenciais do sistema.</p>
        </div>
        <Link href="/admin">
          <button className="btn-glass" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>&larr; Voltar ao Admin</span>
          </button>
        </Link>
      </div>

      <div style={{ display: 'flex', gap: '30px' }}>
        {/* Sidebar de Navegação */}
        <div className="glass-panel" style={{ width: '280px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px', height: 'fit-content' }}>
          <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Categorias</h3>
          
          <button className={activeTab === 'google-calendar' ? 'btn-primary' : 'btn-glass'} style={{ textAlign: 'left' }} onClick={() => setActiveTab('google-calendar')}>
            📅 Google Agenda
          </button>
          <button className={activeTab === 'database' ? 'btn-primary' : 'btn-glass'} style={{ textAlign: 'left' }} onClick={() => setActiveTab('database')}>
            🗄️ Banco de Dados
          </button>
          <button className={activeTab === 'payments' ? 'btn-primary' : 'btn-glass'} style={{ textAlign: 'left' }} onClick={() => setActiveTab('payments')}>
            💳 Gateway de Pagamentos
          </button>
          <button className={activeTab === 'notifications' ? 'btn-primary' : 'btn-glass'} style={{ textAlign: 'left' }} onClick={() => setActiveTab('notifications')}>
            📱 WhatsApp & Email
          </button>
          <button className={activeTab === 'general' ? 'btn-primary' : 'btn-glass'} style={{ textAlign: 'left' }} onClick={() => setActiveTab('general')}>
            ⚙️ Dados Gerais
          </button>
        </div>

        {/* Área de Conteúdo (Cards) */}
        <div style={{ flex: 1 }}>
          {activeTab === 'google-calendar' && (
            <div className="glass-panel animate-fade-in" style={{ padding: '40px' }}>
              <h2 className="gold-text" style={{ marginTop: 0, marginBottom: '25px', fontSize: '1.8rem' }}>Google Agenda (Calendar API)</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>Configure as credenciais do Google Cloud Console para sincronizar agendamentos em tempo real.</p>
              
              <form onSubmit={(e) => handleSave(e, 'Google Agenda')} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Client ID</label>
                  <input type="text" required value={googleCalendar.clientId} onChange={e => setGoogleCalendar({...googleCalendar, clientId: e.target.value})} placeholder="Ex: 123456789-abcde.apps.googleusercontent.com" style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px', fontSize: '1rem' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Client Secret</label>
                  <input type="password" required value={googleCalendar.clientSecret} onChange={e => setGoogleCalendar({...googleCalendar, clientSecret: e.target.value})} placeholder="••••••••••••••••" style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px', fontSize: '1rem' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Redirect URI</label>
                  <input type="url" required value={googleCalendar.redirectUri} onChange={e => setGoogleCalendar({...googleCalendar, redirectUri: e.target.value})} placeholder="Ex: https://suabarbearia.com/api/auth/callback" style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px', fontSize: '1rem' }} />
                </div>
                
                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn-primary" style={{ padding: '12px 30px', fontSize: '1.1rem' }}>Salvar Credenciais</button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'database' && (
            <div className="glass-panel animate-fade-in" style={{ padding: '40px' }}>
              <h2 className="gold-text" style={{ marginTop: 0, marginBottom: '25px', fontSize: '1.8rem' }}>Conexão com Banco de Dados</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>Atualmente utilizando SQLite (local). Preencha abaixo caso deseje migrar para PostgreSQL ou MySQL externo.</p>
              
              <form onSubmit={(e) => handleSave(e, 'Banco de Dados')} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', gap: '20px' }}>
                  <div style={{ flex: 2 }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Host</label>
                    <input type="text" value={database.host} onChange={e => setDatabase({...database, host: e.target.value})} placeholder="Ex: db.supabasedb.com" style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Porta</label>
                    <input type="text" value={database.port} onChange={e => setDatabase({...database, port: e.target.value})} placeholder="Ex: 5432" style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px' }} />
                  </div>
                </div>
                
                <div style={{ display: 'flex', gap: '20px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Usuário</label>
                    <input type="text" value={database.user} onChange={e => setDatabase({...database, user: e.target.value})} placeholder="postgres" style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Senha</label>
                    <input type="password" value={database.password} onChange={e => setDatabase({...database, password: e.target.value})} placeholder="••••••••" style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px' }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Nome do Banco de Dados</label>
                  <input type="text" value={database.dbName} onChange={e => setDatabase({...database, dbName: e.target.value})} placeholder="Ex: barbearia_prod" style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px' }} />
                </div>
                
                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn-primary" style={{ padding: '12px 30px', fontSize: '1.1rem' }}>Testar e Salvar Conexão</button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="glass-panel animate-fade-in" style={{ padding: '40px' }}>
              <h2 className="gold-text" style={{ marginTop: 0, marginBottom: '25px', fontSize: '1.8rem' }}>Gateway de Pagamentos</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>Configure as chaves do seu provedor de pagamentos para processar mensalidades e serviços.</p>
              
              <form onSubmit={(e) => handleSave(e, 'Pagamentos')} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Provedor Padrão</label>
                  <select value={payments.provider} onChange={e => setPayments({...payments, provider: e.target.value})} style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px', fontSize: '1rem', appearance: 'none' }}>
                    <option value="mercadopago">Mercado Pago</option>
                    <option value="stripe">Stripe</option>
                    <option value="pagseguro">PagSeguro</option>
                  </select>
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Public Key (Chave Pública)</label>
                  <input type="text" value={payments.publicKey} onChange={e => setPayments({...payments, publicKey: e.target.value})} placeholder="Ex: APP_USR-..." style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Access Token (Chave Privada)</label>
                  <input type="password" value={payments.accessToken} onChange={e => setPayments({...payments, accessToken: e.target.value})} placeholder="••••••••••••••••" style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px' }} />
                </div>
                
                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn-primary" style={{ padding: '12px 30px', fontSize: '1.1rem' }}>Salvar Gateway</button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="glass-panel animate-fade-in" style={{ padding: '40px' }}>
              <h2 className="gold-text" style={{ marginTop: 0, marginBottom: '25px', fontSize: '1.8rem' }}>WhatsApp & Email (SMTP)</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>Automatize lembretes de agendamento por WhatsApp e recibos por Email.</p>
              
              <form onSubmit={(e) => handleSave(e, 'Notificações')} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ paddingBottom: '20px', borderBottom: '1px solid var(--border-glass)' }}>
                  <h3 style={{ color: 'var(--text-main)', marginTop: 0 }}>Integração WhatsApp API</h3>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Token de Autenticação (Z-API, Evolution, etc)</label>
                  <input type="password" value={notifications.whatsappToken} onChange={e => setNotifications({...notifications, whatsappToken: e.target.value})} placeholder="Insira seu Bearer Token" style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px' }} />
                </div>

                <div style={{ paddingTop: '10px' }}>
                  <h3 style={{ color: 'var(--text-main)', marginTop: 0 }}>Servidor de Email (SMTP)</h3>
                  <div style={{ display: 'flex', gap: '20px', marginBottom: '15px' }}>
                    <div style={{ flex: 2 }}>
                      <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>SMTP Host</label>
                      <input type="text" value={notifications.smtpHost} onChange={e => setNotifications({...notifications, smtpHost: e.target.value})} placeholder="smtp.gmail.com" style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Porta</label>
                      <input type="text" value={notifications.smtpPort} onChange={e => setNotifications({...notifications, smtpPort: e.target.value})} placeholder="587" style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px' }} />
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '20px' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Usuário / Email</label>
                      <input type="text" value={notifications.smtpUser} onChange={e => setNotifications({...notifications, smtpUser: e.target.value})} placeholder="contato@suabarbearia.com" style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Senha de App</label>
                      <input type="password" value={notifications.smtpPass} onChange={e => setNotifications({...notifications, smtpPass: e.target.value})} placeholder="••••••••" style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px' }} />
                    </div>
                  </div>
                </div>
                
                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn-primary" style={{ padding: '12px 30px', fontSize: '1.1rem' }}>Salvar Canais de Comunicação</button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'general' && (
            <div className="glass-panel animate-fade-in" style={{ padding: '40px' }}>
              <h2 className="gold-text" style={{ marginTop: 0, marginBottom: '25px', fontSize: '1.8rem' }}>Configurações Gerais do Sistema</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>Parâmetros globais que afetam o comportamento geral do sistema.</p>
              
              <form onSubmit={(e) => handleSave(e, 'Geral')} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Nome do Negócio</label>
                  <input type="text" value={general.businessName} onChange={e => setGeneral({...general, businessName: e.target.value})} style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px' }} />
                </div>
                
                <div style={{ display: 'flex', gap: '20px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Fuso Horário (Timezone)</label>
                    <select value={general.timezone} onChange={e => setGeneral({...general, timezone: e.target.value})} style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px', appearance: 'none' }}>
                      <option value="America/Sao_Paulo">América/São Paulo (BRT)</option>
                      <option value="America/Manaus">América/Manaus (AMT)</option>
                      <option value="America/New_York">América/New York (EST)</option>
                      <option value="Europe/Lisbon">Europa/Lisboa (WET)</option>
                    </select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Moeda Padrão</label>
                    <select value={general.currency} onChange={e => setGeneral({...general, currency: e.target.value})} style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid var(--border-glass)', borderRadius: '8px', appearance: 'none' }}>
                      <option value="BRL">Real Brasileiro (R$)</option>
                      <option value="USD">Dólar Americano ($)</option>
                      <option value="EUR">Euro (€)</option>
                    </select>
                  </div>
                </div>
                
                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn-primary" style={{ padding: '12px 30px', fontSize: '1.1rem' }}>Salvar Dados Gerais</button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '30px',
          right: '30px',
          background: toast.type === 'success' ? 'var(--success)' : 'var(--danger)',
          color: '#fff',
          padding: '15px 25px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          zIndex: 1000,
          animation: 'fadeIn 0.3s ease-out',
          fontWeight: 600
        }}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
