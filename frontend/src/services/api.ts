import Constants from 'expo-constants';

const BASE_URL = Constants.expoConfig?.extra?.apiBaseUrl || 'http://192.168.1.22:8000';

interface AnalyzeRequest {
  user_id: string;
  target_name: string;
  message: string;
  context?: string;
}

interface PersonaRequest {
  user_id: string;
  name: string;
  birth_date?: string;
  gender?: string;
  traits?: string[];
  communication_style?: string;
}

interface MemoryStoreRequest {
  user_id: string;
  target_name: string;
  content: string;
  emotion?: string;
  tags?: string[];
}

interface MemorySearchRequest {
  user_id: string;
  query: string;
  top_k?: number;
}

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = BASE_URL;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`API Error ${res.status}: ${err}`);
    }
    return res.json();
  }

  async analyze(data: AnalyzeRequest) {
    return this.request('/api/analyze', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async createPersona(data: PersonaRequest) {
    return this.request('/api/persona', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async storeMemory(data: MemoryStoreRequest) {
    return this.request('/api/memory/store', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async searchMemory(data: MemorySearchRequest) {
    return this.request('/api/memory/search', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getRelationshipTypes() {
    return this.request('/api/relationship-types');
  }

  async getRiskLevels() {
    return this.request('/api/risk-levels');
  }

  async getPersonaTraits() {
    return this.request('/api/persona/traits');
  }
}

export const api = new ApiClient();