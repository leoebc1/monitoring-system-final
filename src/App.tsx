import React, { useState, useEffect, useCallback } from 'react';
import { Report, ReportMode } from './types';
import ReportCard from './components/ReportCard';
import DashboardStats from './components/DashboardStats';
import { firebaseService } from './services/firebase';

// Interface para estatísticas
interface AppReportStats {
  total: number;
  byMode: { quick: number; detailed: number; preregistered: number };
  substancesCount: number;
  firearmCount: number;
  recurringCount: number;
}

const App: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [filteredReports, setFilteredReports] = useState<Report[]>([]);
  const [stats, setStats] = useState<AppReportStats>({
    total: 0,
    byMode: { quick: 0, detailed: 0, preregistered: 0 },
    substancesCount: 0,
    firearmCount: 0,
    recurringCount: 0
  });
  const [filters, setFilters] = useState({
    mode: '',
    hasSubstanceAbuse: '',
    hasFirearm: ''
  });
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [loading, setLoading] = useState<boolean>(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  // Conexão com Firebase
  useEffect(() => {
    setLoading(true);
    setConnectionError(null);

    console.log('🔄 Conectando ao Firebase...');

    const unsubscribe = firebaseService.subscribeToReports(
      (firebaseReports) => {
        console.log(`✅ ${firebaseReports.length} denúncias carregadas do Firebase`);
        setReports(firebaseReports);
        setFilteredReports(firebaseReports);
        setLastUpdate(new Date());
        setLoading(false);
        setConnectionError(null);
        
        calculateStats(firebaseReports);
      }
    );

    return () => {
      unsubscribe();
      console.log('👋 Desconectado do Firebase');
    };
  }, []);

  const convertToDate = useCallback((timestamp: any): Date => {
    if (!timestamp) return new Date(0);
    
    if (timestamp instanceof Date) {
      return timestamp;
    }
    
    if (timestamp && typeof timestamp.toDate === 'function') {
      return timestamp.toDate();
    }
    
    if (timestamp && timestamp.seconds !== undefined) {
      return new Date(timestamp.seconds * 1000);
    }
    
    if (typeof timestamp === 'number') {
      return new Date(timestamp);
    }
    
    return new Date(0);
  }, []);

  const calculateStats = useCallback((reportsList: Report[]) => {
    const newStats: AppReportStats = {
      total: reportsList.length,
      byMode: {
        [ReportMode.QUICK]: reportsList.filter(r => r.reportMode === ReportMode.QUICK).length,
        [ReportMode.DETAILED]: reportsList.filter(r => r.reportMode === ReportMode.DETAILED).length,
        [ReportMode.PREREGISTERED]: reportsList.filter(r => r.reportMode === ReportMode.PREREGISTERED).length
      },
      substancesCount: reportsList.filter(r => r.hasSubstanceAbuse === true).length,
      firearmCount: reportsList.filter(r => r.hasFirearm === true).length,
      recurringCount: reportsList.filter(r => r.isRecurring === true).length
    };
    
    setStats(newStats);
  }, []);

  const applyFilters = useCallback(() => {
    if (reports.length === 0) return;

    let filtered = [...reports];

    if (filters.mode) {
      filtered = filtered.filter(r => r.reportMode === filters.mode);
    }
    
    if (filters.hasSubstanceAbuse === 'yes') {
      filtered = filtered.filter(r => r.hasSubstanceAbuse === true);
    } else if (filters.hasSubstanceAbuse === 'no') {
      filtered = filtered.filter(r => r.hasSubstanceAbuse === false);
    }
    
    if (filters.hasFirearm === 'yes') {
      filtered = filtered.filter(r => r.hasFirearm === true);
    } else if (filters.hasFirearm === 'no') {
      filtered = filtered.filter(r => r.hasFirearm === false);
    }

    // Ordenar por data
    filtered = filtered.sort((a, b) => {
      const dateA = convertToDate(a.createdAt);
      const dateB = convertToDate(b.createdAt);
      return dateB.getTime() - dateA.getTime();
    });

    setFilteredReports(filtered);
    setLastUpdate(new Date());
    
    // Recalcular estatísticas com os dados filtrados
    calculateStats(filtered);
  }, [reports, filters, convertToDate, calculateStats]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const handleFilterChange = (filterType: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      mode: '',
      hasSubstanceAbuse: '',
      hasFirearm: ''
    });
  };

  const retryConnection = () => {
    window.location.reload();
  };

  // Estilos principais ATUALIZADOS
  const styles = {
    app: {
      minHeight: '100vh',
      width: '100vw',
      margin: 0,
      padding: 0,
      background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
      color: '#1e293b',
      overflowX: 'hidden' as const
    },
    testBanner: {
      background: 'linear-gradient(90deg, #fffbeb 0%, #fef3c7 100%)',
      border: '1px solid #fbbf24',
      padding: '14px 25px',
      textAlign: 'center' as const,
      fontWeight: 700,
      color: '#92400e',
      fontSize: '14px',
      letterSpacing: '0.5px',
      boxShadow: '0 2px 10px rgba(245, 158, 11, 0.1)',
      borderLeft: '4px solid #f59e0b',
      width: '100%',
      boxSizing: 'border-box' as const
    },
    errorBanner: {
      background: 'linear-gradient(90deg, #fef2f2 0%, #fee2e2 100%)',
      border: '1px solid #fecaca',
      padding: '14px 25px',
      textAlign: 'center' as const,
      fontWeight: 700,
      color: '#991b1b',
      fontSize: '14px',
      letterSpacing: '0.5px',
      borderLeft: '4px solid #dc2626',
      width: '100%',
      boxSizing: 'border-box' as const
    },
    container: {
      maxWidth: '100%',
      width: '100%',
      margin: '0 auto',
      padding: '25px',
      boxSizing: 'border-box' as const
    },
    innerContainer: {
      maxWidth: '1400px',
      margin: '0 auto',
      width: '100%'
    },
    header: {
      background: 'linear-gradient(135deg, #1e40af 0%, #4f46e5 100%)',
      color: 'white',
      padding: '35px 30px',
      borderRadius: '16px',
      marginBottom: '30px',
      boxShadow: '0 8px 30px rgba(30, 64, 175, 0.2)',
      position: 'relative' as const,
      overflow: 'hidden',
      width: '100%',
      boxSizing: 'border-box' as const
    },
    headerOverlay: {
      position: 'absolute' as const,
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      background: 'radial-gradient(circle at 30% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)'
    },
    headerContent: {
      position: 'relative' as const,
      zIndex: 2,
      width: '100%',
      boxSizing: 'border-box' as const
    },
    headerTitle: {
      fontSize: '42px',
      fontWeight: 800,
      marginBottom: '10px',
      letterSpacing: '-0.5px',
      textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      maxWidth: '100%'
    },
    headerSubtitle: {
      opacity: 0.95,
      fontSize: '18px',
      marginBottom: '25px',
      fontWeight: 500,
      maxWidth: '800px'
    },
    headerRight: {
      textAlign: 'right' as const,
      background: 'rgba(255, 255, 255, 0.1)',
      padding: '15px 20px',
      borderRadius: '12px',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      flexShrink: 0
    },
    updateTime: {
      fontSize: '28px',
      fontWeight: 800,
      marginBottom: '5px',
      letterSpacing: '-0.5px'
    },
    updateLabel: {
      fontSize: '13px',
      opacity: 0.9,
      textTransform: 'uppercase',
      letterSpacing: '1px',
      fontWeight: 600
    },
    filtersContainer: {
      background: '#ffffff',
      padding: '30px',
      borderRadius: '16px',
      marginBottom: '30px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
      border: '1px solid #e2e8f0',
      width: '100%',
      boxSizing: 'border-box' as const
    },
    filterGroup: {
      display: 'flex',
      gap: '20px',
      flexWrap: 'wrap' as const,
      alignItems: 'flex-end'
    },
    filterItem: {
      flex: '1 1 240px',
      minWidth: '240px'
    },
    filterLabel: {
      display: 'block',
      marginBottom: '10px',
      fontWeight: 700,
      color: '#1e293b',
      fontSize: '14px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    filterSelect: {
      width: '100%',
      padding: '14px 18px',
      border: '2px solid #e2e8f0',
      borderRadius: '10px',
      fontSize: '14px',
      background: '#ffffff',
      color: '#1e293b',
      fontWeight: 500,
      transition: 'all 0.2s ease',
      cursor: 'pointer',
      boxSizing: 'border-box' as const
    },
    filterButton: {
      padding: '14px 32px',
      background: 'linear-gradient(135deg, #1e40af 0%, #4f46e5 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '10px',
      cursor: 'pointer',
      fontWeight: 700,
      fontSize: '14px',
      transition: 'all 0.2s ease',
      letterSpacing: '0.5px',
      boxShadow: '0 4px 15px rgba(30, 64, 175, 0.2)',
      flexShrink: 0
    },
    reportsGrid: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '25px',
      marginTop: '30px',
      width: '100%',
      boxSizing: 'border-box' as const
    },
    emptyState: {
      textAlign: 'center' as const,
      padding: '80px 30px',
      background: '#ffffff',
      borderRadius: '16px',
      color: '#64748b',
      border: '2px dashed #e2e8f0',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
      width: '100%',
      boxSizing: 'border-box' as const
    },
    emptyIcon: {
      fontSize: '72px',
      marginBottom: '30px',
      opacity: 0.7
    },
    emptyTitle: {
      fontSize: '28px',
      fontWeight: 800,
      marginBottom: '15px',
      color: '#1e293b'
    },
    emptySubtitle: {
      fontSize: '16px',
      marginBottom: '25px',
      maxWidth: '500px',
      margin: '0 auto 25px',
      lineHeight: '1.6'
    },
    footer: {
      marginTop: '60px',
      padding: '30px',
      borderTop: '1px solid #e2e8f0',
      textAlign: 'center' as const,
      color: '#64748b',
      fontSize: '15px',
      background: '#ffffff',
      borderRadius: '16px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
      width: '100%',
      boxSizing: 'border-box' as const
    },
    counterText: {
      marginTop: '20px',
      fontSize: '14px',
      color: '#64748b',
      textAlign: 'right' as const,
      fontWeight: 600
    },
    loadingOverlay: {
      position: 'fixed' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(255, 255, 255, 0.9)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(5px)'
    },
    loadingSpinner: {
      width: '60px',
      height: '60px',
      border: '5px solid #e2e8f0',
      borderTop: '5px solid #1e40af',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    }
  };

  return (
    <div style={styles.app}>
      {loading && (
        <div style={styles.loadingOverlay}>
          <div style={styles.loadingSpinner}></div>
        </div>
      )}

      {connectionError ? (
        <div style={styles.errorBanner}>
          ⚠️ ERRO DE CONEXÃO: {connectionError} • 
          <button 
            onClick={retryConnection}
            style={{
              background: 'transparent',
              border: '1px solid #991b1b',
              color: '#991b1b',
              padding: '5px 15px',
              borderRadius: '5px',
              marginLeft: '15px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <div style={styles.testBanner}>
          {loading ? '🔄 CONECTANDO AO FIREBASE...' : `✅ CONECTADO AO FIREBASE • ${reports.length} denúncias carregadas`}
        </div>
      )}

      <div style={styles.container}>
        <div style={styles.innerContainer}>
          {/* Header */}
          <header style={styles.header}>
            <div style={styles.headerOverlay}></div>
            <div style={styles.headerContent}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'flex-start',
                flexWrap: 'wrap' as const,
                gap: '20px'
              }}>
                <div style={{ flex: '1 1 500px' }}>
                  <h1 style={styles.headerTitle}>Sistema de Denúncias Emergenciais</h1>
                  <p style={styles.headerSubtitle}>
                    Monitoramento e gestão de incidentes em tempo real
                  </p>
                </div>
                <div style={styles.headerRight}>
                  <div style={styles.updateLabel}>Última atualização</div>
                  <div style={styles.updateTime}>
                    {lastUpdate.toLocaleTimeString('pt-BR', { 
                      hour: '2-digit', 
                      minute: '2-digit',
                      second: '2-digit'
                    })}
                  </div>
                  <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '5px' }}>
                    {reports.length} denúncias
                  </div>
                </div>
              </div>
            </div>
          </header>

          {loading ? (
            <div style={{
              textAlign: 'center',
              padding: '100px 20px',
              background: 'white',
              borderRadius: '16px',
              margin: '20px 0',
              width: '100%',
              boxSizing: 'border-box' as const
            }}>
              <div style={{
                width: '60px',
                height: '60px',
                border: '5px solid #e2e8f0',
                borderTop: '5px solid #1e40af',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
                margin: '0 auto 20px'
              }}></div>
              <h3 style={{ color: '#1e293b', marginBottom: '10px' }}>
                Conectando ao banco de dados...
              </h3>
              <p style={{ color: '#64748b' }}>
                Buscando denúncias em tempo real do Firebase
              </p>
            </div>
          ) : (
            <>
              {/* Dashboard Stats */}
              <DashboardStats stats={{
                total: stats.total,
                byMode: stats.byMode,
                urgentCount: stats.firearmCount,
                substancesCount: stats.substancesCount,
                recurringCount: stats.recurringCount,
                byStatus: { unattended: 0, in_progress: 0, attended: 0 } // Mantido para compatibilidade
              }} />

              {/* Filtros - ATUALIZADOS */}
              <div style={styles.filtersContainer}>
                <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '25px', color: '#1e293b' }}>
                  🔍 Filtros Avançados
                </h3>
                <div style={styles.filterGroup}>
                  <div style={styles.filterItem}>
                    <label style={styles.filterLabel}>Modo da Denúncia</label>
                    <select
                      style={styles.filterSelect}
                      value={filters.mode}
                      onChange={(e) => handleFilterChange('mode', e.target.value)}
                    >
                      <option value="">Todos os modos</option>
                      <option value="quick">⚡ Rápida</option>
                      <option value="detailed">📝 Detalhada</option>
                      <option value="preregistered">👥 Pré-cadastrada</option>
                    </select>
                  </div>
                  
                  <div style={styles.filterItem}>
                    <label style={styles.filterLabel}>Abuso de Substâncias</label>
                    <select
                      style={styles.filterSelect}
                      value={filters.hasSubstanceAbuse}
                      onChange={(e) => handleFilterChange('hasSubstanceAbuse', e.target.value)}
                    >
                      <option value="">Todos os casos</option>
                      <option value="yes">💊 Com abuso (PRIORITÁRIO)</option>
                      <option value="no">✅ Sem abuso</option>
                    </select>
                  </div>
                  
                  <div style={styles.filterItem}>
                    <label style={styles.filterLabel}>Presença de Arma</label>
                    <select
                      style={styles.filterSelect}
                      value={filters.hasFirearm}
                      onChange={(e) => handleFilterChange('hasFirearm', e.target.value)}
                    >
                      <option value="">Todos os casos</option>
                      <option value="yes">🔫 Com arma</option>
                      <option value="no">🛡️ Sem arma</option>
                    </select>
                  </div>
                  
                  <button 
                    style={styles.filterButton}
                    onClick={clearFilters}
                    onMouseOver={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 20px rgba(30, 64, 175, 0.3)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 15px rgba(30, 64, 175, 0.2)';
                    }}
                  >
                    🗑️ Limpar Filtros
                  </button>
                </div>
                
                <div style={styles.counterText}>
                  📊 Mostrando {filteredReports.length} de {reports.length} denúncias • 
                  <span style={{ color: '#dc2626', fontWeight: 700, marginLeft: '10px' }}>
                    {filteredReports.filter(r => r.hasSubstanceAbuse).length} CASOS COM SUBSTÂNCIAS
                  </span>
                </div>
              </div>

              {/* Lista de Denúncias */}
              <div style={styles.reportsGrid}>
                {filteredReports.length === 0 ? (
                  <div style={styles.emptyState}>
                    <div style={styles.emptyIcon}>📭</div>
                    <h3 style={styles.emptyTitle}>Nenhuma denúncia encontrada</h3>
                    <p style={styles.emptySubtitle}>
                      {Object.values(filters).some(f => f) 
                        ? 'Nenhuma denúncia corresponde aos critérios de filtro aplicados. Tente alterar as configurações ou limpar os filtros.' 
                        : 'Não há denúncias registradas no momento. O sistema está pronto para receber novos casos.'}
                    </p>
                    {Object.values(filters).some(f => f) && (
                      <button 
                        style={{ 
                          ...styles.filterButton, 
                          marginTop: '20px',
                          padding: '12px 28px',
                          background: 'linear-gradient(135deg, #64748b 0%, #475569 100%)'
                        }}
                        onClick={clearFilters}
                      >
                        🗑️ Limpar todos os filtros
                      </button>
                    )}
                  </div>
                ) : (
                  filteredReports.map((report) => (
                    <ReportCard key={report.id} report={report} />
                  ))
                )}
              </div>

              {/* Footer */}
              <footer style={styles.footer}>
                <p style={{ fontSize: '16px', fontWeight: 600, marginBottom: '10px', color: '#1e293b' }}>
                  🛡️ Sistema de Denúncias Emergenciais
                </p>
                <p style={{ marginBottom: '15px', color: '#64748b' }}>
                  Desenvolvido para atendimento prioritário de casos de violência doméstica • Proteção em tempo real
                </p>
                <p style={{ fontSize: '13px', color: '#94a3b8', borderTop: '1px solid #e2e8f0', paddingTop: '15px', marginTop: '15px' }}>
                  Sistema conectado ao Firebase • {reports.length} denúncias carregadas • 
                  <span style={{ color: '#dc2626', fontWeight: 700, marginLeft: '10px' }}>
                    💊 {reports.filter(r => r.hasSubstanceAbuse).length} casos com abuso de substâncias
                  </span>
                </p>
                <p style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '10px' }}>
                  Última atualização: {lastUpdate.toLocaleString('pt-BR')}
                </p>
              </footer>
            </>
          )}
        </div>
      </div>
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        /* Remove estilos globais que podem estar interferindo */
        body {
          margin: 0;
          padding: 0;
          overflow-x: hidden;
        }
        
        #root {
          width: 100%;
          max-width: 100%;
          margin: 0;
          padding: 0;
          text-align: left;
        }
      `}</style>
    </div>
  );
};

export default App;