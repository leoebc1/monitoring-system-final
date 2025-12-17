// src/utils/formatters.ts
import { Timestamp } from "firebase/firestore";
import { ReportMode, ReportStatus } from "../types";

// Função para converter Timestamp do Firebase para Date
export const firebaseTimestampToDate = (timestamp: any): Date | null => {
  if (!timestamp) return null;
  
  if (timestamp instanceof Date) {
    return timestamp;
  }
  
  if (timestamp && typeof timestamp.toDate === 'function') {
    return timestamp.toDate();
  }
  
  if (timestamp.seconds && timestamp.nanoseconds) {
    return new Timestamp(timestamp.seconds, timestamp.nanoseconds).toDate();
  }
  
  return null;
};

// Função para formatar tempo relativo
export const formatRelativeTime = (date: Date | null): string => {
  if (!date) return 'Data desconhecida';
  
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) return 'agora mesmo';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} min atrás`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} h atrás`;
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} dias atrás`;
  
  return date.toLocaleDateString('pt-BR');
};

// Função combinada para Firebase
export const formatFirebaseTime = (timestamp: any): string => {
  const date = firebaseTimestampToDate(timestamp);
  return formatRelativeTime(date);
};

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const getReportModeLabel = (mode: ReportMode | string): string => {
  const labels: Record<string, string> = {
    [ReportMode.QUICK]: 'Rápida',
    [ReportMode.DETAILED]: 'Detalhada',
    [ReportMode.PREREGISTERED]: 'Pré-cadastrada',
    'quick': 'Rápida',
    'detailed': 'Detalhada',
    'preregistered': 'Pré-cadastrada'
  };
  return labels[mode] || 'Desconhecido';
};

export const getReportModeIcon = (mode: ReportMode | string): string => {
  const icons: Record<string, string> = {
    [ReportMode.QUICK]: '⚡',
    [ReportMode.DETAILED]: '📋',
    [ReportMode.PREREGISTERED]: '👤',
    'quick': '⚡',
    'detailed': '📋',
    'preregistered': '👤'
  };
  return icons[mode] || '📋';
};

export const getStatusLabel = (status: ReportStatus): string => {
  const labels: Record<ReportStatus, string> = {
    [ReportStatus.UNATTENDED]: 'Não Atendido',
    [ReportStatus.IN_PROGRESS]: 'Em Atendimento',
    [ReportStatus.ATTENDED]: 'Atendido'
  };
  return labels[status];
};

export const getDependentIcon = (dependent: string | boolean): string => {
  if (typeof dependent === 'boolean') {
    return dependent ? '👥' : '👤';
  }
  
  const icons: Record<string, string> = {
    'children': '👶',
    'elderly': '👵',
    'pwd': '♿',
    'true': '👥',
    'false': '👤'
  };
  return icons[dependent] || '👤';
};

export const getDependentLabel = (dependent: string | boolean): string => {
  if (typeof dependent === 'boolean') {
    return dependent ? 'Com dependentes' : 'Sem dependentes';
  }
  
  const labels: Record<string, string> = {
    'children': 'Crianças',
    'elderly': 'Idosos',
    'pwd': 'PCD',
    'true': 'Com dependentes',
    'false': 'Sem dependentes'
  };
  return labels[dependent] || String(dependent);
};

export const getVictimStatusIcon = (status?: string): string => {
  if (!status || status.trim() === '') return '❓';
  
  const icons: Record<string, string> = {
    'unharmed': '✅',
    'injured': '🩹',
    'hiding': '🙈',
    'in_shock': '😵',
    'unable_to_speak': '🔇',
    'stable': '✅',
    'critical': '🚨',
    'unknown': '❓'
  };
  return icons[status.toLowerCase()] || '❓';
};

export const getVictimStatusLabel = (status?: string): string => {
  if (!status || status.trim() === '') return 'Estado desconhecido';
  
  const labels: Record<string, string> = {
    'unharmed': 'Sem ferimentos',
    'injured': 'Ferida',
    'hiding': 'Escondida',
    'in_shock': 'Em choque',
    'unable_to_speak': 'Não pode falar',
    'stable': 'Estável',
    'critical': 'Crítico',
    'unknown': 'Desconhecido'
  };
  return labels[status.toLowerCase()] || status;
};

export const getLocationLink = (latitude: number, longitude: number): string => {
  return `https://www.google.com/maps?q=${latitude},${longitude}`;
};

// Nova função para verificar se há dados pré-registrados
export const hasPreregisteredData = (data: any): boolean => {
  if (!data) return false;
  return data.preregisteredData && Object.keys(data.preregisteredData).length > 0;
};

// Função para obter o modo da denúncia baseado nos dados
export const getDeterminedReportMode = (data: any): ReportMode | string => {
  if (hasPreregisteredData(data)) {
    return ReportMode.PREREGISTERED;
  }
  return data.reportMode || ReportMode.QUICK;
};

// NÃO REPITA estas definições - elas já existem em ../types
// REMOVA estas linhas do seu formatters.ts:
/*
export enum ReportMode {
  QUICK = 'quick',        // Denúncia rápida (apenas localização + urgência)
  DETAILED = 'detailed',  // Denúncia com todas as informações possíveis
  PREREGISTERED = 'preregistered' // Denúncia de vítima pré-cadastrada
}

export enum ReportStatus {
  UNATTENDED = 'unattended',    // Não atendido
  IN_PROGRESS = 'in_progress',  // Em atendimento
  ATTENDED = 'attended'         // Atendido
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  accuracy?: number | null;
  timestamp?: any | null;
}

export interface PreregisteredData {
  possuiBO?: string;
  agressorReincidente?: string;
  [key: string]: any;
}

export interface Report {
  id: string;
  
  // Modo da denúncia (obrigatório)
  reportMode: ReportMode;
  
  // Campos opcionais básicos
  title?: string;
  description?: string;
  
  // Informações da vítima (opcionais)
  victimInfo?: {
    name?: string;
    age?: number;
    phone?: string;
  };
  
  // Campos booleanos críticos
  hasFirearm?: boolean;
  isRecurring?: boolean;
  hasSubstanceAbuse?: boolean;
  
  // Novos campos do Firebase
  canReceiveCall?: boolean;
  isHiding?: boolean;
  dependentsPresent?: boolean; // Corrigido: no seu objeto é boolean, não array
  
  // Dados pré-registrados
  preregisteredData?: PreregisteredData | null;
  
  // Estado da vítima
  victimStatus?: string;
  
  // Documentação
  aggressorPhotoUrl?: string;
  policeReportUrl?: string;
  
  // Localização
  location: Location;
  
  // Status do atendimento
  status: ReportStatus;
  
  // Metadados do sistema
  createdAt: any;
  updatedAt?: any;
  
  // Acompanhamento
  assignedTo?: string;
  responderNotes?: string[];
  followUpRequired?: boolean;
  
  // ID do usuário
  userId?: string;
}
*/