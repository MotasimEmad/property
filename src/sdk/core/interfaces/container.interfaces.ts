export interface ContainerItem {
  id: string;
  name: string;
  label: string;
  path_container: string;
  header_title?: string;
  position: number;
  fields?: ContainerField[];
}
export interface ContainerField {
  id: string;
  attributes: {
    label: string;
    name: string;
    properties: any;
    type: string;
  };
  fieldOptionMap?: {
    filter?: {
      options?: FieldOptionItem[];
    };
  };
  optionChecks?: OptionCheck[];
  fieldCheck?: {
    map_field_id: string;
  };
}
export interface FieldOptionItem {
  id: string;
  value: string;
}
export interface FieldOptionItemResponse {
  data: FieldOptionItem[];
}
export interface OptionCheck {
  check_field_id: string;
  option_id: string;
}
export interface Step {
  id: string;
  name: string;
  position: number;
  header_title: string | null;
  hasImagesSection: boolean | null;
  sections: Section[];
  level: number; // Add this line
}
export interface Section {
  id: string;
  header_title?: string | null;
  name: string;
  show_if?: any;
  position: number;
  fields?: Field[];
  path_depth?: number;
  full_path?: string;
  parent_path?: string;
  subsections?: Section[];
  level: number; // Add this line
}
export interface Field {
  id: string;
  label: string;
  name: string;
  validation_rules: any;
  show_type: string;
  options: FieldOption[];
  effect_on: string[];
  show_if: Record<string, string[]>;
}
export interface FieldOption {
  id: string;
  value: string;
  secret_endpoint: string;
}
export interface TransformedContainerData {
  steps: Step[];
}
export interface TransformedContainerResponseData {
  data: TransformedContainerData;
}
export interface Sections {
  id: number;
  header_title: string;
}
export interface Steps {
  name: string;
  header_title: string;
  sections: Sections[];
}
export interface CategoryPathGroup {
  id: number;
  data: Steps[];
}
