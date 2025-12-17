import React from 'react';
import { Report } from '../types';
import {
  formatRelativeTime,
  getReportModeLabel,
  getReportModeIcon,
  getDependentIcon,
  getDependentLabel,
  getVictimStatusIcon,
  getVictimStatusLabel,
  getLocationLink
} from '../utils/formatters';

interface ReportCardProps {
  report: Report;
}

const ReportCard: React.FC<ReportCardProps> = ({ report }) => {
  if (!report) {
    return <div>Nenhum relatório disponível</div>;
  }

  // Tratamento da data
  let createdAt: Date;
  try {
    if (report.createdAt && typeof report.createdAt.toDate === 'function') {
      createdAt = report.createdAt.toDate();
    } else if (report.createdAt instanceof Date) {
      createdAt = report.createdAt;
    } else {
      createdAt = new Date();
    }
  } catch {
    createdAt = new Date();
  }

  const reportId = report.id || 'N/A';
  const reportModeIcon = getReportModeIcon(report.reportMode);
  
  // Campos booleanos
  const canReceiveCall = report.canReceiveCall === true;
  const isHiding = report.isHiding === true;
  const hasDependents = report.dependentsPresent === true;
  
  // Verifica se há dados pré-registrados
  const hasPreregisteredData = report.preregisteredData && 
    Object.keys(report.preregisteredData).length > 0;

  const location = report.location || {
    address: 'Endereço não especificado',
    latitude: 0,
    longitude: 0
  };

  const victimInfo = report.victimInfo || {};

  // Verifica se deve mostrar informações da vítima
  const showVictimInfo = victimInfo && (
    victimInfo.name ||
    (victimInfo.age && victimInfo.age > 0) ||
    victimInfo.phone
  );

  // Verifica se deve mostrar estado da vítima
  const showVictimStatus = report.victimStatus &&
    report.victimStatus.trim() !== '' &&
    report.victimStatus !== 'unknown' &&
    report.victimStatus !== 'undefined';

  // Estilos (mantidos do seu código)
  const styles = {
    card: {
      background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
      borderRadius: '16px',
      padding: '24px',
      marginBottom: '20px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
      border: '1px solid #e2e8f0',
      borderLeft: hasPreregisteredData ? '6px solid #ea580c' : '6px solid #1e40af',
      transition: 'all 0.3s ease',
      width: '100%',
      maxWidth: '100%',
      position: 'relative' as const,
      overflow: 'hidden' as const,
      boxSizing: 'border-box' as const
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '20px',
      paddingBottom: '18px',
      borderBottom: '2px solid #f1f5f9',
      width: '100%',
      boxSizing: 'border-box' as const
    },
    modeInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    modeIcon: {
      fontSize: '32px',
      color: hasPreregisteredData ? '#ea580c' : '#1e40af'
    },
    modeText: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '4px'
    },
    modeTitle: {
      fontSize: '18px',
      fontWeight: 700,
      color: hasPreregisteredData ? '#c2410c' : '#1e293b'
    },
    metaInfo: {
      fontSize: '14px',
      color: '#64748b',
      fontWeight: 500,
      display: 'flex',
      flexWrap: 'wrap' as const,
      gap: '12px',
      alignItems: 'center'
    },
    description: {
      color: '#334155',
      marginBottom: '20px',
      fontSize: '15px',
      lineHeight: '1.6',
      background: '#f8fafc',
      padding: '16px',
      borderRadius: '12px',
      border: '1px solid #e2e8f0',
      width: '100%',
      boxSizing: 'border-box' as const,
      wordBreak: 'break-word' as const
    },
    booleanGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '15px',
      margin: '20px 0',
      width: '100%',
      boxSizing: 'border-box' as const
    },
    booleanItem: (value: boolean) => ({
      textAlign: 'center' as const,
      padding: '16px 12px',
      background: value
        ? 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)'
        : 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
      color: value ? '#991b1b' : '#166534',
      borderRadius: '12px',
      fontSize: '15px',
      fontWeight: 700,
      border: value
        ? '2px solid #fecaca'
        : '2px solid #86efac',
      boxSizing: 'border-box' as const,
      overflow: 'hidden' as const
    }),
    booleanIcon: {
      fontSize: '24px',
      marginBottom: '10px',
      display: 'block'
    },
    sectionTitle: {
      fontSize: '14px',
      fontWeight: 700,
      color: '#1e293b',
      marginBottom: '10px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      width: '100%',
      boxSizing: 'border-box' as const
    },
    dependentsContainer: {
      display: 'flex',
      flexWrap: 'wrap' as const,
      gap: '10px',
      marginBottom: '20px',
      width: '100%',
      boxSizing: 'border-box' as const
    },
    dependentBadge: {
      display: 'flex',
      alignItems: 'center',
      background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
      padding: '8px 14px',
      borderRadius: '8px',
      fontSize: '13px',
      color: '#1e40af',
      fontWeight: 600,
      border: '1px solid #dbeafe',
      flexShrink: 0
    },
    statusBadge: {
      display: 'flex',
      alignItems: 'center',
      background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
      padding: '12px 18px',
      borderRadius: '12px',
      fontSize: '15px',
      color: '#334155',
      fontWeight: 600,
      border: '2px solid #e2e8f0',
      minWidth: '200px',
      maxWidth: '100%',
      boxSizing: 'border-box' as const
    },
    locationBox: {
      background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
      padding: '18px',
      borderRadius: '12px',
      margin: '15px 0',
      border: '2px solid #dbeafe',
      width: '100%',
      boxSizing: 'border-box' as const,
      overflow: 'hidden' as const
    },
    locationText: {
      fontWeight: 600,
      marginBottom: '10px',
      fontSize: '15px',
      color: '#1e40af',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      wordBreak: 'break-word' as const
    },
    coordinatesBox: {
      fontSize: '13px',
      color: '#475569',
      fontFamily: 'monospace',
      background: 'white',
      padding: '10px',
      borderRadius: '8px',
      marginBottom: '15px',
      border: '1px solid #e2e8f0',
      width: '100%',
      boxSizing: 'border-box' as const,
      wordBreak: 'break-all' as const
    },
    locationLink: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      padding: '10px 18px',
      background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
      color: 'white',
      textDecoration: 'none',
      borderRadius: '10px',
      fontWeight: 700,
      fontSize: '13px',
      transition: 'all 0.2s ease',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
      whiteSpace: 'nowrap' as const
    },
    preregisteredSection: {
      background: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)',
      padding: '18px',
      borderRadius: '12px',
      marginBottom: '20px',
      border: '2px solid #fdba74',
      width: '100%',
      boxSizing: 'border-box' as const
    },
    preregisteredTitle: {
      fontSize: '14px',
      fontWeight: 700,
      color: '#c2410c',
      marginBottom: '15px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    preregisteredGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '12px'
    },
    preregisteredItem: {
      background: 'rgba(255, 255, 255, 0.8)',
      padding: '12px',
      borderRadius: '8px',
      border: '1px solid #fed7aa'
    },
    preregisteredLabel: {
      color: '#9a3412',
      fontSize: '12px',
      fontWeight: 600,
      marginBottom: '4px',
      textTransform: 'uppercase'
    },
    preregisteredValue: {
      color: '#431407',
      fontWeight: 600,
      fontSize: '14px'
    },
    victimInfo: {
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
      padding: '18px',
      borderRadius: '12px',
      marginTop: '20px',
      fontSize: '15px',
      border: '2px solid #bbf7d0',
      width: '100%',
      boxSizing: 'border-box' as const
    },
    infoGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '15px',
      marginTop: '12px',
      width: '100%',
      boxSizing: 'border-box' as const
    },
    infoItem: {
      background: 'white',
      padding: '12px',
      borderRadius: '8px',
      border: '1px solid #e2e8f0',
      boxSizing: 'border-box' as const,
      overflow: 'hidden' as const
    },
    infoLabel: {
      color: '#64748b',
      fontSize: '12px',
      fontWeight: 600,
      marginBottom: '4px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      wordBreak: 'break-word' as const
    },
    infoValue: {
      color: '#1e293b',
      fontWeight: 600,
      fontSize: '14px',
      wordBreak: 'break-word' as const
    },
    footer: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: '20px',
      marginTop: '20px',
      borderTop: '2px solid #f1f5f9',
      width: '100%',
      boxSizing: 'border-box' as const,
      flexWrap: 'wrap' as const,
      gap: '15px'
    },
    idText: {
      fontSize: '13px',
      color: '#94a3b8',
      fontWeight: 500,
      fontFamily: 'monospace',
      background: '#f8fafc',
      padding: '8px 12px',
      borderRadius: '8px',
      border: '1px solid #e2e8f0',
      flex: '1 1 auto',
      minWidth: '150px',
      wordBreak: 'break-all' as const
    },
    buttonGroup: {
      display: 'flex',
      gap: '10px',
      flexWrap: 'wrap' as const,
      justifyContent: 'flex-end'
    },
    button: {
      padding: '8px 16px',
      borderRadius: '8px',
      fontSize: '13px',
      fontWeight: 600,
      border: 'none',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      letterSpacing: '0.3px',
      flexShrink: 0,
      whiteSpace: 'nowrap' as const
    },
    buttonBlue: {
      background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
      color: '#1e40af',
      border: '1px solid #dbeafe'
    },
    buttonGreen: {
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
      color: '#059669',
      border: '1px solid #86efac'
    },
    buttonOrange: {
      background: 'linear-gradient(135deg, #fff7ed 0%, #fed7aa 100%)',
      color: '#c2410c',
      border: '1px solid #fdba74'
    }
  };

  const handleViewPhoto = () => {
    if (report.aggressorPhotoUrl) {
      window.open(report.aggressorPhotoUrl, '_blank');
    }
  };

  const handleViewReport = () => {
    if (report.policeReportUrl) {
      window.open(report.policeReportUrl, '_blank');
    }
  };

  return (
    <div style={styles.card}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.modeInfo}>
          <span style={styles.modeIcon}>
            {reportModeIcon}
          </span>
          <div style={styles.modeText}>
            <div style={styles.modeTitle}>
              {getReportModeLabel(report.reportMode)}
            </div>
            <div style={styles.metaInfo}>
              <span>📅 {formatRelativeTime(createdAt)}</span>
              <span>•</span>
              <span>
                Criado: {createdAt.toLocaleDateString('pt-BR')} às {createdAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Descrição */}
      {report.description && (
        <div style={styles.description}>
          {report.description}
        </div>
      )}

      {/* Informações booleanas */}
      <div style={styles.booleanGrid}>
        {report.hasFirearm !== undefined && (
          <div style={styles.booleanItem(report.hasFirearm)}>
            <div style={styles.booleanIcon}>
              {report.hasFirearm ? '🔫' : '🛡️'}
            </div>
            <div style={{ fontSize: '13px', opacity: 0.9, marginBottom: '5px' }}>
              ARMA DE FOGO
            </div>
            <div style={{ fontSize: '16px', fontWeight: 800 }}>
              {report.hasFirearm ? 'PRESENTE' : 'AUSENTE'}
            </div>
          </div>
        )}

        {report.hasSubstanceAbuse !== undefined && (
          <div style={styles.booleanItem(report.hasSubstanceAbuse)}>
            <div style={styles.booleanIcon}>
              {report.hasSubstanceAbuse ? '💊' : '✅'}
            </div>
            <div style={{ fontSize: '13px', opacity: 0.9, marginBottom: '5px' }}>
              ABUSO DE SUBSTÂNCIAS
            </div>
            <div style={{ fontSize: '16px', fontWeight: 800 }}>
              {report.hasSubstanceAbuse ? 'PRESENTE' : 'AUSENTE'}
            </div>
          </div>
        )}

        {report.isRecurring !== undefined && (
          <div style={styles.booleanItem(report.isRecurring)}>
            <div style={styles.booleanIcon}>
              {report.isRecurring ? '🔄' : '🆕'}
            </div>
            <div style={{ fontSize: '13px', opacity: 0.9, marginBottom: '5px' }}>REINCIDÊNCIA</div>
            <div style={{ fontSize: '16px', fontWeight: 800 }}>
              {report.isRecurring ? 'SIM' : 'NÃO'}
            </div>
          </div>
        )}

        {canReceiveCall !== undefined && (
          <div style={styles.booleanItem(canReceiveCall)}>
            <div style={styles.booleanIcon}>
              {canReceiveCall ? '📞' : '📵'}
            </div>
            <div style={{ fontSize: '13px', opacity: 0.9, marginBottom: '5px' }}>
              PODE RECEBER CHAMADA
            </div>
            <div style={{ fontSize: '16px', fontWeight: 800 }}>
              {canReceiveCall ? 'SIM' : 'NÃO'}
            </div>
          </div>
        )}

        {isHiding !== undefined && (
          <div style={styles.booleanItem(isHiding)}>
            <div style={styles.booleanIcon}>
              {isHiding ? '🙈' : '👁️'}
            </div>
            <div style={{ fontSize: '13px', opacity: 0.9, marginBottom: '5px' }}>
              ESTÁ ESCONDIDO
            </div>
            <div style={{ fontSize: '16px', fontWeight: 800 }}>
              {isHiding ? 'SIM' : 'NÃO'}
            </div>
          </div>
        )}

        {hasDependents !== undefined && (
          <div style={styles.booleanItem(hasDependents)}>
            <div style={styles.booleanIcon}>
              {getDependentIcon(hasDependents)}
            </div>
            <div style={{ fontSize: '13px', opacity: 0.9, marginBottom: '5px' }}>
              DEPENDENTES
            </div>
            <div style={{ fontSize: '16px', fontWeight: 800 }}>
              {getDependentLabel(hasDependents).toUpperCase()}
            </div>
          </div>
        )}
      </div>

      {/* Seção de Dados Pré-registrados */}
      {hasPreregisteredData && report.preregisteredData && (
        <div style={styles.preregisteredSection}>
          <div style={styles.preregisteredTitle}>
            <span>📋 DADOS PRÉ-REGISTRADOS</span>
          </div>
          <div style={styles.preregisteredGrid}>
            {report.preregisteredData.possuiBO && (
              <div style={styles.preregisteredItem}>
                <div style={styles.preregisteredLabel}>BO ANTERIOR</div>
                <div style={styles.preregisteredValue}>{report.preregisteredData.possuiBO}</div>
              </div>
            )}
            {report.preregisteredData.agressorReincidente && (
              <div style={styles.preregisteredItem}>
                <div style={styles.preregisteredLabel}>AGRESSOR REINCIDENTE</div>
                <div style={styles.preregisteredValue}>{report.preregisteredData.agressorReincidente}</div>
              </div>
            )}
            {/* Outros campos possíveis */}
            {Object.entries(report.preregisteredData).map(([key, value]) => {
              if (key !== 'possuiBO' && key !== 'agressorReincidente' && value) {
                return (
                  <div key={key} style={styles.preregisteredItem}>
                    <div style={styles.preregisteredLabel}>{key.toUpperCase()}</div>
                    <div style={styles.preregisteredValue}>{String(value)}</div>
                  </div>
                );
              }
              return null;
            })}
          </div>
        </div>
      )}

      {/* Estado da Vítima */}
      {showVictimStatus && (
        <div style={{ marginBottom: '20px', width: '100%' }}>
          <div style={styles.sectionTitle}>
            <span>💚 ESTADO DA VÍTIMA</span>
          </div>
          <div style={styles.statusBadge}>
            <span style={{ marginRight: '12px', fontSize: '20px' }}>
              {getVictimStatusIcon(report.victimStatus)}
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '16px' }}>
                {getVictimStatusLabel(report.victimStatus)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Localização */}
      <div style={{ width: '100%' }}>
        <div style={styles.sectionTitle}>
          <span>📍 LOCALIZAÇÃO</span>
        </div>
        <div style={styles.locationBox}>
          <div style={styles.locationText}>
            {location.address}
          </div>
          <div style={styles.coordinatesBox}>
            🌐 Lat: {(location.latitude || 0).toFixed(6)}, Long: {(location.longitude || 0).toFixed(6)}
            {location.accuracy && ` | Precisão: ${location.accuracy}m`}
          </div>
          <a
            href={getLocationLink(location.latitude || 0, location.longitude || 0)}
            target="_blank"
            rel="noopener noreferrer"
            style={styles.locationLink}
          >
            <span>🗺️</span>
            <span>Abrir no Google Maps</span>
            <span>→</span>
          </a>
        </div>
      </div>

      {/* Informações da Vítima */}
      {showVictimInfo && (
        <div style={styles.victimInfo}>
          <div style={styles.sectionTitle}>
            <span>👤 INFORMAÇÕES DA VÍTIMA</span>
          </div>
          <div style={styles.infoGrid}>
            {victimInfo.name && (
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>Nome</div>
                <div style={styles.infoValue}>{victimInfo.name}</div>
              </div>
            )}
            {victimInfo.age && victimInfo.age > 0 && (
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>Idade</div>
                <div style={styles.infoValue}>{victimInfo.age} anos</div>
              </div>
            )}
            {victimInfo.phone && (
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>Telefone</div>
                <div style={styles.infoValue}>{victimInfo.phone}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={styles.footer}>
        <div style={styles.idText}>
          🔑 ID: {reportId.substring(0, 12)}
          {report.userId && ` | 👤 Usuário: ${report.userId.substring(0, 8)}...`}
        </div>
        <div style={styles.buttonGroup}>
          {report.aggressorPhotoUrl && (
            <button
              style={{ ...styles.button, ...styles.buttonBlue }}
              onClick={handleViewPhoto}
            >
              <span>📸</span>
              <span>Foto</span>
            </button>
          )}
          {report.policeReportUrl && (
            <button
              style={{ ...styles.button, ...styles.buttonGreen }}
              onClick={handleViewReport}
            >
              <span>📄</span>
              <span>BO</span>
            </button>
          )}
          {hasPreregisteredData && (
            <button
              style={{ ...styles.button, ...styles.buttonOrange }}
              onClick={() => console.log('Ver detalhes pré-registrados')}
            >
              <span>📋</span>
              <span>Pré-cadastro</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportCard;