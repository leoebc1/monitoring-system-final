// src/components/ReportList.tsx
import React from 'react';
import { Report, ReportMode, ReportStatus } from '../types';
import ReportCard from './ReportCard';
import { getReportModeLabel, getStatusLabel } from '../utils/formatters';

interface ReportListProps {
  reports: Report[];
  filters: {
    mode: string;
    status: string;
    hasFirearm: string;
  };
  onFilterChange: (filterType: string, value: string) => void;
  onClearFilters: () => void;
  stats: {
    total: number;
    filtered: number;
  };
}

const ReportList: React.FC<ReportListProps> = ({ 
  reports, 
  filters,
  onFilterChange,
  onClearFilters,
  stats
}) => {
  // Função para verificar se há filtros ativos
  const hasActiveFilters = () => {
    return Object.values(filters).some(value => value !== '');
  };

  // Agrupar relatórios por status para visualização organizada
  const reportsByStatus: Record<ReportStatus, Report[]> = {
    [ReportStatus.UNATTENDED]: [],
    [ReportStatus.IN_PROGRESS]: [],
    [ReportStatus.ATTENDED]: []
  };

  reports.forEach(report => {
    reportsByStatus[report.status].push(report);
  });

  return (
    <div className="space-y-6">
      {/* Contadores e status dos filtros */}
      <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
        <div className="flex flex-wrap justify-between items-center">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Denúncias ({stats.filtered}/{stats.total})
            </h3>
            <p className="text-sm text-gray-600">
              {hasActiveFilters() ? 'Filtros aplicados' : 'Todas as denúncias'}
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Mostrar filtros ativos */}
            {hasActiveFilters() && (
              <div className="flex flex-wrap gap-2">
                {filters.mode && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Modo: {getReportModeLabel(filters.mode as ReportMode)}
                    <button 
                      onClick={() => onFilterChange('mode', '')}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </span>
                )}
                {filters.status && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Status: {getStatusLabel(filters.status as ReportStatus)}
                    <button 
                      onClick={() => onFilterChange('status', '')}
                      className="ml-2 text-green-600 hover:text-green-800"
                    >
                      ×
                    </button>
                  </span>
                )}
                {filters.hasFirearm && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    Arma: {filters.hasFirearm === 'yes' ? 'Sim' : 'Não'}
                    <button 
                      onClick={() => onFilterChange('hasFirearm', '')}
                      className="ml-2 text-red-600 hover:text-red-800"
                    >
                      ×
                    </button>
                  </span>
                )}
                <button
                  onClick={onClearFilters}
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
                >
                  Limpar todos
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lista de denúncias organizadas por status */}
      {Object.entries(reportsByStatus).map(([status, statusReports]) => {
        if (statusReports.length === 0 && filters.status !== status) return null;
        
        return (
          <div key={status} className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-semibold text-gray-800">
                {getStatusLabel(status as ReportStatus)}
                <span className="ml-2 text-sm font-normal text-gray-500">
                  ({statusReports.length})
                </span>
              </h4>
              {statusReports.length > 0 && (
                <button
                  onClick={() => onFilterChange('status', status)}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Ver apenas estas →
                </button>
              )}
            </div>
            
            {statusReports.length === 0 ? (
              <div className="bg-gray-50 p-6 rounded-lg text-center">
                <p className="text-gray-500">
                  Nenhuma denúncia com status "{getStatusLabel(status as ReportStatus)}"
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {statusReports.map((report) => (
                  <ReportCard key={report.id} report={report} />
                ))}
              </div>
            )}
          </div>
        );
      })}

      {/* Mensagem quando não há denúncias */}
      {reports.length === 0 && (
        <div className="bg-white p-8 rounded-lg border border-gray-200 text-center">
          <div className="text-gray-400 text-6xl mb-4">📭</div>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            Nenhuma denúncia encontrada
          </h3>
          <p className="text-gray-500 max-w-md mx-auto">
            {hasActiveFilters() 
              ? 'Nenhuma denúncia corresponde aos filtros aplicados. Tente alterar os filtros.' 
              : 'Não há denúncias registradas no momento.'}
          </p>
          {hasActiveFilters() && (
            <button
              onClick={onClearFilters}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Limpar filtros
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ReportList;