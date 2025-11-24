import {MigrationStatus} from "../enum/common.enum";

export const buildCategoryHierarchyTransformer = (categories) => {
  const root = {};
  if (!(categories.length > 0)) {
    return [];
  }

  categories.forEach((category) => {
    const pathParts = category.path.split(".");
    let currentLevel = root;

    pathParts.forEach((part, index) => {
      const fullPath = pathParts.slice(0, index + 1).join(".");
      if (!currentLevel[part]) {
        const matchedCategory = categories.find(cat => cat.path === fullPath);
        const is_migrated = category.migration_status === MigrationStatus.MIGRATED;

        currentLevel[part] = {
          id: matchedCategory?.id || null,
          category_id: matchedCategory?.category_id || null,
          name: matchedCategory?.name || beautifyPathPart(part),
          is_last: matchedCategory?.is_last || false,
          position: matchedCategory?.position || 0,
          is_migrated: is_migrated,
          sub_category: {},
        };
      }

      currentLevel = currentLevel[part].sub_category;
    });
  });

  return convertToArrayStructure(root, true);
};

const convertToArrayStructure = (obj, isRootLevel = false) => {
  return Object.keys(obj)
      .map((key) => obj[key])
      .sort((a, b) => a.position - b.position)
      .map((node) => {
        const hasChildren = node.sub_category && Object.keys(node.sub_category).length > 0;
        const result = {
          id: node.id,
          category_id: node.category_id,
          name: node.name,
          is_last: node.is_last,
          is_root: isRootLevel,
          can_clone: !hasChildren,
          is_migrated: node.is_migrated,
          position: node?.position,
          sub_category: convertToArrayStructure(node.sub_category),
        };

        if (result.sub_category.length === 0) {
          delete result.sub_category;
        }

        return result;
      });
};

const beautifyPathPart = (part) => {
  return part
      .replace(/_0_/g, " & ")      // Replace _0_ with " & "
      .replace(/_/g, " ")          // Replace _ with space
      .replace(/\b\w/g, c => c.toUpperCase()); // Capitalize each word
};
