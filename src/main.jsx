import React, { useMemo, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Wallet, Plus, Target, ReceiptText, ChartPie, Sparkles, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import './style.css';

const initialData = {
  user: 'Marcos',
  income: 3000,
  balance: 147.9,
  expenses: [
    { id: 1, name: 'Aluguel', amount: 250, category: 'Despesas fixas', paid: true },
    { id: 2, name: 'Academia', amount: 170, category: 'Saúde', paid: true },
    { id: 3, name: 'Internet', amount: 130, category: 'Despesas fixas', paid: true },
    { id: 4, name: 'Telefone', amount: 86, category: 'Despesas fixas', paid: true },
    { id: 5, name: 'YouTube', amount: 54, category: 'Assinaturas', paid: true },
    { id: 6, name: 'Compras', amount: 242, category: 'Alimentação', paid: true },
    { id: 7, name: 'Consórcio', amount: 100, category: 'Dívidas', paid: false }
  ],
  goals: [
    { id: 1, name: 'CNH', current: 300, target: 1800 },
    { id: 2, name: 'Reserva', current: 150, target: 5000 },
    { id: 3, name: 'Apartamento', current: 500, target: 20000 }
  ]
};

const currency = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);

function useLocalData() {
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem('meu-assessor-data');
    return saved ? JSON.parse(saved) : initialData;
  });

  useEffect(() => {
    localStorage.setItem('meu-assessor-data', JSON.stringify(data));
  }, [data]);

  return [data, setData];
}

function App() {
  const [data, setData] = useLocalData();
  const [form, setForm] = useState({ name: '', amount: '', category: 'Alimentação' });
  const [command, setCommand] = useState('');

  const totals = useMemo(() => {
    const totalExpenses = data.expenses.reduce((s, e) => s + Number(e.amount), 0);
    const paid = data.expenses.filter(e => e.paid).reduce((s, e) => s + Number(e.amount), 0);
    const pending = totalExpenses - paid;
    const projected = Number(data.income) - totalExpenses;
    const byCategory = Object.values(data.expenses.reduce((acc, item) => {
      acc[item.category] ||= { name: item.category, value: 0 };
      acc[item.category].value += Number(item.amount);
      return acc;
    }, {}));
    return { totalExpenses, paid, pending, projected, byCategory };
  }, [data]);

  function addExpense(e) {
    e.preventDefault();
    if (!form.name || !form.amount) return;
    setData(prev => ({
      ...prev,
      expenses: [...prev.expenses, { id: Date.now(), name: form.name, amount: Number(form.amount), category: form.category, paid: false }]
    }));
    setForm({ name: '', amount: '', category: 'Alimentação' });
  }

  function togglePaid(id) {
    setData(prev => ({ ...prev, expenses: prev.expenses.map(e => e.id === id ? { ...e, paid: !e.paid } : e) }));
  }

  function removeExpense(id) {
    setData(prev => ({ ...prev, expenses: prev.expenses.filter(e => e.id !== id) }));
  }

  function runCommand() {
    const text = command.toLowerCase().trim();
    if (!text) return;
    const found = data.expenses.find(e => text.includes(e.name.toLowerCase()));
    if (text.includes('paguei') && found) togglePaid(found.id);
    setCommand('');
  }

  const insight = totals.projected < 0
    ? `Atenção: se manter esse mês assim, vai faltar ${currency(Math.abs(totals.projected))}.` 
    : `Boa: sua sobra prevista é ${currency(totals.projected)}. Dá para direcionar parte disso para uma meta.`;

  return <main className="app">
    <section className="hero">
      <div>
        <p className="eyebrow">Meu Assessor</p>
        <h1>Olá, {data.user}</h1>
        <p className="muted">Seu controle financeiro no celular, sem custo e sem banco conectado.</p>
      </div>
      <div className="orb"><Wallet size={32} /></div>
    </section>

    <section className="grid cards-top">
      <Card title="Receita do mês" value={currency(data.income)} icon={<Wallet />} />
      <Card title="Saídas" value={currency(totals.totalExpenses)} icon={<ReceiptText />} />
      <Card title="Pendentes" value={currency(totals.pending)} icon={<Circle />} />
      <Card title="Sobra prevista" value={currency(totals.projected)} icon={<Sparkles />} highlight />
    </section>

    <section className="panel ai">
      <div><Sparkles size={20}/><strong>Assistente rápido</strong></div>
      <p>{insight}</p>
      <div className="command">
        <input value={command} onChange={e => setCommand(e.target.value)} placeholder="Ex: paguei consórcio" />
        <button onClick={runCommand}>Aplicar</button>
      </div>
    </section>

    <section className="panel">
      <div className="section-title"><ChartPie /><h2>Gastos por categoria</h2></div>
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={totals.byCategory} dataKey="value" nameKey="name" innerRadius={58} outerRadius={90} paddingAngle={4}>
              {totals.byCategory.map((_, i) => <Cell key={i} fill={["#22c55e", "#38bdf8", "#a78bfa", "#f97316", "#f43f5e", "#eab308"][i % 6]} />)}
            </Pie>
            <Tooltip formatter={v => currency(v)} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="category-list">
        {totals.byCategory.map(cat => <div className="category" key={cat.name}><span>{cat.name}</span><strong>{currency(cat.value)}</strong></div>)}
      </div>
    </section>

    <section className="panel">
      <div className="section-title"><Plus /><h2>Novo gasto</h2></div>
      <form className="form" onSubmit={addExpense}>
        <input placeholder="Nome" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
        <input placeholder="Valor" type="number" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
        <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
          <option>Alimentação</option><option>Transporte</option><option>Despesas fixas</option><option>Assinaturas</option><option>Saúde</option><option>Lazer</option><option>Dívidas</option><option>Outros</option>
        </select>
        <button>Adicionar</button>
      </form>
    </section>

    <section className="panel">
      <div className="section-title"><ReceiptText /><h2>Contas</h2></div>
      <div className="expenses">
        {data.expenses.map(item => <div className="expense" key={item.id}>
          <button className="ghost" onClick={() => togglePaid(item.id)}>{item.paid ? <CheckCircle2 /> : <Circle />}</button>
          <div><strong>{item.name}</strong><span>{item.category}</span></div>
          <b>{currency(item.amount)}</b>
          <button className="ghost danger" onClick={() => removeExpense(item.id)}><Trash2 /></button>
        </div>)}
      </div>
    </section>

    <section className="panel">
      <div className="section-title"><Target /><h2>Metas</h2></div>
      {data.goals.map(goal => {
        const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
        return <div className="goal" key={goal.id}>
          <div><strong>{goal.name}</strong><span>{currency(goal.current)} de {currency(goal.target)}</span></div>
          <div className="bar"><i style={{ width: `${pct}%` }} /></div>
          <small>{pct}%</small>
        </div>
      })}
    </section>
  </main>;
}

function Card({ title, value, icon, highlight }) {
  return <div className={`card ${highlight ? 'highlight' : ''}`}>
    <div className="icon">{icon}</div>
    <span>{title}</span>
    <strong>{value}</strong>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
