// src/types/index.ts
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
  dependentsPresent?: boolean;
  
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