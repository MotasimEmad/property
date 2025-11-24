import { InjectRepository } from "@nestjs/typeorm";
import { Attribute } from "src/sdk/core/entity/form/attribute.entity";
import { Container } from "src/sdk/core/entity/form/container.entity";
import { Field } from "src/sdk/core/entity/form/field.entites";
import { CategoryPath } from "src/sdk/core/entity/category/category-path.entity";
import { Repository } from "typeorm";
import { Injectable, OnModuleInit } from "@nestjs/common";

// Property attributes definition with position
export const propertyAttributes = {
    // Property Details attributes
    property_details: [
        { name: 'title', label: 'Title', type: 'input', input_type: 'text', properties: { required: true }, position: 1, field_type: 0 },
        { name: 'title_ar', label: 'Title Arabic', type: 'input', input_type: 'text', properties: { }, position: 2, field_type: 0 },
        { name: 'area', label: 'Area (Square Feet)', type: 'input', input_type: 'number', properties: { required: true }, position: 3, field_type: 0 },
        { name: 'permit_number', label: 'Permit Number', type: 'input', input_type: 'text', properties: { required: true }, position: 4, field_type: 0 },
        { name: 'reference_number', label: 'Reference Number', type: 'reference_number', input_type: 'text', properties: { endpoint: "/properties/b2c/generate_reference_number", required: true }, position: 5, field_type: 0 },
        { name: 'ownership_status', label: 'Ownership Status', type: 'dropdown', input_type: 'dropdown', properties: { required: true }, position: 6, field_type: 0 },
        { name: 'description', label: 'Description', type: 'textarea', input_type: 'textarea', properties: { required: true }, position: 7, field_type: 0 },
        { name: 'description_ar', label: 'Description Arabic', type: 'textarea', input_type: 'textarea', properties: { }, position: 8, field_type: 0 },
        { name: 'occupancy_status', label: 'Occupancy Status', type: 'dropdown', input_type: 'dropdown', properties: { required: true }, position: 9, field_type: 0 },
        { name: 'property_status', label: 'Property Status', type: 'dropdown', input_type: 'dropdown', properties: { required: true }, position: 10, field_type: 2 },
        { name: 'completion_status', label: 'Completion Status', type: 'dropdown', input_type: 'dropdown', properties: { }, position: 11, field_type: 0 },
        { name: 'price', label: 'Price', type: 'input', input_type: 'number', properties: { required: true }, position: 12, field_type: 0 },
    ],

    // Location attributes
    location: [
        { name: 'location', label: 'Location', type: 'location', input_type: 'location', properties: { endpoint: "get_locations", required: true }, position: 13, field_type: 0 },
        { name: 'unit_number', label: 'Unit Number', type: 'input', input_type: 'number', properties: { required: true }, position: 14, field_type: 0 }
    ],

    // Rental details attributes (for Rent transaction type only)
    rental_details: [
        { name: 'minimum_contract_period', label: 'Minimum Contract Period', type: 'input', input_type: 'number', properties: { required: true }, position: 15, field_type: 0 },
        { name: 'vacating_notice_period', label: 'Vacating Notice Period', type: 'input', input_type: 'number', properties: { required: true }, position: 16, field_type: 0 },
        { name: 'maintenance_fee', label: 'Maintenance Fee', type: 'input', input_type: 'number', properties: { required: true }, position: 17, field_type: 0 },
        { name: 'rent_frequency', label: 'Rent Frequency', type: 'dropdown', input_type: 'dropdown', properties: { required: true }, position: 18, field_type: 0 },
        { name: 'paid_by', label: 'Paid By', type: 'dropdown', input_type: 'dropdown', properties: { required: true }, position: 19, field_type: 0 },
        { name: 'rent_is_paid', label: 'Rent Is Paid', type: 'dropdown', input_type: 'dropdown', properties: { required: true }, position: 20, field_type: 0 }
    ],

    amenities: [
        { name: 'recreation_and_family', label: 'Recreation & Family', type: 'amenities', input_type: 'number', properties: {}, position: 21, field_type: 0 },
        { name: 'health_and_fitness', label: 'Health & Fitness', type: 'amenities', input_type: 'number', properties: {}, position: 22, field_type: 0 },
        { name: 'laundry_and_kitchen', label: 'Laundry & Kitchen', type: 'amenities', input_type: 'number', properties: {}, position: 23, field_type: 0 },
        { name: 'business_and_security', label: 'Business & Security', type: 'amenities', input_type: 'number', properties: {}, position: 24, field_type: 0 },
        { name: 'technology', label: 'Technology', type: 'amenities', input_type: 'number', properties: {}, position: 25, field_type: 0 },
        { name: 'cleaning_and_maintenance', label: 'Cleaning & Maintenance', type: 'amenities', input_type: 'number', properties: {}, position: 26, field_type: 0 },
    ],

    miscellaneous: [
        { name: 'pet_policy', label: 'Pet Policy', type: 'dropdown', input_type: 'dropdown', properties: { required: true }, position: 27, field_type: 0 },
        { name: 'other_rooms', label: 'Other Rooms', type: 'input', input_type: 'text', properties: { required: true }, position: 28, field_type: 0 },
        { name: 'land_area', label: 'Land Area', type: 'input', input_type: 'text', properties: { required: true }, position: 29, field_type: 0 },
        { name: 'view', label: 'View', type: 'input', input_type: 'text', properties: { required: true }, position: 30, field_type: 0 },
        { name: 'floor', label: 'Floor', type: 'input', input_type: 'text', properties: { required: true }, position: 31, field_type: 0 }
    ],

    building: [
        { name: 'completion_year', label: 'Completion year', type: 'input', input_type: 'number', properties: { required: true }, position: 32, field_type: 0 },
        { name: 'flooring', label: 'Flooring', type: 'input', input_type: 'number', properties: { required: true }, position: 33, field_type: 0 },
        { name: 'elevators_in_building', label: 'Elevators in Building', type: 'input', input_type: 'number', properties: { required: true }, position: 34, field_type: 0 },
        { name: 'total_floors', label: 'Total Floors', type: 'input', input_type: 'number', properties: { required: true }, position: 35, field_type: 0 },
    ],

    features: [
        { name: 'bathrooms', label: 'Number of Bathrooms', type: 'dropdown', input_type: 'dropdown', properties: { required: true }, position: 36, field_type: 0 },
        { name: 'bedrooms', label: 'Number of Bedrooms', type: 'dropdown', input_type: 'dropdown', properties: { required: true }, position: 37, field_type: 0 },
        { name: 'parking_spaces', label: 'Parking Spaces', type: 'input', input_type: 'number', properties: { required: true }, position: 38, field_type: 0 },
        { name: 'other_main_features', label: 'Other Main Features', type: 'input', input_type: 'text', properties: { required: true }, position: 39, field_type: 0 },
        { name: 'furnishing', label: 'Furnished', type: 'dropdown', input_type: 'dropdown', properties: { required: true }, position: 40, field_type: 0 },
    ],

    // Media attributes
    images: [
        { name: 'media', label: 'Media', type: 'media', input_type: 'media', properties: { endpoint: "/properties/b2c/property_media_upload", required: true }, position: 41 },
    ],
};

