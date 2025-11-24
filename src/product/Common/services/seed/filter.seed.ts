import { InjectRepository } from "@nestjs/typeorm";
import { Repository} from "typeorm";
import { Injectable, OnModuleInit } from "@nestjs/common";
import { Filter } from "../../../../sdk/core/entity/filters/filter.entity";
import { Options } from "../../../../sdk/core/entity/filters/option.entity";
import {Attribute} from "../../../../sdk/core/entity/form/attribute.entity";
import {Field} from "../../../../sdk/core/entity/form/field.entites";
import {FieldOptionMap} from "../../../../sdk/core/entity/form/field-option-map.entities";
import {FilterDisplayRule} from "../../../../sdk/core/entity/filters/filter-display-rule.entity";
import {CategoryPath} from "../../../../sdk/core/entity/category/category-path.entity";
import {FilterMap} from "../../../../sdk/core/entity/filters/filter.map";


// Define filter data and their options
export const filterAndOptions = [
    {
        label: 'Categories',
        column: 'categories',
        show_type: 'categories',
        options: []
    },
    {
        label: 'Sub Categories',
        column: 'sub_categories',
        show_type: 'sub_categories',
        options: []
    },
    {
        label: 'Recreation & Family',
        column: 'recreation_and_family',
        show_type: 'choices',
        options: [
            { value: 'Maids Room' },
            { value: 'Balcony Or Terrace' },
            { value: 'Lobby In Building' },
            { value: 'Prayer Room' },
            { value: 'Reception Waiting Room' },
            { value: 'Shared Kitchen' }
        ]
    },
    {
        label: 'Health & Fitness',
        column: 'health_and_fitness',
        show_type: 'choices',
        options: [
            { value: 'Gym Or Health Club' },
            { value: 'Jacuzzi' },
            { value: 'Sauna' },
            { value: 'Steam Room' },
            { value: 'Swimming Pool' },
            { value: 'Facilities For Disabled' }
        ]
    },
    {
        label: 'Laundry & Kitchen',
        column: 'laundry_and_kitchen',
        show_type: 'choices',
        options: [
            { value: 'Laundry Room' },
            { value: 'Laundry Facility' }
        ]
    },
    {
        label: 'Business & Security',
        column: 'business_and_security',
        show_type: 'choices',
        options: [
            { value: 'Business Center' },
            { value: 'Conference Room' },
            { value: 'Security Staff' },
            { value: 'Cctv Security' },
            { value: 'Atm Facility' }
        ]
    },
    {
        label: 'Technology',
        column: 'technology',
        show_type: 'choices',
        options: [
            { value: 'Broadcast Internet' },
            { value: 'Satellite Cable Tv' },
            { value: 'Intercom' },
            { value: 'Document Glazed Windows' }
        ]
    },
    {
        label: 'Cleaning & Maintenance',
        column: 'cleaning_and_maintenance',
        show_type: 'choices',
        options: [
            { value: 'Centrally Air Conditioned' },
            { value: 'Central Heating' },
            { value: 'Electricity Backup' },
            { value: 'Storage Areas' },
            { value: 'Study Room' },
            { value: 'Waste Disposal' },
            { value: 'Maintenance Staff' },
            { value: 'Cleaning Services' }
        ]
    },
    {
        label: 'Purpose',
        column: 'purpose',
        show_type: 'purpose',
        options: [
            { value: 'Rent' },
            { value: 'Buy' }
        ]
    },
    {
        label: 'Bedrooms',
        column: 'bedrooms',
        show_type: 'choices',
        options: [
            { value: 'Studio' },
            { value: '1' },
            { value: '2' },
            { value: '3' },
            { value: '4' },
            { value: '5' },
            { value: '6+' }
        ]
    },
    {
        label: 'Bathrooms',
        column: 'bathrooms',
        show_type: 'choices',
        options: [
            { value: '1' },
            { value: '2' },
            { value: '3' },
            { value: '4' },
            { value: '5' },
            { value: '6+' }
        ]
    },
    {
        label: 'Property Status',
        column: 'property_status',
        show_type: 'choice',
        options: [
            { value: 'Ready' },
            { value: 'Off-Plan' }
        ]
    },
    {
        label: 'Completion Status',
        column: 'completion_status',
        show_type: 'choice',
        options: [
            { value: 'Under 25%' },
            { value: '25 to 50%' }
        ]
    },
    {
        label: 'Ownership Status',
        column: 'ownership_status',
        show_type: 'choice',
        options: [
            { value: 'Freehold' },
            { value: 'Leasehold' }
        ]
    },
    {
        label: 'Rent Frequency',
        column: 'rent_frequency',
        show_type: 'choice',
        options: [
            { value: 'Daily' },
            { value: 'Weekly' },
            { value: 'Monthly' },
            { value: 'Yearly' }
        ]
    },
    {
        label: 'Paid By',
        column: 'paid_by',
        show_type: 'choice',
        options: [
            { value: 'Tenant' },
            { value: 'Landlord' },
            { value: 'Shared' }
        ]
    },
    {
        label: 'Rent Is Paid',
        column: 'rent_is_paid',
        show_type: 'choice',
        options: [
            { value: 'In advance' },
            { value: 'Monthly' },
            { value: 'Quarterly' },
            { value: 'Bi annually' },
            { value: 'Annually' }
        ]
    },
    {
        label: 'Price',
        column: 'price',
        show_type: 'range',
        options: [],
        properties: { min: 0, max: 10000000, suffix: "AED", division: 100 }
    },
    {
        label: 'Area / SQFT',
        column: 'area',
        show_type: 'range',
        options: [],
        properties: { min: 0, max: 35000, suffix: "sqft", division: 50 }
    },
    {
        label: 'Furnishing',
        column: 'furnishing',
        show_type: 'choice',
        options: [
            { value: 'Furnished' },
            { value: 'Unfurnished' }
        ]
    },
    {
        label: 'Listed By',
        column: 'listed_by',
        show_type: 'choice',
        options: [
            { value: 'Landlord' },
            { value: 'Agent' },
            { value: 'Developer' }
        ]
    },
    {
        label: 'Real estate agent',
        column: 'real_estate_agent',
        show_type: 'input',
        options: [],
        properties: { min: 0, max: 35000, suffix: "sqft", division: 50 }
    },
    {
        label: 'Location',
        column: 'location_ids',
        show_type: 'input',
        options: []
    },
    {
        label: 'Sale Type',
        column: 'sale_type',
        show_type: 'choice',
        options: [
            { value: 'Standard sale' },
            { value: 'Foreclosure' },
            { value: 'Short sale' },
            { value: 'Auction' }
        ]
    },
    {
        label: 'Occupancy Status',
        column: 'occupancy_status',
        show_type: 'choice',
        options: [
            { value: 'Vacant' },
            { value: 'Occupied' },
            { value: 'Partially occupied' }
        ]
    }
];

