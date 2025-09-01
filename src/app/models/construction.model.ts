export interface ConstructionProperty {
  value: any;
  label: string;
}

export interface ConstructionData {
  samplingTime: string;
  properties: ConstructionProperty[];
}

export interface ConstructionObservation {
  id: number;
  name: string;
  datas: ConstructionData[];
}

export interface UpdateConstructionDataRequest {
  samplingTime: string;
  properties: ConstructionProperty[];
}

export interface SummaryViewItem {
  samplingTime: string;
  projectName: string;
  constructionCount?: number;
  isConstructionCompleted?: boolean;
  lengthOfRoad?: number;
}