@Injectable()
export class PropertyContainerSeederService implements OnModuleInit {
    constructor(
        @InjectRepository(Container) private readonly containerModel: Repository<Container>,
        @InjectRepository(CategoryPath) private readonly categoryPathModel: Repository<CategoryPath>,
        @InjectRepository(Attribute) private readonly attributeModel: Repository<Attribute>,
        @InjectRepository(Field) private readonly fieldModel: Repository<Field>,
    ) { }

    async onModuleInit() {
        try {
            // Uncomment this line to activate seeding when the module initializes
            // await this.seedPropertyContainers();
            // console.log('Property containers and fields seeded successfully!');
        } catch (error) {
            console.error('Error seeding property containers and fields:', error);
        }
    }

    private async seedPropertyContainers() {
        // Get all leaf category paths
        const leafCategories = await this.categoryPathModel.find({ where: { 'is_last': true } });

        console.log(leafCategories);

        // Process each leaf category
        for (const category of leafCategories) {
            await this.createContainersForCategory(category);
        }
    }

    private async createContainersForCategory(category: CategoryPath) {
        // Extract path components
        const pathParts = category.path.toString().split('.');
        const transactionType = pathParts[0]; // 'Rent' or 'Buy'
        const propertyType = pathParts[1]; // 'Residential', 'Commercial', 'Land'
        const lastLevelType = pathParts[pathParts.length - 1]; // Last element in path

        // Generate full category name from all path parts
        const fullCategoryName = pathParts.slice(1).join('_').toLowerCase();

        // Generate container prefix from transaction type and full category name
        const containerPrefix = transactionType.toLowerCase() + '_' + fullCategoryName;

        console.log(`Processing category: ${category.path}, prefix: ${containerPrefix}`);

        // The containers should be created in this order: details, amenities, media

        // 1. DETAILS CONTAINER
        const detailsContainer = await this.createContainer({
            name: `${containerPrefix}_details`,
            label: `${this.capitalizeFirstLetter(lastLevelType)} Details`,
            category_path_id: category.id,
            path_container: `${containerPrefix}_details`,
            header_title: null,
            is_parent: true
        });

        // Create property details sub-container and assign attributes
        const propertyDetailsContainer = await this.createContainer({
            name: `${containerPrefix}_property_details`,
            label: 'Property Details',
            category_path_id: category.id,
            path_container: `${containerPrefix}_details.${containerPrefix}_property_details`,
            header_title: null,
            is_parent: false,
            parent_id: detailsContainer.id
        });

        // Link attributes to property details container
        await this.linkAttributesToContainer(propertyDetailsContainer.id, propertyAttributes.property_details);

        // Create location container and assign attributes
        const locationContainer = await this.createContainer({
            name: `${containerPrefix}_location`,
            label: 'Location & Address',
            category_path_id: category.id,
            path_container: `${containerPrefix}_details.${containerPrefix}_location`,
            header_title: null,
            is_parent: false,
            parent_id: detailsContainer.id
        });

        // Link attributes to location container
        await this.linkAttributesToContainer(locationContainer.id, propertyAttributes.location);

        // Add rental details container only for Rent transaction types
        if (transactionType === 'Rent') {
            const rentalDetailsContainer = await this.createContainer({
                name: `${containerPrefix}_rental_details`,
                label: 'Rental Details',
                category_path_id: category.id,
                path_container: `${containerPrefix}_details.${containerPrefix}_rental_details`,
                header_title: null,
                is_parent: false,
                parent_id: detailsContainer.id
            });

            // Link attributes to rental details container
            await this.linkAttributesToContainer(rentalDetailsContainer.id, propertyAttributes.rental_details);
        }

        // Add miscellaneous details to details container
        const miscellaneousContainer = await this.createContainer({
            name: `${containerPrefix}_miscellaneous`,
            label: 'Miscellaneous Details',
            category_path_id: category.id,
            path_container: `${containerPrefix}_details.${containerPrefix}_miscellaneous`,
            header_title: null,
            is_parent: false,
            parent_id: detailsContainer.id
        });

        // Link attributes to miscellaneous container
        await this.linkAttributesToContainer(miscellaneousContainer.id, propertyAttributes.miscellaneous);

        // 2. AMENITIES CONTAINER
        // Don't create amenities for Land if it's not needed
        if (propertyType !== 'Land' || transactionType !== 'Buy') {
            const amenitiesContainer = await this.createContainer({
                name: `${containerPrefix}_amenities`,
                label: `${this.capitalizeFirstLetter(lastLevelType)} Amenities`,
                category_path_id: category.id,
                path_container: `${containerPrefix}_amenities`,
                header_title: null,
                is_parent: true
            });

            // Add amenities sub-containers only for Residential and Commercial
            if (propertyType === 'Residential' || propertyType === 'Commercial') {
                // Create container for each amenity category
                for (const amenityItem of propertyAttributes.amenities) {
                    const containerName = amenityItem.name;
                    const containerLabel = amenityItem.label;

                    const amenityContainer = await this.createContainer({
                        name: `${containerPrefix}_${containerName}`,
                        label: containerLabel,
                        category_path_id: category.id,
                        path_container: `${containerPrefix}_amenities.${containerPrefix}_${containerName}`,
                        header_title: null,
                        is_parent: false,
                        parent_id: amenitiesContainer.id
                    });

                    // Link the individual amenity attribute to its container
                    await this.linkAttributesToContainer(amenityContainer.id, [amenityItem]);
                }

                // Building container
                const buildingContainer = await this.createContainer({
                    name: `${containerPrefix}_building`,
                    label: 'Building',
                    category_path_id: category.id,
                    path_container: `${containerPrefix}_amenities.${containerPrefix}_building`,
                    header_title: null,
                    is_parent: false,
                    parent_id: amenitiesContainer.id
                });
                await this.linkAttributesToContainer(buildingContainer.id, propertyAttributes.building);

                // Features container
                const featuresContainer = await this.createContainer({
                    name: `${containerPrefix}_features`,
                    label: 'Features',
                    category_path_id: category.id,
                    path_container: `${containerPrefix}_amenities.${containerPrefix}_features`,
                    header_title: null,
                    is_parent: false,
                    parent_id: amenitiesContainer.id
                });
                await this.linkAttributesToContainer(featuresContainer.id, propertyAttributes.features);
            }
        }

        // 3. MEDIA CONTAINER
        const mediaContainer = await this.createContainer({
            name: `${containerPrefix}_media`,
            label: `${this.capitalizeFirstLetter(lastLevelType)} Media`,
            category_path_id: category.id,
            path_container: `${containerPrefix}_media`,
            header_title: null,
            is_parent: true
        });

        // Images container
        const imagesContainer = await this.createContainer({
            name: `${containerPrefix}_images`,
            label: 'Images',
            category_path_id: category.id,
            path_container: `${containerPrefix}_media.${containerPrefix}_images`,
            header_title: null,
            is_parent: false,
            parent_id: mediaContainer.id
        });
        await this.linkAttributesToContainer(imagesContainer.id, propertyAttributes.images);
    }