export const filterDisplayRules = [
    {
        filter_label: 'Purpose',
        apply_to_branches: ['Residential', 'Commercial'],
        positions: { 'Residential': 1, 'Commercial': 1 }
    },
    {
        filter_label: 'Categories',
        apply_to_branches: ['Residential', 'Commercial', 'Land'],
        positions: { 'Residential': 2, 'Commercial': 2, 'Land': 1 }
    },
    {
        filter_label: 'Sub Categories',
        apply_to_branches: ['Residential', 'Commercial', 'Land'],
        positions: { 'Residential': 3, 'Commercial': 3, 'Land': 2 }
    },
    {
        filter_label: 'Bedrooms',
        apply_to_branches: ['Residential'],
        positions: { 'Residential': 4 }
    },
    {
        filter_label: 'Bathrooms',
        apply_to_branches: ['Residential', 'Commercial'],
        positions: { 'Residential': 5, 'Commercial': 4 }
    },
    {
        filter_label: 'Price',
        apply_to_branches: ['Residential', 'Commercial', 'Land'],
        positions: { 'Residential': 6, 'Commercial': 5, 'Land': 3 }
    },
];

export const filterMapRelationships = [
    {
        source_filter: 'categories',
        target_filter: 'sub_categories',
        option_id: undefined
    }
];

@Injectable()
export class FilterSeederService implements OnModuleInit {
    constructor(
        @InjectRepository(Filter) private readonly filterModel: Repository<Filter>,
        @InjectRepository(Options) private readonly optionsModel: Repository<Options>,
        @InjectRepository(Attribute) private readonly attributeModel: Repository<Attribute>,
        @InjectRepository(Field) private readonly fieldModel: Repository<Field>,
        @InjectRepository(FieldOptionMap) private readonly fieldOptionMapModel: Repository<FieldOptionMap>,
        @InjectRepository(FilterDisplayRule) private readonly filterDisplayRuleModel: Repository<FilterDisplayRule>,
        @InjectRepository(FilterMap) private readonly filterMapModel: Repository<FilterMap>,
    ) { }

    async onModuleInit() {
        try {
            // await this.seedFiltersWithOptionsAndMappings();
            // await this.seedFilterDisplayRules();
            // await this.seedFilterMaps();
            // console.log('Filters and options seeded successfully!');
        } catch (error) {
            console.error('Error seeding filters and options:', error);
        }
    }

    // private async seedFiltersWithOptionsAndMappings() {
    //     for (const filterData of filterAndOptions) {
    //         // 1. Create or find filter
    //         let filter = await this.filterModel.findOne({ where: { label: filterData.label } });
    //         if (!filter) {
    //             filter = await this.filterModel.save({
    //                 label: filterData.label,
    //                 show_type: filterData.show_type,
    //                 query_param: filterData.column,
    //                 properties: {},
    //             });
    //             console.log(`:white_check_mark: Created filter: ${filter.label}`);
    //         }
    //         // 2. Create options under the filter
    //         for (const optionData of filterData.options) {
    //             const existingOption = await this.optionsModel.findOne({
    //                 where: { filter_id: filter.id, value: optionData.value }
    //             });
    //             if (!existingOption) {
    //                 await this.optionsModel.save({
    //                     filter_id: filter.id,
    //                     value: optionData.value,
    //                 });
    //                 console.log(`:white_check_mark: Added option: ${optionData.value} under filter ${filter.label}`);
    //             }
    //         }
    //         // 3. Find the attribute by label (or name if needed)
    //         const attribute = await this.attributeModel.findOne({where: { name: filter.query_param }});

    //         if (!attribute) {
    //             console.warn(`:warning: Attribute with label '${filter.label}' not found.`);
    //             continue;
    //         }
    //         // 4. Get all fields that use this attribute (could be across containers)
    //         const fields = await this.fieldModel.find({ where: { attribute_id: attribute.id } });
    //         if (!fields.length) {
    //             console.warn(`:warning: No fields found for attribute '${attribute.label}'`);
    //             continue;
    //         }
    //         // 5. Map filter to each field in all containers
    //         for (const field of fields) {
    //             const existingMap = await this.fieldOptionMapModel.findOne({
    //                 where: {
    //                     field_id: field.id,
    //                     filter_id: filter.id,
    //                     container_id: field.container_id,
    //                 }
    //             });
    //             if (!existingMap) {
    //                 await this.fieldOptionMapModel.save({
    //                     field_id: field.id,
    //                     filter_id: filter.id,
    //                     container_id: field.container_id,
    //                 });
    //                 console.log(`:white_check_mark: Mapped '${filter.label}' → field ID ${field.id} in container ${field.container_id}`);
    //             } else {
    //                 console.log(`:warning: Mapping already exists for field ${field.id} in container ${field.container_id}`);
    //             }
    //         }
    //     }
    // }

    // private async seedFilterDisplayRules() {
    //     // Get all filters
    //     const filters = await this.filterModel.find();

    //     // Get all category paths except top level ones using standard SQL
    //     const allCategoryPaths = await this.filterDisplayRuleModel.query(`
    //         SELECT id, path FROM category_path
    //         ORDER BY path
    //     `);

    //     // Filter out top-level paths (those without a dot)
    //     const categoryPaths = allCategoryPaths.filter(catPath => catPath.path.includes('.'));

    //     console.log(`Creating display rules for ${filters.length} filters across ${categoryPaths.length} category paths...`);

    //     // Create a batch of display rules to insert
    //     const displayRulesToInsert: any = [];

    //     // First, prepare entries for all filters in all category paths with is_main = false
    //     for (const filter of filters) {
    //         for (const categoryPath of categoryPaths) {
    //             displayRulesToInsert.push({
    //                 filter_id: filter.id,
    //                 category_path_id: categoryPath.id,
    //                 is_main: false,
    //                 position: 999,
    //                 is_migrated: false
    //             });
    //         }
    //     }

    //     // Batch insert display rules
    //     if (displayRulesToInsert.length > 0) {
    //         try {
    //             // Using raw SQL for bulk insert with ON CONFLICT DO NOTHING
    //             const values = displayRulesToInsert.map(rule =>
    //                 `(${rule.filter_id}, ${rule.category_path_id}, ${rule.is_main}, ${rule.position}, ${rule.is_migrated})`
    //             ).join(',');

    //             await this.filterDisplayRuleModel.query(`
    //     INSERT INTO filter_display_rule (filter_id, category_path_id, is_main, position, is_migrated)
    //     VALUES ${values}
    //     ON CONFLICT (filter_id, category_path_id) DO NOTHING
    //   `);

    //             console.log(`:white_check_mark: Created ${displayRulesToInsert.length} default display rules`);
    //         } catch (error) {
    //             console.error('Error inserting display rules:', error);

    //             // Fallback to individual inserts if bulk insert fails
    //             console.log('Falling back to individual inserts...');
    //             for (const rule of displayRulesToInsert) {
    //                 try {
    //                     const existingRule = await this.filterDisplayRuleModel.findOne({
    //                         where: {
    //                             filter_id: rule.filter_id,
    //                             category_path_id: rule.category_path_id
    //                         }
    //                     });

