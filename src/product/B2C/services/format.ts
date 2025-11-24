interface Section {
    id: number;
    header_title: string;
}

interface Step {
    name: string;
    header_title: string;
    sections: Section[];
}

interface CategoryPathGroupItem {
    id: number;
    data: Step[];
}

export type CategoryPathGroup = CategoryPathGroupItem[];

export async function groupContainersByCategoryPath(
    categoryPaths: any[],
    containers: any[]
): Promise<CategoryPathGroup> {
    const result: CategoryPathGroup = [];

    // Filter categories to only include the ones with the most specific paths
    const lastLevelCategories = categoryPaths.filter(path => {
        const pathStr = path.path || '';
        const depth = (pathStr.match(/\./g) || []).length;
        return depth > 0;
    });

    // Group categories by their last segment
    const categoriesByLastSegment: Record<string, any[]> = {};
    lastLevelCategories.forEach(path => {
        const pathSegments = path.path?.split('.') || [];
        if (pathSegments.length > 0) {
            const lastSegment = pathSegments[pathSegments.length - 1];
            if (!categoriesByLastSegment[lastSegment]) {
                categoriesByLastSegment[lastSegment] = [];
            }
            categoriesByLastSegment[lastSegment].push(path);
        }
    });

    // Pick the deepest path for each last segment
    const leafCategoryIds = new Set<string>();
    Object.keys(categoriesByLastSegment).forEach(lastSegment => {
        const categories = categoriesByLastSegment[lastSegment];
        categories.sort((a, b) => {
            const depthA = (a.path?.match(/\./g) || []).length;
            const depthB = (b.path?.match(/\./g) || []).length;
            return depthB - depthA;
        });
        leafCategoryIds.add(categories[0].id.toString());
    });

    // Group containers by category_path_id
    const containersByCategory = containers.reduce((acc, container) => {
        const categoryPathId = container.category_path_id?.toString();
        if (categoryPathId && leafCategoryIds.has(categoryPathId)) {
            if (!acc[categoryPathId]) {
                acc[categoryPathId] = [];
            }
            acc[categoryPathId].push(container);
        }
        return acc;
    }, {} as Record<string, any[]>);

    // Create steps grouped by step name per category
    Object.entries(containersByCategory).forEach(([categoryPathId, containers]) => {
        const stepGroups: Record<string, any[]> = {};

        // @ts-ignore
        containers.forEach(container => {
            const pathParts = container.path_container?.split('.');
            const stepName = pathParts && pathParts.length > 0 ? pathParts[0] : 'unknown';

            if (!stepGroups[stepName]) {
                stepGroups[stepName] = [];
            }

            stepGroups[stepName].push(container);
        });

        const steps: Step[] = Object.entries(stepGroups).map(([stepName, containers]) => {
            const representative = containers.find(c => c.header_title) || containers[0];

            return {
                name: representative.label || stepName,
                header_title: representative.header_title || "",
                sections: containers.map(container => ({
                    id: container.id,
                    header_title: container.header_title || container.label || ""
                }))
            };
        });

        result.push({
            id: parseInt(categoryPathId, 10),
            data: steps
        });
    });

    return result;
}

export async function groupContainersByCategoryPathForSeed(
    categoryPaths: any[],
    containers: any[]
): Promise<CategoryPathGroup> {
    const result: CategoryPathGroup = [];

    // First, identify which categories are leaf categories (not parent to any other category)
    const allPaths = new Set<string>();
    const parentPaths = new Set<string>();

    // Collect all paths and identify parent paths
    categoryPaths.forEach(categoryPath => {
        const pathStr = categoryPath.path || '';
        allPaths.add(pathStr);

        // Add all parent paths to parentPaths set
        const segments = pathStr.split('.');
        for (let i = 1; i < segments.length; i++) {
            const parentPath = segments.slice(0, i).join('.');
            parentPaths.add(parentPath);
        }
    });

    // Leaf categories are those that aren't parents to any other category
    const leafPathStrings = [...allPaths].filter(path => !parentPaths.has(path));

    // Find the category path objects for the leaf paths
    const leafCategories = categoryPaths.filter(categoryPath =>
        leafPathStrings.includes(categoryPath.path || ''));

    // Process only leaf categories
    for (const leafCategory of leafCategories) {
        const categoryPathId = leafCategory.id.toString();

        // Find all containers for this category path
        const categoryContainers = containers.filter(
            container => container.category_path_id?.toString() === categoryPathId
        );

        // Skip categories with no containers
        if (categoryContainers.length === 0) continue;

        // Group containers by step name (first part of path)
        const stepGroups: Record<string, any[]> = {};

        categoryContainers.forEach(container => {
            const pathParts = container.path_container?.split('.') || [];
            const stepName = pathParts.length > 0 ? pathParts[0] : 'unknown';

            if (!stepGroups[stepName]) {
                stepGroups[stepName] = [];
            }

            stepGroups[stepName].push(container);
        });

        // Create steps from the grouped containers
        const steps: Step[] = Object.entries(stepGroups).map(([stepName, containers]) => {
            // Find a representative container that has useful metadata
            const representative = containers.find(c => c.header_title) || containers[0];

            return {
                name: representative.label || stepName,
                header_title: representative.header_title || "", // Properly set here
                sections: containers.map(container => ({
                    id: container.id,
                    header_title: container.header_title || container.label || ""
                }))
            };
        });

        // Add this category path to the result
        if (steps.length > 0) {
            result.push({
                id: parseInt(categoryPathId, 10),
                data: steps
            });
        }
    }

    return result;
}