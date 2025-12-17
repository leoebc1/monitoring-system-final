import { initializeApp, FirebaseApp } from "firebase/app";
import { 
  getFirestore, 
  Firestore, 
  collection, 
  onSnapshot, 
  Unsubscribe,
  query,
  orderBy,
  where,
  QueryConstraint,
  Timestamp
} from "firebase/firestore";
import { Report, ReportMode, ReportStatus, PreregisteredData } from "../types";
import { getDeterminedReportMode } from "../utils/formatters";

const firebaseConfig = {
  apiKey: "AIzaSyDLfHdsK2pF_ZBo6mSkYBHLqJfnXph_yjI",
  authDomain: "prontoajuda-1o.firebaseapp.com",
  projectId: "prontoajuda-1o",
  storageBucket: "prontoajuda-1o.firebasestorage.app",
  messagingSenderId: "543631551766",
  appId: "1:543631551766:web:bd9211411370c611867437",
  measurementId: "G-Q338R81NZE"
};

console.log("🔥 Firebase config carregada");

class FirebaseService {
  private app: FirebaseApp;
  private db: Firestore;
  private listeners: Map<string, Unsubscribe> = new Map();

  constructor() {
    try {
      this.app = initializeApp(firebaseConfig);
      this.db = getFirestore(this.app);
      console.log("✅ Firebase conectado com sucesso!");
    } catch (error) {
      console.error("❌ Erro ao inicializar Firebase:", error);
      throw error;
    }
  }

  subscribeToReports(
    callback: (reports: Report[]) => void,
    filters?: {
      mode?: ReportMode;
      status?: ReportStatus;
      hasFirearm?: boolean;
      hasSubstanceAbuse?: boolean;
    }
  ): Unsubscribe {
    try {
      const collectionRef = collection(this.db, 'denuncias');
      
      const constraints: QueryConstraint[] = [
        orderBy('createdAt', 'desc')
      ];
      
      if (filters?.mode) {
        constraints.push(where('reportMode', '==', filters.mode));
      }
      
      if (filters?.status) {
        constraints.push(where('status', '==', filters.status));
      }
      
      if (filters?.hasFirearm !== undefined) {
        constraints.push(where('hasFirearm', '==', filters.hasFirearm));
      }

      if (filters?.hasSubstanceAbuse !== undefined) {
        constraints.push(where('hasSubstanceAbuse', '==', filters.hasSubstanceAbuse));
      }

      const q = query(collectionRef, ...constraints);

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          console.log(`📊 ${snapshot.size} documentos encontrados em 'denuncias'`);
          
          const reports: Report[] = snapshot.docs.map(doc => {
            const data = doc.data();
            console.log(`Processando documento ${doc.id}:`, data);
            
            // Determina o modo da denúncia baseado nos dados pré-registrados
            const reportMode = getDeterminedReportMode(data);
            
            // Extrai dados pré-registrados
            let preregisteredData: PreregisteredData | null = null;
            if (data.preregisteredData) {
              preregisteredData = {
                possuiBO: data.preregisteredData.possuiBO,
                agressorReincidente: data.preregisteredData.agressorReincidente,
                ...data.preregisteredData
              };
            } else if (data.possuiBO || data.agressorReincidente) {
              // Também verifica campos diretos
              preregisteredData = {
                possuiBO: data.possuiBO,
                agressorReincidente: data.agressorReincidente
              };
            }
            
            return {
              id: doc.id,
              title: data.titulo || data.title || `Denúncia ${doc.id.substring(0, 6)}`,
              description: data.descricao || data.description || '',
              reportMode: reportMode, // Usa o modo determinado
              status: data.status || 'unattended',
              
              // Campos booleanos existentes
              hasFirearm: data.hasFirearm || false,
              isRecurring: data.isRecurring || false,
              hasSubstanceAbuse: data.hasSubstanceAbuse || false,
              
              // Novos campos do Firebase
              canReceiveCall: data.canReceiveCall || false,
              isHiding: data.isHiding || false,
              dependentsPresent: data.dependentsPresent || false,
              
              // Dados pré-registrados
              preregisteredData: preregisteredData,
              
              // Localização
              location: {
                address: data.location?.address || 'Endereço não especificado',
                latitude: data.location?.latitude || -23.5505,
                longitude: data.location?.longitude || -46.6333,
                accuracy: data.location?.accuracy || null,
                timestamp: data.location?.timestamp || null
              },
              
              // Informações da vítima
              victimInfo: data.victimInfo || {
                name: data.nomeVitima || 'Não informado',
                age: data.idadeVitima || null,
                phone: data.telefoneVitima || null
              },
              
              // Estado da vítima
              victimStatus: data.victimStatus || data.estadoVitima || 'unknown',
              
              // Datas
              createdAt: data.createdAt ? (data.createdAt.toDate ? data.createdAt.toDate() : data.createdAt) : new Date(),
              updatedAt: data.updatedAt ? (data.updatedAt.toDate ? data.updatedAt.toDate() : data.updatedAt) : new Date(),
              
              // URLs
              aggressorPhotoUrl: data.aggressorPhotoUrl || data.fotoAgressorUrl || null,
              policeReportUrl: data.policeReportUrl || data.boUrl || null,
              
              // ID do usuário
              userId: data.userId || null
            } as Report;
          });
          
          console.log(`✅ ${reports.length} denúncias convertidas`);
          callback(reports);
        },
        (error) => {
          console.error('❌ Erro Firebase:', error);
        }
      );

      const listenerId = `denuncias-${Date.now()}`;
      this.listeners.set(listenerId, unsubscribe);

      return unsubscribe;
    } catch (error) {
      console.error('❌ Erro em subscribeToReports:', error);
      return () => {};
    }
  }

  unsubscribeAll(): void {
    this.listeners.forEach(unsubscribe => unsubscribe());
    this.listeners.clear();
  }

  getDb(): Firestore {
    return this.db;
  }
}

export const firebaseService = new FirebaseService();
export { collection, where, orderBy, Timestamp } from "firebase/firestore";