    //                     if (!existingRule) {
    //                         await this.filterDisplayRuleModel.save(rule);
    //                     }
    //                 } catch (err) {
    //                     console.error('Error on individual insert:', err);
    //                 }
    //             }
    //         }
    //     }

    //     console.log(`Updating main filters based on filterDisplayRules...`);

    //     // Then update specific ones to is_main = true with proper positions
    //     for (const ruleData of filterDisplayRules) {
    //         // Find the filter by its label
    //         const filter = await this.filterModel.findOne({ where: { label: ruleData.filter_label } });

    //         if (!filter) {
    //             console.warn(`:warning: Filter with label '${ruleData.filter_label}' not found.`);
    //             continue;
    //         }

    //         // For each category branch specified in the rule
    //         for (const branch of ruleData.apply_to_branches) {
    //             // Find all category paths that contain this branch
    //             const matchingPaths = categoryPaths.filter(catPath => {
    //                 const pathParts = catPath.path.split('.');
    //                 return pathParts.includes(branch);
    //             });

    //             if (matchingPaths.length === 0) {
    //                 console.warn(`:warning: No category paths found containing '${branch}'`);
    //                 continue;
    //             }

    //             // Update each matching path
    //             for (const matchingPath of matchingPaths) {
    //                 try {
    //                     // Update using standard repository method
    //                     const result = await this.filterDisplayRuleModel.update(
    //                         {
    //                             filter_id: filter.id,
    //                             category_path_id: matchingPath.id
    //                         },
    //                         {
    //                             is_main: true,
    //                             position: ruleData.positions[branch] || 999
    //                         }
    //                     );

    //                     // @ts-ignore
    //                     if (result.affected > 0) {
    //                         console.log(`:white_check_mark: Updated display rule for '${filter.label}' in path '${matchingPath.path}' to main position ${ruleData.positions[branch]}`);
    //                     }
    //                 } catch (error) {
    //                     console.error(`Error updating display rule for '${filter.label}' in path '${matchingPath.path}':`, error);
    //                 }
    //             }
    //         }
    //     }
    // }

    // private async seedFilterMaps() {
    //     for (const relation of filterMapRelationships) {
    //         // Find source filter (the filter that triggers the effect or condition)
    //         const sourceFilter = await this.filterModel.findOne({ where: { show_type: relation.source_filter } });
    //         if (!sourceFilter) {
    //             console.warn(`:warning: Source filter '${relation.source_filter}' not found.`);
    //             continue;
    //         }

    //         // Find target filter (the filter being affected or conditionally shown)
    //         const targetFilter = await this.filterModel.findOne({ where: { show_type: relation.target_filter } });
    //         if (!targetFilter) {
    //             console.warn(`:warning: Target filter '${relation.target_filter}' not found.`);
    //             continue;
    //         }

    //         // Find option_id if specified
    //         let optionId: number | undefined = undefined;
    //         if (relation.option_id) {
    //             const option = await this.optionsModel.findOne({
    //                 where: {
    //                     filter_id: sourceFilter.id,
    //                     value: String(relation.option_id)
    //                 }
    //             });

    //             if (!option) {
    //                 console.warn(`:warning: Option '${relation.option_id}' not found for filter '${relation.source_filter}'.`);
    //                 continue;
    //             }

    //             optionId = option.id;
    //         }

    //         // Check if this relationship already exists
    //         const whereClause: any = {
    //             filter_id: sourceFilter.id,
    //             map_filter_id: targetFilter.id,
    //         };

    //         // Only add option_id to where clause if it's defined
    //         if (optionId !== undefined) {
    //             whereClause.option_id = optionId;
    //         } else {
    //             // For TypeORM to properly query for null values
    //             whereClause.option_id = null;
    //         }

    //         const existingMap = await this.filterMapModel.findOne({
    //             where: whereClause
    //         });

    //         if (!existingMap) {
    //             // Create the filter map relationship
    //             const newFilterMap = this.filterMapModel.create({
    //                 filter_id: sourceFilter.id,
    //                 map_filter_id: targetFilter.id,
    //                 option_id: optionId
    //             });

    //             await this.filterMapModel.save(newFilterMap);

    //             console.log(`:white_check_mark: Created relationship: ${relation.source_filter} ${optionId ? `(option: ${relation.option_id})` : '(all options)'} → ${relation.target_filter}`);
    //         } else {
    //             console.log(`:information_source: Relationship already exists: ${relation.source_filter} → ${relation.target_filter}`);
    //         }
    //     }
    // }
}