import {DataSource} from "typeorm";

export async function generateNextVersion(dataSource: DataSource): Promise<string> {
    const lastVersionRow = await dataSource
        .getRepository('version_control')
        .createQueryBuilder('version')
        .orderBy('version.id', 'DESC')
        .limit(1)
        .getOne();

    if (!lastVersionRow || !lastVersionRow['version_name']) {
        return '1.0.0';
    }

    const lastVersion = lastVersionRow['version_name']; // e.g., '1.0.9'
    const [major, minor, patch] = lastVersion.split('.').map(Number);

    let newMajor = major;
    let newMinor = minor;
    let newPatch = patch + 1;

    if (newPatch > 9) {
        newPatch = 0;
        newMinor += 1;
    }

    if (newMinor > 9) {
        newMinor = 0;
        newMajor += 1;
    }

    return `${newMajor}.${newMinor}.${newPatch}`;
}