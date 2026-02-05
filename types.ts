
export enum ImageType {
  TECHNICAL = 'technical_concept',
  DATA_CHART = 'data_chart',
  PROCESS_FLOW = 'process_flow',
  ATMOSPHERE = 'atmosphere'
}

export interface ImageSlot {
  id: string;
  paragraphIndex: number;
  type: ImageType;
  prompt: string;
  reason: string;
  generatedUrl?: string;
  isGenerating: boolean;
  altText?: string;
}

export interface ArticleData {
  title: string;
  paragraphs: string[];
  slots: ImageSlot[];
}

export interface AnalysisResponse {
  slots: {
    paragraphIndex: number;
    type: ImageType;
    prompt: string;
    reason: string;
  }[];
}
