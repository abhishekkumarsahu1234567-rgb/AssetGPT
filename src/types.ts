export interface Document {
  id: string;
  name: string;
  content: string;
  category: "Pumps" | "Motors" | "Boilers" | "Compressors" | "Generators";
  machineName: string;
  uploadDate: string;
  size: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface MaintenanceReport {
  machineName: string;
  issue: string;
  priority: "Low" | "Medium" | "High" | "Critical";
  possibleCauses: string[];
  riskLevel: "Low" | "Medium" | "High" | "Critical" | string;
  recommendations: string[];
  nextServiceDate: string;
}
