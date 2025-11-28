export interface FireflyData {
  firefly_model_name: string;
  firefly_system_number: string;
  $title: string;
  firefly_prod_type: string;
  firefly_prod_name: string;
  firefly_prod_code: string;
}

export interface OutputItem {
  name: string;
  data: FireflyData;
  query: Record<string, string>;
}

export enum ParseStatus {
  IDLE = 'IDLE',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}