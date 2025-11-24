import { ViewColumn, ViewEntity } from 'typeorm';

@ViewEntity({ name: 'category_path_mv', synchronize: false })
export class CategoryPathMaterialized {
    @ViewColumn()
    category_path_id: number;

    @ViewColumn()
    selected_category: object;

    @ViewColumn()
    path: string;

    @ViewColumn()
    is_last: boolean;

}