    private async createContainer(createContainerDto: {
        name: string;
        label: string;
        category_path_id: number;
        path_container: string;
        header_title: string | null;
        is_parent: boolean;
        parent_id?: number;
    }) {
        try {
            // Check if a container with the same name already exists
            const existingContainer = await this.containerModel.findOne({
                where: { name: createContainerDto.name },
            });

            if (existingContainer) {
                console.log(`Container with name ${createContainerDto.name} already exists.`);
                return existingContainer; // Return the existing container if it already exists
            }

            // Create the new container
            // @ts-ignore
            const container = this.containerModel.create({
                name: createContainerDto.name,
                header_title: createContainerDto.header_title,
                label: createContainerDto.label,
                category_path_id: createContainerDto.category_path_id,
                path_container: createContainerDto.path_container,
                parent_id: createContainerDto.parent_id
            });

            // Save the container to the database
            await this.containerModel.save(container);

            console.log(`Container ${createContainerDto.name} created successfully.`);
            return container;
        } catch (error) {
            console.error('Error creating container:', error.message);
            throw new Error(`Failed to create container: ${error.message}`);
        }
    }

    private async linkAttributesToContainer(containerId: number, attributeDataList: any[]) {
        try {
            for (const attributeData of attributeDataList) {
                const attribute = await this.createOrFindAttribute(attributeData);
                await this.createField(containerId, attribute.id, attributeData.position, attributeData.field_type);
            }
            console.log(`Linked ${attributeDataList.length} attributes to container ${containerId}`);
        } catch (error) {
            console.error(`Error linking attributes to container ${containerId}:`, error.message);
        }
    }

