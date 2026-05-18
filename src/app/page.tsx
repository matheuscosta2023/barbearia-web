'use client';

import { useState, useEffect } from 'react';

export default function Home() {
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/services').then(res => res.json()).then(data => {
      if (Array.isArray(data)) setServices(data);
    }).catch(console.error);
  }, []);

  const fetchSlots = async (selectedDate: string) => {
    setDate(selectedDate);
    setSelectedSlot('');
    if (!selectedDate) {
      setSlots([]);
      return;
    }
    try {
      const res = await fetch(`/api/calendar?date=${selectedDate}`);
      const data = await res.json();
      setSlots(data.slots || []);
    } catch (e) {
      console.error(e);
      setSlots([]);
    }
  };

  const handleBooking = async () => {
    if (!customerName || !customerPhone || !selectedSlot) return alert('Preencha todos os campos!');
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          time: selectedSlot,
          customerName,
          customerPhone,
          serviceId: selectedService.id
        })
      });
      const data = await res.json();
      if (data.success) {
        alert('Agendamento realizado com sucesso!');
        setStep(1);
        setDate('');
        setSelectedSlot('');
        setCustomerName('');
        setCustomerPhone('');
      } else {
        alert('Erro ao agendar: ' + data.error);
      }
    } catch (e) {
      console.error(e);
      alert('Falha na comunicação com o servidor.');
    }
    setIsSubmitting(false);
  };

  return (
    <div style={{ padding: '60px 0', textAlign: 'center' }}>
      <div className="animate-fade-in">
        <h1 style={{ fontSize: '3rem', margin: '0 0 20px 0' }}>
          Onde o clássico encontra a <span className="gold-text">perfeição</span>.
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto 40px auto' }}>
          Experimente o melhor cuidado com sua barba e cabelo. Agende agora seu horário e sinta a experiência de um serviço verdadeiramente premium.
        </p>
        
        {step === 1 && (
          <button onClick={() => setStep(2)} className="btn-primary" style={{ fontSize: '1.2rem', padding: '15px 40px' }}>
            AGENDAR AGORA
          </button>
        )}
      </div>

      {step === 2 && (
        <div className="glass-panel animate-fade-in" style={{ marginTop: '50px', padding: '40px', textAlign: 'left', maxWidth: '800px', margin: '50px auto' }}>
          <h2 className="gold-text" style={{ marginTop: 0 }}>Passo 1: Escolha o Serviço</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '30px' }}>
            {services.map(service => (
              <div 
                key={service.id} 
                className="glass-panel" 
                style={{ 
                  padding: '20px', 
                  cursor: 'pointer', 
                  border: selectedService?.id === service.id ? '2px solid var(--gold)' : '1px solid var(--border-glass)'
                }}
                onClick={() => setSelectedService(service)}
              >
                <h3 style={{ margin: '0 0 10px 0', color: 'var(--text-main)' }}>{service.name}</h3>
                <p style={{ margin: '0 0 15px 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{service.description}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="gold-text" style={{ fontWeight: 600 }}>R$ {service.price.toFixed(2)}</span>
                  <span style={{ fontSize: '0.8rem', color: '#888' }}>{service.duration} min</span>
                </div>
              </div>
            ))}
          </div>
          
          <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'space-between' }}>
            <button className="btn-glass" onClick={() => setStep(1)}>Voltar</button>
            <button 
              className="btn-primary" 
              disabled={!selectedService}
              style={{ opacity: selectedService ? 1 : 0.5 }}
              onClick={() => setStep(3)}
            >
              Continuar
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="glass-panel animate-fade-in" style={{ marginTop: '50px', padding: '40px', textAlign: 'left', maxWidth: '800px', margin: '50px auto' }}>
          <h2 className="gold-text" style={{ marginTop: 0 }}>Passo 2: Data e Horário</h2>
          
          <div style={{ marginTop: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Selecione a Data</label>
            <input 
              type="date" 
              value={date} 
              onChange={e => fetchSlots(e.target.value)}
              style={{ padding: '10px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '4px' }} 
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          {date && (
            <div style={{ marginTop: '30px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Horários Disponíveis</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {slots.length > 0 ? slots.map(slot => (
                  <button 
                    key={slot} 
                    className={selectedSlot === slot ? 'btn-primary' : 'btn-glass'}
                    onClick={() => setSelectedSlot(slot)}
                    style={{ padding: '10px 20px', flex: '1 1 calc(25% - 10px)', textAlign: 'center' }}
                  >
                    {slot}
                  </button>
                )) : <p style={{ color: 'var(--danger)' }}>Nenhum horário disponível para esta data.</p>}
              </div>
            </div>
          )}

          {selectedSlot && (
            <div style={{ marginTop: '30px', display: 'flex', gap: '15px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Seu Nome</label>
                <input required value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="João Silva" style={{ width: '100%', padding: '10px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '4px' }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>WhatsApp</label>
                <input required value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="(11) 99999-9999" style={{ width: '100%', padding: '10px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '4px' }} />
              </div>
            </div>
          )}

          <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'space-between' }}>
            <button className="btn-glass" onClick={() => setStep(2)}>Voltar</button>
            <button 
              className="btn-primary" 
              disabled={!selectedSlot || !customerName || !customerPhone || isSubmitting}
              style={{ opacity: (!selectedSlot || !customerName || !customerPhone) ? 0.5 : 1 }}
              onClick={handleBooking}
            >
              {isSubmitting ? 'Confirmando...' : 'Confirmar Agendamento'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
