export interface CatWithSubCat {
  id: number;
  name: string;
  label: string;
  level_name: string;
  level: number;
  path: string;
  slug: string;
  is_root: boolean;
  is_end: boolean;
  position: number;
  selected_options: any;
  icon: string | null;
};

export interface RawGroupMap {
  field: { id: number };
  map_field: { id: number };
  container_id?: { id: number };
}

export interface RawOptionCheck {
  field_id: number;
  check_field_id: number;
  option_id: number[];
  container_id: number;
}
