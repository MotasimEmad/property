import { ViewColumn, ViewEntity } from 'typeorm';

@ViewEntity({ name: 'filter_category_path_mv', synchronize: false })
export class FilterCategoryPathMaterialized {
    @ViewColumn()
    category_path_id: number;

    @ViewColumn()
    selected_category: object;

    @ViewColumn()
    path: string;

}