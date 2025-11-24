import {
  ContainerItem,
  Section,
  Step,
  TransformedContainerData,
  FieldOption,
} from "../interfaces/container.interfaces";
/**
 * Transforms flat container data into a nested structure with steps and sections
 * @param containerData The flat array of container data from database
 * @returns Nested structure with steps containing sections
 */
export async function transformContainerData(
    containerData: ContainerItem[],
): Promise<TransformedContainerData> {
  // Validate input
  if (!Array.isArray(containerData)) {
    throw new Error("Container data must be an array");
  }
  const steps: Step[] = [];
  const sectionsMap: Record<string, Section[]> = {};
  try {
    // First pass: Create steps and collect sections
    for (const item of containerData) {
      if (!item.path_container) {
        console.warn(`Item ${item.id} has no path_container, skipping`);
        continue;
      }
      const pathParts = item.path_container.split(".");
      // Process main steps (no dots in path - these are top-level items)
      if (pathParts.length === 1) {
        steps.push({
          id: item.id,
          name: item.label || item.name, // Fallback to name if label is missing
          header_title: item.header_title || null,
          hasImagesSection: false, // Initialize as false, will update later if needed
          position: item.position,
          level: 1, // Add level 1 for steps
          sections: [],
        });
      }
      // Process sections and subsections (has dots in path)
      if (pathParts.length > 1) {
        const stepName = pathParts[0]; // First part is always the step
        if (!stepName) {
          console.warn(
              `Section ${item.id} has invalid path structure: ${item.path_container}`,
          );
          continue;
        }
        if (Array.isArray(item.fields)) {
          item.fields.forEach((field) => {
            if (!field.attributes) {
              console.warn(`Field ${field.id} has no attributes, skipping`);
              return;
            }
            const fieldOptions: FieldOption[] = [];
            // Only process options if the field is not "model" or "trim"
            if (
                field.attributes.name !== "model" &&
                field.attributes.name !== "trim" &&
                field.fieldOptionMap?.filter?.options
            ) {
              field.fieldOptionMap.filter.options.forEach((option) => {
                fieldOptions.push({
                  id: option.id,
                  value: option.value,
                  secret_endpoint: "",
                });
              });
            }
            // Process option checks for conditional display logic
            const mappedData: Record<string, string[]> = {};
            if (Array.isArray(field.optionChecks)) {
              field.optionChecks.forEach((check) => {
                if (!check.check_field_id) return;
                if (!mappedData[check.check_field_id]) {
                  mappedData[check.check_field_id] = [];
                }
                if (check.option_id) {
                  mappedData[check.check_field_id].push(check.option_id);
                }
              });
            }
          });
        }
        // Create section object with path information
        const section: Section = {
          id: item.id,
          header_title: item.header_title || null,
          name: item.label || item.name, // Fallback to name if label is missing
          position: item.position,
          path_depth: pathParts.length - 1, // How deep in the hierarchy
          full_path: item.path_container, // Store the full path for reference
          parent_path:
              pathParts.length > 1 ? pathParts.slice(0, -1).join(".") : undefined, // The parent path
          level: pathParts.length, // Add level based on path depth - sections are level 2, subsections level 3, etc.
          subsections: [], // Initialize empty subsections array
        };
        // Special case for image sections
        if (
            item.label?.toLowerCase().includes("image") ||
            item.name?.toLowerCase().includes("image")
        ) {
          // Will handle this during hierarchy building
        }
        // Store the section with the step name as the key
        if (!sectionsMap[stepName]) {
          sectionsMap[stepName] = [];
        }
        sectionsMap[stepName].push(section);
      }
    }
    // Second pass: Build hierarchy and match sections to steps
    for (const step of steps) {
      // Try different ways to match the step with its sections
      let allStepSections: Section[] = [];
      // 1. First attempt: Direct match on container name
      const directMatches = containerData
          .filter((item) => !item.path_container.includes("."))
          .find((item) => item.id === step.id);
      if (directMatches && sectionsMap[directMatches.name]) {
        allStepSections = sectionsMap[directMatches.name];
      }
      // 2. Second attempt: Match by normalized name
      else {
        const normalizedStepName = step.name.toLowerCase().replace(/\s+/g, "");
        const matchingContainer = containerData.find(
            (item) =>
                item.label &&
                item.label.toLowerCase().replace(/\s+/g, "") ===
                normalizedStepName &&
                !item.path_container.includes("."),
        );
        if (matchingContainer && sectionsMap[matchingContainer.name]) {
          allStepSections = sectionsMap[matchingContainer.name];
        }
      }
      // Build proper hierarchy for sections and subsections
      step.sections = buildSectionHierarchy(allStepSections);
      // Check if this step has any image sections and update the flag
      step.hasImagesSection = checkForImageSections(step.sections);
    }
    steps.sort((a, b) => a.position - b.position);
    return { steps };
  } catch (error) {
    console.error("Error transforming container data:", error);
    // Return empty steps array instead of throwing to prevent crashes
    return { steps: [] };
  }
}
/**
 * Helper function to build section hierarchy
 * @param allSections All sections belonging to a step
 * @returns Organized top-level sections with proper subsection nesting
 */
function buildSectionHierarchy(allSections: Section[]): Section[] {
  // First, create a map of path to section
  const sectionsByPath: Record<string, Section> = {};
  allSections.forEach((section) => {
    if (section.full_path) {
      sectionsByPath[section.full_path] = {
        ...section,
        subsections: section.subsections ?? [], // Default to empty array if undefined
      };
    }
  });

  const topLevelSections: Section[] = [];

  allSections.forEach((section) => {
    if (!section.full_path) return;

    const sectionWithSubsections = sectionsByPath[section.full_path];

    if (section.path_depth === 1) {
      // Direct child of step
      topLevelSections.push(sectionWithSubsections);
    } else if (section.parent_path && sectionsByPath[section.parent_path]) {
      // Subsection
      const parent = sectionsByPath[section.parent_path];
      parent.subsections = parent.subsections ?? []; // Make sure it's initialized
      parent.subsections.push(sectionWithSubsections);
    }
  });

  const sortSectionsByPosition = (sections: Section[]) => {
    sections.sort((a, b) => a.position - b.position);
    for (const section of sections) {
      if (section.subsections?.length) {
        sortSectionsByPosition(section.subsections);
      }
    }
  };

  sortSectionsByPosition(topLevelSections);

  return topLevelSections;
}

/**
 * Helper function to check for image sections recursively
 * @param sections Array of sections to check
 * @returns Boolean indicating if any section/subsection contains image fields
 */
function checkForImageSections(sections: Section[]): boolean {
  if (!sections || sections.length === 0) {
    return false;
  }
  for (const section of sections) {
    // Check this section
    if (
        section.header_title &&
        section.header_title.toLowerCase().includes("image")
    ) {
      return true;
    }
    // Check subsections recursively
    if (
        section.subsections &&
        section.subsections.length > 0 &&
        checkForImageSections(section.subsections)
    ) {
      return true;
    }
  }
  return false;
}