    private async createOrFindAttribute(attributeData: {
        name: string,
        label: string,
        type: string,
        input_type: string,
        properties?: any,
        position: number
    }) {
        const existingAttribute = await this.attributeModel.findOne({
            where: { name: attributeData.name },
        });

        if (existingAttribute) {
            return existingAttribute;
        }

        const newAttribute = this.attributeModel.create({
            name: attributeData.name,
            label: attributeData.label,
            type: attributeData.type,
            properties: attributeData.properties || {},
        });

        await this.attributeModel.save(newAttribute);
        console.log(`Attribute ${attributeData.name} created successfully.`);
        return newAttribute;
    }

    private async createField(containerId: number, attributeId: number, position: number, field_type: number) {
        const existingField = await this.fieldModel.findOne({
            where: { container_id: containerId, attribute_id: attributeId },
        });

        if (existingField) {
            // Update position if field already exists
            existingField.position = position;
            await this.fieldModel.save(existingField);
            console.log(`Updated position for existing field (container ID: ${containerId}, attribute ID: ${attributeId}, position: ${position})`);
            return;
        }

        const field = this.fieldModel.create({
            container_id: containerId,
            attribute_id: attributeId,
            position: position, // Save the position in the field
            field_type: field_type
        });

        await this.fieldModel.save(field);
        console.log(`Field linked for container ID: ${containerId}, attribute ID: ${attributeId}, position: ${position}`);
    }

    private capitalizeFirstLetter(string: string) {
        return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
    }
}