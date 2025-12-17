// src/utils/mockData.ts
import { Report, ReportMode, ReportStatus } from '../types';

export const mockReports: Report[] = [
  // ===== DENÚNCIAS COMPLETAS (para referência) =====
  {
    id: '1',
    reportMode: ReportMode.QUICK,
    hasFirearm: true,
    isRecurring: false,
    hasSubstanceAbuse: true,
    dependentsPresent: ['children'],
    victimStatus: 'hiding',
    status: ReportStatus.UNATTENDED,
    location: {
      latitude: -23.5505,
      longitude: -46.6333,
      address: 'Rua da Paz, 123 - Centro, São Paulo - SP',
      accuracy: 50,
      timestamp: new Date()
    },
    victimInfo: {
      name: 'Ana Silva',
      age: 28,
      phone: '(11) 99999-9999'
    },
    createdAt: {
      toDate: () => new Date(Date.now() - 30 * 60 * 1000) // 30 minutos atrás
    }
  },
  {
    id: '2',
    reportMode: ReportMode.DETAILED,
    hasFirearm: false,
    isRecurring: true,
    hasSubstanceAbuse: false,
    dependentsPresent: ['children', 'elderly'],
    victimStatus: 'in_shock',
    status: ReportStatus.IN_PROGRESS,
    location: {
      latitude: -23.5510,
      longitude: -46.6340,
      address: 'Avenida Paulista, 1000 - Bela Vista',
      accuracy: 30,
      timestamp: new Date()
    },
    victimInfo: {
      name: 'Maria Oliveira',
      age: 35,
      phone: '(11) 98888-8888'
    },
    assignedTo: 'Equipe Psicossocial',
    createdAt: {
      toDate: () => new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 horas atrás
    }
  },

  // ===== DENÚNCIAS RÁPIDAS (APENAS LOCALIZAÇÃO) =====
  {
    id: 'quick-001',
    reportMode: ReportMode.QUICK,
    status: ReportStatus.UNATTENDED,
    location: {
      latitude: -23.5632,
      longitude: -46.6543,
      address: 'Parque do Ibirapuera - Portão 7',
      accuracy: 100,
      timestamp: new Date(Date.now() - 5 * 60 * 1000) // 5 minutos atrás
    },
    createdAt: {
      toDate: () => new Date(Date.now() - 5 * 60 * 1000)
    }
  },
  {
    id: 'quick-002',
    reportMode: ReportMode.QUICK,
    status: ReportStatus.UNATTENDED,
    location: {
      latitude: -23.5578,
      longitude: -46.6619,
      address: 'Shopping Morumbi - Estacionamento',
      accuracy: 80,
      timestamp: new Date(Date.now() - 10 * 60 * 1000) // 10 minutos atrás
    },
    createdAt: {
      toDate: () => new Date(Date.now() - 10 * 60 * 1000)
    }
  },
  {
    id: 'quick-003',
    reportMode: ReportMode.QUICK, // SEM TÍTULO
    status: ReportStatus.UNATTENDED,
    location: {
      latitude: -23.5489,
      longitude: -46.6388,
      address: 'Rua Augusta, 1500',
      accuracy: 60,
      timestamp: new Date(Date.now() - 15 * 60 * 1000) // 15 minutos atrás
    },
    createdAt: {
      toDate: () => new Date(Date.now() - 15 * 60 * 1000)
    }
  },
  {
    id: 'quick-004',
    reportMode: ReportMode.QUICK, // SEM TÍTULO E SEM ENDEREÇO
    status: ReportStatus.IN_PROGRESS,
    location: {
      latitude: -23.5433,
      longitude: -46.6299,
      accuracy: 120,
      timestamp: new Date(Date.now() - 20 * 60 * 1000) // 20 minutos atrás
    },
    createdAt: {
      toDate: () => new Date(Date.now() - 20 * 60 * 1000)
    }
  },
  {
    id: 'quick-005',
    reportMode: ReportMode.QUICK,
    status: ReportStatus.ATTENDED,
    location: {
      latitude: -23.5355,
      longitude: -46.6488,
      address: 'Hospital Albert Einstein - Entrada principal',
      accuracy: 40,
      timestamp: new Date(Date.now() - 60 * 60 * 1000) // 1 hora atrás
    },
    createdAt: {
      toDate: () => new Date(Date.now() - 60 * 60 * 1000)
    }
  }
];

export const mockStats = {
  total: mockReports.length,
  byMode: {
    [ReportMode.QUICK]: mockReports.filter(r => r.reportMode === ReportMode.QUICK).length,
    [ReportMode.DETAILED]: mockReports.filter(r => r.reportMode === ReportMode.DETAILED).length,
    [ReportMode.PREREGISTERED]: mockReports.filter(r => r.reportMode === ReportMode.PREREGISTERED).length
  },
  byStatus: {
    [ReportStatus.UNATTENDED]: mockReports.filter(r => r.status === ReportStatus.UNATTENDED).length,
    [ReportStatus.IN_PROGRESS]: mockReports.filter(r => r.status === ReportStatus.IN_PROGRESS).length,
    [ReportStatus.ATTENDED]: mockReports.filter(r => r.status === ReportStatus.ATTENDED).length
  },
  urgentCount: mockReports.filter(r => r.hasFirearm === true).length
};