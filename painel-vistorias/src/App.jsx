import { useState, useEffect } from 'react'

const API_URL = 'http://127.0.0.1:8000';

function App() {
  // ==========================================
  // SISTEMA DE AUTENTICAÇÃO
  // ==========================================
  const [usuarioAtual, setUsuarioAtual] = useState(localStorage.getItem('fiscal_logado') || '')
  const [authMode, setAuthMode] = useState('login')
  const [formData, setFormData] = useState({ username: '', password: '' })
  const [authError, setAuthError] = useState('') 
  
  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError(''); 
    
    const endpoint = authMode === 'login' ? '/login' : '/register';
    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (res.ok) {
        if (authMode === 'login') {
          localStorage.setItem('fiscal_logado', data.username);
          setUsuarioAtual(data.username);
        } else {
          alert("Fiscal cadastrado com sucesso! Agora você pode fazer o login.");
          setAuthMode('login');
          setFormData({ username: '', password: '' });
        }
      } else { 
        setAuthError(data.detail || "Erro ao processar a requisição."); 
      }
    } catch { 
      setAuthError("Erro de conexão. O servidor Python está rodando?"); 
    }
  };

  const fazerLogout = () => {
    localStorage.removeItem('fiscal_logado');
    setUsuarioAtual('');
    setFormData({ username: '', password: '' });
  }

  // --- ESTADOS DO SISTEMA ---
  const [vistorias, setVistorias] = useState([])
  const [vistoriaEmEdicao, setVistoriaEmEdicao] = useState(null)
  const [vistoriaParaNotificar, setVistoriaParaNotificar] = useState(null)
  const [vistoriaParaAutuar, setVistoriaParaAutuar] = useState(null)
  
  // ESTADOS DE TRAMITAÇÃO
  const [vistoriaParaEncaminhar, setVistoriaParaEncaminhar] = useState(null)
  const [setorDestino, setSetorDestino] = useState('Protocolo')

  const [modalNovaAberto, setModalNovaAberto] = useState(false)
  
  const [novaVistoria, setNovaVistoria] = useState({ endereco_obra: '', fiscal_responsavel: '', solicitante: '', denunciado: '', categoria: 'Águas Pluviais', motivo_vistoria: '' })
  const [novaNotificacao, setNovaNotificacao] = useState({ prazo_concedido_dias: 15, observacao_fiscal: '' })
  const [novoAuto, setNovoAuto] = useState({ numero_auto: '', tipo_codigo: 'Posturas (004/95)', artigo_infringido: '' })
  
  const [termoBusca, setTermoBusca] = useState('')
  const [buscaCategoria, setBuscaCategoria] = useState('')

  const categoriasPossiveis = ["Águas Pluviais", "Água Servida (Esgoto)", "Perturbação do Sossego", "Obras Irregulares/Sem Alvará", "Limpeza de Terreno/Entulho", "Obstrução de Passeio", "Maus Tratos a Animais", "Outros"];
  const setoresPossiveis = ["Protocolo", "Obras", "Meio Ambiente", "Engenharia", "Gabinete", "Fazenda", "Jurídico", "🔙 Retornar p/ Fiscalização"];

  const carregarVistorias = () => {
    if (!usuarioAtual) return;
    fetch(`${API_URL}/vistorias`)
      .then(res => res.json())
      .then(dados => {
        if (Array.isArray(dados)) {
          setVistorias(dados);
        } else {
          console.error("Erro do Backend:", dados);
          setVistorias([]); 
        }
      })
      .catch(() => setVistorias([]));
  }

  useEffect(() => { carregarVistorias() }, [usuarioAtual])

  const vistoriasArraySeguras = Array.isArray(vistorias) ? vistorias : [];
  
  const vistoriasFiltradas = vistoriasArraySeguras.filter(v => {
    const texto = `${v.motivo_vistoria || ''} ${v.endereco_obra || ''} ${v.denunciado || ''} ${v.solicitante || ''}`.toLowerCase();
    const termo = (termoBusca || '').toLowerCase();
    const bateuCat = buscaCategoria === '' || v.categoria === buscaCategoria;
    
    if (termo !== '') return texto.includes(termo) && bateuCat;
    return v.fiscal_responsavel?.toLowerCase() === (usuarioAtual || '').toLowerCase() && bateuCat;
  });

  const totalProcessos = vistoriasFiltradas.length;
  const totalNotificados = vistoriasFiltradas.filter(v => (v.status || '').includes('Notificado')).length;
  const totalAutuados = vistoriasFiltradas.filter(v => v.auto_infracao).length;
  const totalTramitados = vistoriasFiltradas.filter(v => (v.status || '').includes('Setor') || (v.status || '').includes('Jurídica')).length;

  const formatarData = (dataStr) => {
    if (!dataStr) return '';
    if (dataStr.includes('-')) {
      const [ano, mes, dia] = dataStr.split('-');
      return `${dia}/${mes}/${ano}`;
    }
    return dataStr;
  };

  const salvarNovaVistoria = async () => {
    try {
      const res = await fetch(`${API_URL}/vistorias`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...novaVistoria, fiscal_responsavel: usuarioAtual })
      });
      if (res.ok) { setModalNovaAberto(false); carregarVistorias(); }
    } catch { alert("Erro de conexão."); }
  }

  const handleDeletar = async (id) => {
    if (window.confirm("Apagar definitivamente este processo?")) {
      await fetch(`${API_URL}/vistorias/${id}`, { method: 'DELETE' });
      carregarVistorias();
    }
  }

  const salvarNotificacao = () => {
    fetch(`${API_URL}/vistorias/${vistoriaParaNotificar.id}/notificacoes`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...novaNotificacao, prazo_concedido_dias: parseInt(novaNotificacao.prazo_concedido_dias) })
    }).then(() => { setVistoriaParaNotificar(null); carregarVistorias(); });
  }

  const salvarAuto = () => {
    fetch(`${API_URL}/vistorias/${vistoriaParaAutuar.id}/autos`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(novoAuto)
    }).then(() => { setVistoriaParaAutuar(null); carregarVistorias(); });
  }

  const salvarEdicao = async () => {
    try { const res = await fetch(`${API_URL}/vistorias/${vistoriaEmEdicao.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(vistoriaEmEdicao) }); if (res.ok) { setVistoriaEmEdicao(null); carregarVistorias(); } } catch (err) { alert("Erro de conexão."); }
  }

  const salvarEncaminhamento = () => {
    fetch(`${API_URL}/vistorias/${vistoriaParaEncaminhar.id}/encaminhar`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ setor_destino: setorDestino })
    }).then(() => { setVistoriaParaEncaminhar(null); carregarVistorias(); });
  }

  const getBadgeClass = (status) => {
    const s = status || '';
    if (s.includes('Setor') || s.includes('Jurídica')) return 'badge-dark'
    if (s.includes('Defesa') || s.includes('Vencido')) return 'badge-danger'
    if (s.includes('Notificado')) return 'badge-warning'
    return 'badge-info'
  }

  const getIconeCategoria = (cat) => {
    const icones = { "Águas Pluviais": "🌧️", "Água Servida (Esgoto)": "🚱", "Perturbação do Sossego": "🔊", "Obras Irregulares/Sem Alvará": "🏗️", "Limpeza de Terreno/Entulho": "🧹", "Obstrução de Passeio": "🚧", "Maus Tratos a Animais": "🐕" };
    return icones[cat] || "📄";
  }

  // ==========================================
  // TELA DE LOGIN 
  // ==========================================
  if (!usuarioAtual) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f1f5f9', fontFamily: '"Inter", sans-serif' }}>
        <style>{`
          .login-input { width: 100%; padding: 14px 16px; border-radius: 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; color: #0f172a; font-size: 1rem; box-sizing: border-box; transition: all 0.2s ease; }
          .login-input:focus { background-color: #ffffff; border-color: #2563eb; outline: none; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15); }
        `}</style>
        
        <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', textAlign: 'center', maxWidth: '400px', width: '100%' }}>
          <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🏛️</div>
          <h1 style={{ color: '#0f172a', fontSize: '1.5rem', marginBottom: '8px' }}>Prefeitura Municipal</h1>
          <p style={{ color: '#64748b', marginBottom: '25px' }}>{authMode === 'login' ? 'Acesso ao Sistema de Fiscalização' : 'Cadastro de Novo Fiscal'}</p>
          
          {authError && (
            <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem', fontWeight: 'bold', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: '8px', textAlign: 'left' }}>
              ⚠️ {authError}
            </div>
          )}

          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <input className="login-input" type="text" placeholder="Nome de usuário" required value={formData.username} onChange={e => { setFormData({...formData, username: e.target.value}); setAuthError(''); }} />
            <input className="login-input" type="password" placeholder="Senha" required value={formData.password} onChange={e => { setFormData({...formData, password: e.target.value}); setAuthError(''); }} />
            <button type="submit" style={{ padding: '14px', borderRadius: '8px', backgroundColor: '#2563eb', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer', fontSize: '1rem', transition: 'background-color 0.2s' }} onMouseOver={e => e.target.style.backgroundColor = '#1d4ed8'} onMouseOut={e => e.target.style.backgroundColor = '#2563eb'}>
              {authMode === 'login' ? 'Entrar no Sistema' : 'Cadastrar Perfil'}
            </button>
          </form>
          
          <button onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); setFormData({username: '', password: ''}); }} style={{ marginTop: '20px', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600' }} onMouseOver={e => e.target.style.color = '#2563eb'} onMouseOut={e => e.target.style.color = '#64748b'}>
            {authMode === 'login' ? 'Precisa de acesso? Cadastre-se' : 'Já tem um perfil? Faça login'}
          </button>
        </div>
      </div>
    )
  }

  // ==========================================
  // TELA PRINCIPAL
  // ==========================================
  return (
    <div className="app-container">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        :root { --primary: #2563eb; --success: #10b981; --warning: #f59e0b; --danger: #ef4444; --dark: #0f172a; --gray-dark: #475569; --gray-light: #cbd5e1; --bg: #f1f5f9; }
        body { margin: 0; background-color: var(--bg); font-family: 'Inter', sans-serif; color: var(--dark); }
        .app-container { max-width: 1400px; margin: 0 auto; padding: 20px 20px 40px; }
        
        .header-top { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 20px; margin-bottom: 30px; }
        .page-title { font-size: 2rem; font-weight: 800; color: var(--dark); margin: 0 0 4px 0; letter-spacing: -0.02em; }
        .page-subtitle { color: var(--gray-dark); font-size: 1rem; margin: 0; }
        
        .user-badge { display: flex; align-items: center; gap: 12px; background: white; padding: 8px 16px; border-radius: 99px; border: 1px solid #e2e8f0; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
        .btn-logout { background: transparent; border: none; color: var(--danger); font-weight: bold; cursor: pointer; font-size: 0.85rem; padding: 4px 8px; border-radius: 4px; transition: background 0.2s; }
        .btn-logout:hover { background: #fee2e2; }

        .dash-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 24px; }
        .dash-card { background: white; border-radius: 12px; padding: 16px; border: 1px solid #e2e8f0; display: flex; flex-direction: column; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
        .dash-title { font-size: 0.8rem; font-weight: 700; text-transform: uppercase; color: var(--gray-dark); margin-bottom: 6px; }
        .dash-value { font-size: 1.8rem; font-weight: 800; color: var(--dark); }
        
        .card { background: white; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.04); border: 1px solid #e2e8f0; padding: 24px; margin-bottom: 24px; }
        .card-table { padding: 0; overflow: hidden; }
        
        .form-group { margin-bottom: 16px; }
        .form-label { display: block; font-size: 0.85rem; font-weight: 600; color: var(--gray-dark); margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.05em; }
        
        .form-control { 
          width: 100%; padding: 12px 16px; border-radius: 8px; border: 1px solid var(--gray-light); 
          background-color: #f8fafc; color: #0f172a; font-size: 0.95rem; font-family: 'Inter', sans-serif; 
          transition: all 0.2s; box-sizing: border-box; 
        }
        .form-control::placeholder { color: #94a3b8; opacity: 1; }
        .form-control:focus { outline: none; background-color: #ffffff; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15); }
        .form-control:disabled { background-color: #e2e8f0; color: #64748b; cursor: not-allowed; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        
        .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 18px; border-radius: 8px; font-weight: 600; font-size: 0.9rem; border: none; cursor: pointer; transition: all 0.2s; font-family: 'Inter', sans-serif; }
        .btn:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        .btn-primary { background: var(--primary); color: white; }
        .btn-success { background: var(--success); color: white; }
        .btn-warning { background: var(--warning); color: white; }
        .btn-danger { background: var(--danger); color: white; }
        .btn-outline { background: white; border: 1px solid var(--gray-light); color: var(--gray-dark); }
        .btn-icon { padding: 8px; border-radius: 6px; }
        
        table { width: 100%; border-collapse: collapse; text-align: left; min-width: 1000px; }
        th { padding: 16px 20px; background: #f8fafc; color: var(--gray-dark); font-size: 0.8rem; font-weight: 700; text-transform: uppercase; border-bottom: 2px solid #e2e8f0; }
        td { padding: 20px; border-bottom: 1px solid #f1f5f9; vertical-align: top; }
        tr:hover td { background-color: #fcfcfc; }
        
        .badge { padding: 6px 12px; border-radius: 999px; font-size: 0.85em; font-weight: 700; display: inline-flex; align-items: center; white-space: nowrap; }
        .badge-info { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
        .badge-warning { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
        .badge-danger { background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; }
        .badge-dark { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; }
        
        .tag-categoria { background: #f1f5f9; color: var(--gray-dark); padding: 4px 10px; border-radius: 6px; font-size: 0.8rem; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; margin-top: 8px; border: 1px solid #e2e8f0; }
        
        .auto-card { background: #fff1f2; border: 1px solid #fecdd3; padding: 12px; border-radius: 8px; position: relative; overflow: hidden; }
        .auto-card::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--danger); }
        .auto-card-title { color: #9f1239; font-weight: 800; font-size: 0.9rem; margin-bottom: 4px; }
        
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(4px); display: flex; justify-content: center; align-items: center; z-index: 1000; animation: fadeIn 0.2s ease-out; padding: 20px; }
        .modal-content { background: white; padding: 32px; border-radius: 16px; width: 100%; max-width: 600px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); animation: slideUp 0.3s ease-out; max-height: 90vh; overflow-y: auto; }
        .modal-header { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; border-bottom: 1px solid #e2e8f0; padding-bottom: 16px; }
        .modal-title { font-size: 1.5rem; font-weight: 800; margin: 0; }
        .modal-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 32px; }

        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      {/* BARRA SUPERIOR DE USUÁRIO */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
        <div className="user-badge">
          <span style={{ fontSize: '0.9rem', color: 'var(--gray-dark)' }}>👤 Fiscal: <strong>{usuarioAtual}</strong></span>
          <button className="btn-logout" onClick={fazerLogout}>Sair do Sistema</button>
        </div>
      </div>

      <header className="header-top">
        <div>
          <h1 className="page-title">🏛️ Sistema de Obras e Posturas</h1>
          <p className="page-subtitle">Seu painel de fiscalização pessoal.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-success" onClick={() => { setNovaVistoria({ endereco_obra: '', fiscal_responsavel: usuarioAtual, solicitante: '', denunciado: '', categoria: 'Águas Pluviais', motivo_vistoria: '' }); setModalNovaAberto(true); }}>
            ➕ Nova Vistoria
          </button>
        </div>
      </header>

      {/* DASHBOARD INDICADORES */}
      <div className="dash-grid">
        <div className="dash-card" style={{ borderTop: '4px solid var(--primary)' }}>
          <div className="dash-title">Meus Processos Ativos</div>
          <div className="dash-value" style={{ color: 'var(--primary)' }}>{totalProcessos}</div>
        </div>
        <div className="dash-card" style={{ borderTop: '4px solid var(--warning)' }}>
          <div className="dash-title">Aguardando Prazo</div>
          <div className="dash-value" style={{ color: 'var(--warning)' }}>{totalNotificados}</div>
        </div>
        <div className="dash-card" style={{ borderTop: '4px solid var(--danger)' }}>
          <div className="dash-title">Autos Aguardando Defesa</div>
          <div className="dash-value" style={{ color: 'var(--danger)' }}>{totalAutuados}</div>
        </div>
        <div className="dash-card" style={{ borderTop: '4px solid var(--dark)' }}>
          <div className="dash-title">Em Outros Setores</div>
          <div className="dash-value" style={{ color: 'var(--dark)' }}>{totalTramitados}</div>
        </div>
      </div>

      {/* FILTROS E BUSCA GLOBAL */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', color: '#475569' }}>
          <h3 style={{ margin: 0, fontSize: '1rem' }}>🔍 Localizar Processos</h3>
        </div>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ flex: '2 1 300px' }}>
            <label className="form-label">Busca Global (Endereço, Solicitante, Denunciado)</label>
            <input className="form-control" type="text" placeholder="Digite para buscar na base geral da prefeitura..." value={termoBusca} onChange={(e) => setTermoBusca(e.target.value)} />
            {termoBusca !== '' && <span style={{ fontSize: '0.75rem', color: 'var(--warning)', fontWeight: 'bold', marginTop: '4px', display: 'block' }}>⚠️ Exibindo resultados de todos os fiscais.</span>}
          </div>
          <div style={{ flex: '1 1 250px' }}>
            <label className="form-label">Natureza da Infração</label>
            <select className="form-control" value={buscaCategoria} onChange={(e) => setBuscaCategoria(e.target.value)}>
              <option value="">🎯 Todas as Naturezas</option>
              {categoriasPossiveis.map(cat => <option key={cat} value={cat}>{getIconeCategoria(cat)} {cat}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="card card-table">
        <table>
          <thead>
            <tr>
              <th style={{ width: '30%' }}>Processo & Localidade</th>
              <th style={{ width: '20%' }}>Partes Envolvidas</th>
              <th style={{ width: '15%' }}>Status Atual</th>
              <th style={{ width: '20%' }}>Trâmite Legal</th>
              <th style={{ width: '15%', textAlign: 'center' }}>Gerenciar</th>
            </tr>
          </thead>
          <tbody>
            {vistoriasFiltradas.length === 0 ? (
              <tr><td colSpan="5" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>Nenhum processo em andamento encontrado.</td></tr>
            ) : (
              vistoriasFiltradas.map(v => (
                <tr key={v.id}>
                  <td>
                    <div style={{ fontWeight: '800', color: 'var(--dark)', fontSize: '1.05rem', marginBottom: '4px' }}>
                      <span style={{ color: 'var(--primary)' }}>#{v.id}</span> - {v.endereco_obra || '-'}
                    </div>
                    <div className="tag-categoria">{getIconeCategoria(v.categoria)} {v.categoria || 'Não definida'}</div>
                    <div style={{ color: 'var(--gray-dark)', fontSize: '0.85rem', marginTop: '10px', lineHeight: '1.4' }}>
                      <strong>Motivo:</strong> {v.motivo_vistoria || '-'}
                    </div>
                  </td>
                  
                  <td style={{ fontSize: '0.85rem', lineHeight: '1.6' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{color: 'var(--gray-light)'}}>👤</span> <span style={{color: 'var(--gray-dark)'}}>Fiscal:</span> <strong>{v.fiscal_responsavel || '-'}</strong></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{color: 'var(--gray-light)'}}>🎯</span> <span style={{color: 'var(--gray-dark)'}}>Alvo:</span> <strong style={{color: 'var(--danger)'}}>{v.denunciado || '-'}</strong></div>
                    {v.solicitante && <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{color: 'var(--gray-light)'}}>🗣️</span> <span style={{color: 'var(--gray-dark)'}}>Solicitou:</span> {v.solicitante}</div>}
                  </td>
                  
                  <td><span className={`badge ${getBadgeClass(v.status)}`}>{v.status || 'Indefinido'}</span></td>

                  <td>
                    {(v.status || '').includes('Setor') || (v.status || '').includes('Jurídica') ? (
                      <div className="auto-card" style={{ backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }}>
                        <div className="auto-card-title" style={{ color: '#334155' }}>📤 Em Tramitação</div>
                        <div style={{ color: '#475569', fontSize: '0.8rem' }}><strong>Enviado em:</strong> {formatarData(v.data_tramitacao) || 'Data não registrada'}</div>
                      </div>
                    ) : v.auto_infracao ? (
                      <div className="auto-card">
                        <div className="auto-card-title">⚖️ Auto Nº {v.auto_infracao.numero_auto || '-'}</div>
                        <div style={{ color: '#be123c', fontSize: '0.8rem', marginBottom: '2px' }}><strong>Legislação:</strong> {v.auto_infracao.tipo_codigo || '-'}</div>
                        <div style={{ color: '#e11d48', fontSize: '0.8rem' }}><strong>Defesa até:</strong> {formatarData(v.auto_infracao.data_limite_justificativa) || v.auto_infracao.data_limite_justificativa || '-'}</div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {v.notificacoes && v.notificacoes.length > 0 ? (
                          v.notificacoes.map(n => {
                            const ano = n.data_emissao ? n.data_emissao.split('-')[0] : new Date().getFullYear();
                            const numeroFormatado = String(n.numero_tentativa).padStart(2, '0');
                            return (
                              <div key={n.id} style={{ fontSize: '0.85rem', color: 'var(--gray-dark)', backgroundColor: '#f8fafc', padding: '8px 12px', borderRadius: '6px', borderLeft: '3px solid var(--warning)' }}>
                                <strong>Notif. {numeroFormatado}/{ano}</strong>
                                <div style={{ fontSize: '0.75rem', marginTop: '4px', color: '#64748b' }}>
                                  Vencimento: {formatarData(n.data_vencimento)}
                                </div>
                              </div>
                            )
                          })
                        ) : (
                          <div style={{ color: 'var(--gray-dark)', fontStyle: 'italic', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            0 notificações ativas.
                          </div>
                        )}
                      </div>
                    )}
                  </td>

                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                      
                      {v.fiscal_responsavel === usuarioAtual ? (
                        <>
                          {!v.auto_infracao && (
                            <>
                              <button onClick={() => { setVistoriaParaNotificar(v); setNovaNotificacao({ prazo_concedido_dias: 15, observacao_fiscal: '' }) }} className="btn btn-warning btn-icon" title="Emitir Notificação">⚠️</button>
                              <button onClick={() => { setVistoriaParaAutuar(v); setNovoAuto({ numero_auto: '', tipo_codigo: 'Posturas (004/95)', artigo_infringido: '' }) }} className="btn btn-danger btn-icon" title="Lavrar Auto de Infração">🚨</button>
                            </>
                          )}

                          <button onClick={() => { setVistoriaParaEncaminhar(v); setSetorDestino('Protocolo'); }} className="btn btn-icon" style={{backgroundColor: 'var(--dark)', color: 'white'}} title="Encaminhar a Outro Setor">📤</button>

                          <button onClick={() => setVistoriaEmEdicao(v)} className="btn btn-primary btn-icon" title="Editar Processo">✏️</button>
                          <button onClick={() => handleDeletar(v.id)} className="btn btn-outline btn-icon" title="Apagar Processo">🗑️</button>
                        </>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic', fontWeight: 'bold' }}>🔒 Acesso Restrito</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL: NOVA VISTORIA & EDIÇÃO */}
      {(modalNovaAberto || vistoriaEmEdicao) && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title" style={{ color: modalNovaAberto ? 'var(--success)' : 'var(--primary)' }}>
                {modalNovaAberto ? '➕ Abrir Nova Vistoria' : `✏️ Editar Processo #${vistoriaEmEdicao?.id}`}
              </h2>
            </div>
            
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Fiscal Responsável</label>
                <input type="text" name="fiscal_responsavel" className="form-control" value={modalNovaAberto ? novaVistoria.fiscal_responsavel : vistoriaEmEdicao.fiscal_responsavel} disabled />
              </div>
              <div className="form-group"><label className="form-label">Solicitante (Opcional)</label><input type="text" name="solicitante" className="form-control" placeholder="De Ofício" value={modalNovaAberto ? novaVistoria.solicitante : vistoriaEmEdicao.solicitante} onChange={e => modalNovaAberto ? setNovaVistoria({...novaVistoria, solicitante: e.target.value}) : setVistoriaEmEdicao({...vistoriaEmEdicao, solicitante: e.target.value})} /></div>
            </div>
            
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Denunciado / Alvo</label><input type="text" name="denunciado" className="form-control" value={modalNovaAberto ? novaVistoria.denunciado : vistoriaEmEdicao.denunciado} onChange={e => modalNovaAberto ? setNovaVistoria({...novaVistoria, denunciado: e.target.value}) : setVistoriaEmEdicao({...vistoriaEmEdicao, denunciado: e.target.value})} /></div>
              <div className="form-group">
                <label className="form-label">Natureza da Infração</label>
                <select name="categoria" className="form-control" value={modalNovaAberto ? novaVistoria.categoria : vistoriaEmEdicao.categoria} onChange={e => modalNovaAberto ? setNovaVistoria({...novaVistoria, categoria: e.target.value}) : setVistoriaEmEdicao({...vistoriaEmEdicao, categoria: e.target.value})}>
                  {categoriasPossiveis.map(cat => <option key={cat} value={cat}>{getIconeCategoria(cat)} {cat}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group"><label className="form-label">Endereço da Obra/Ocorrência</label><input type="text" name="endereco_obra" className="form-control" value={modalNovaAberto ? novaVistoria.endereco_obra : vistoriaEmEdicao.endereco_obra} onChange={e => modalNovaAberto ? setNovaVistoria({...novaVistoria, endereco_obra: e.target.value}) : setVistoriaEmEdicao({...vistoriaEmEdicao, endereco_obra: e.target.value})} /></div>
            <div className="form-group"><label className="form-label">Detalhes da Fiscalização</label><textarea name="motivo_vistoria" className="form-control" rows="3" value={modalNovaAberto ? novaVistoria.motivo_vistoria : vistoriaEmEdicao.motivo_vistoria} onChange={e => modalNovaAberto ? setNovaVistoria({...novaVistoria, motivo_vistoria: e.target.value}) : setVistoriaEmEdicao({...vistoriaEmEdicao, motivo_vistoria: e.target.value})} placeholder="Descreva os detalhes..." /></div>
            
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => modalNovaAberto ? setModalNovaAberto(false) : setVistoriaEmEdicao(null)}>Cancelar</button>
              <button className="btn btn-primary" onClick={modalNovaAberto ? salvarNovaVistoria : salvarEdicao}>Salvar Dados</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NOTIFICAÇÃO */}
      {vistoriaParaNotificar && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '450px' }}>
            <div className="modal-header"><h2 className="modal-title" style={{ color: 'var(--warning)' }}>⚠️ Emitir Notificação</h2></div>
            <div className="form-group"><label className="form-label">Prazo Concedido (em Dias)</label><input type="number" name="prazo_concedido_dias" className="form-control" value={novaNotificacao.prazo_concedido_dias} onChange={e => setNovaNotificacao({...novaNotificacao, prazo_concedido_dias: e.target.value})} /></div>
            <div className="form-group"><label className="form-label">Observação Fiscal (Opcional)</label><textarea name="observacao_fiscal" className="form-control" rows="3" value={novaNotificacao.observacao_fiscal} onChange={e => setNovaNotificacao({...novaNotificacao, observacao_fiscal: e.target.value})} /></div>
            <div className="modal-actions"><button className="btn btn-outline" onClick={() => setVistoriaParaNotificar(null)}>Cancelar</button><button className="btn btn-warning" onClick={salvarNotificacao}>Emitir Documento</button></div>
          </div>
        </div>
      )}

      {/* MODAL: AUTO DE INFRAÇÃO */}
      {vistoriaParaAutuar && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <div className="modal-header"><h2 className="modal-title" style={{ color: 'var(--danger)' }}>🚨 Lavrar Auto de Infração</h2></div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Nº do Auto / Talonário</label><input type="text" name="numero_auto" className="form-control" value={novoAuto.numero_auto} onChange={e => setNovoAuto({...novoAuto, numero_auto: e.target.value})} /></div>
              <div className="form-group">
                <label className="form-label">Código Aplicado</label>
                <select name="tipo_codigo" className="form-control" value={novoAuto.tipo_codigo} onChange={e => setNovoAuto({...novoAuto, tipo_codigo: e.target.value})}>
                  <option value="Posturas (004/95)">Posturas (004/95) - 7 Dias</option>
                  <option value="Obras (003/95)">Obras (003/95) - 5 Dias</option>
                </select>
              </div>
            </div>
            <div className="form-group"><label className="form-label">Artigo Infringido</label><input type="text" name="artigo_infringido" className="form-control" placeholder="Ex: Art. 45 Inciso II" value={novoAuto.artigo_infringido} onChange={e => setNovoAuto({...novoAuto, artigo_infringido: e.target.value})} /></div>
            
            <div className="modal-actions"><button className="btn btn-outline" onClick={() => setVistoriaParaAutuar(null)}>Cancelar</button><button className="btn btn-danger" onClick={salvarAuto}>Gerar Auto Oficial</button></div>
          </div>
        </div>
      )}

      {/* MODAL: TRAMITAR PROCESSO */}
      {vistoriaParaEncaminhar && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '450px' }}>
            <div className="modal-header"><h2 className="modal-title" style={{ color: 'var(--dark)' }}>📤 Tramitar Processo</h2></div>
            <div className="form-group">
              <label className="form-label">Despachar para o Setor:</label>
              <select className="form-control" value={setorDestino} onChange={e => setSetorDestino(e.target.value)}>
                {setoresPossiveis.map(setor => <option key={setor} value={setor}>{setor}</option>)}
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setVistoriaParaEncaminhar(null)}>Cancelar</button>
              <button className="btn btn-primary" style={{backgroundColor: 'var(--dark)'}} onClick={salvarEncaminhamento}>Encaminhar</button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default App