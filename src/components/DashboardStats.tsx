import React from 'react';
import { ReportStats } from '../types';

interface DashboardStatsProps {
  stats: ReportStats;
}

const DashboardStats: React.FC<DashboardStatsProps> = ({ stats }) => {
  const styles = {
    container: {
      background: '#ffffff',
      padding: '30px',
      borderRadius: '16px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
      border: '1px solid #e2e8f0',
      marginBottom: '30px'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '30px',
      paddingBottom: '20px',
      borderBottom: '2px solid #f1f5f9'
    },
    title: {
      fontSize: '28px',
      fontWeight: 800,
      color: '#1e293b',
      letterSpacing: '-0.5px'
    },
    subtitle: {
      fontSize: '16px',
      color: '#64748b',
      marginTop: '8px',
      fontWeight: 500
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
      gap: '20px'
    },
    statCard: {
      background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
      padding: '25px',
      borderRadius: '14px',
      textAlign: 'center' as const,
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)',
      border: '2px solid transparent',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      position: 'relative' as const,
      overflow: 'hidden'
    },
    statCardHover: {
      transform: 'translateY(-4px)',
      boxShadow: '0 8px 25px rgba(0, 0, 0, 0.12)'
    },
    statIcon: {
      fontSize: '36px',
      marginBottom: '15px',
      opacity: 0.9
    },
    statNumber: {
      fontSize: '42px',
      fontWeight: 800,
      margin: '15px 0',
      letterSpacing: '-1px'
    },
    statLabel: {
      color: '#475569',
      fontSize: '15px',
      textTransform: 'uppercase',
      letterSpacing: '1.2px',
      fontWeight: 700,
      marginTop: '10px'
    },
    statTrend: {
      fontSize: '13px',
      marginTop: '8px',
      fontWeight: 600,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '5px'
    },
    totalCard: {
      background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
      borderColor: '#dbeafe'
    },
    substancesCard: {
      background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
      borderColor: '#fecaca'
    },
    firearmCard: {
      background: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)',
      borderColor: '#fed7aa'
    },
    recurringCard: {
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
      borderColor: '#bbf7d0'
    },
    tooltip: {
      position: 'absolute' as const,
      top: '15px',
      right: '15px',
      background: 'rgba(0, 0, 0, 0.1)',
      borderRadius: '50%',
      width: '24px',
      height: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '12px',
      fontWeight: 700,
      color: '#64748b'
    }
  };

  const [hoveredCard, setHoveredCard] = React.useState<string | null>(null);

  const getTrendInfo = (statType: string) => {
    switch(statType) {
      case 'substances':
        return { arrow: '💊', color: '#dc2626', text: 'Abuso de substâncias' };
      case 'firearm':
        return { arrow: '🔫', color: '#92400e', text: 'Presença de arma' };
      case 'recurring':
        return { arrow: '🔄', color: '#059669', text: 'Casos recorrentes' };
      default:
        return { arrow: '📊', color: '#1e40af', text: 'Total geral' };
    }
  };

  const statsData = [
    {
      id: 'total',
      icon: '📊',
      label: 'Total de Casos',
      value: stats.total,
      style: styles.totalCard,
      numberColor: '#1e40af',
      trend: getTrendInfo('total')
    },
    {
      id: 'substances',
      icon: '💊',
      label: 'Com Substâncias',
      value: stats.substancesCount || 0,
      style: styles.substancesCard,
      numberColor: '#991b1b',
      trend: getTrendInfo('substances')
    },
    {
      id: 'firearm',
      icon: '🔫',
      label: 'Com Arma de Fogo',
      value: stats.urgentCount,
      style: styles.firearmCard,
      numberColor: '#92400e',
      trend: getTrendInfo('firearm')
    },
    {
      id: 'recurring',
      icon: '🔄',
      label: 'Recorrentes',
      value: stats.recurringCount || 0,
      style: styles.recurringCard,
      numberColor: '#065f46',
      trend: getTrendInfo('recurring')
    }, 
    
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>📈 Dashboard de Monitoramento</h2>
          <p style={styles.subtitle}>
            Estatísticas em tempo real dos casos de violência doméstica
          </p>
        </div>
        <div style={{
          background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
          padding: '12px 20px',
          borderRadius: '12px',
          border: '1px solid #dbeafe'
        }}>
          <div style={{ fontSize: '13px', color: '#475569', fontWeight: 600 }}>
            ATUALIZAÇÃO AUTOMÁTICA
          </div>
          <div style={{ fontSize: '15px', color: '#1e40af', fontWeight: 700, marginTop: '3px' }}>
            Em tempo real
          </div>
        </div>
      </div>
      
      <div style={styles.statsGrid}>
        {statsData.map((stat) => (
          <div
            key={stat.id}
            style={{
              ...styles.statCard,
              ...stat.style,
              ...(hoveredCard === stat.id ? styles.statCardHover : {})
            }}
            onMouseEnter={() => setHoveredCard(stat.id)}
            onMouseLeave={() => setHoveredCard(null)}
          >
            <div style={styles.tooltip}>?</div>
            <div style={{ ...styles.statIcon, color: stat.numberColor }}>
              {stat.icon}
            </div>
            <div style={{ ...styles.statNumber, color: stat.numberColor }}>
              {stat.value}
            </div>
            <div style={styles.statLabel}>
              {stat.label}
            </div>
            <div style={{ ...styles.statTrend, color: stat.trend.color }}>
              <span>{stat.trend.arrow}</span>
              <span>{stat.trend.text}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardStats;