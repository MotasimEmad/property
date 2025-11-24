export function isAnyRentalPropertyDefined(o: any): boolean {
    return [
        'rent_frequency',
        'at_minimum_contract_period',
        'at_vacating_notice_period',
        'at_maintenance_fee',
        'paid_by',
        'rent_is_paid'
    ].some(key => o[key] !== undefined);
}

export function isAnyBuyPropertyDefined(o: any): boolean {
    return [
        'financing_availability',
        'at_financing_institute_names'
    ].some(key => o[key] !== undefined);
}

export function isAnyOffPlanPropertyDefined(o: any): boolean {
    return [
        'at_expected_completion_date',
        'sale_type',
        'handover',
        'pre_handover_payment',
        'project_status',
        'project_completion'
    ].some(key => o[key] !== undefined);
}

export function isAnyBuildingDetailsPropertyDefined(o: any): boolean {
    return [
        'at_completion_year',
        'at_flooring',
        'at_elevators_in_building',
        'at_total_floors',
        'at_view',
        'at_parking_spaces',
        'at_service_elevator',
        'prayer_room',
        'reception_waiting_room'
    ].some(key => o[key] !== undefined);
}

export function isAnyFeaturesDetailsPropertyDefined(o: any): boolean {
    return [
        'at_other_main_features',
        'pet_policy',
        'at_other_rooms',
        'atm_facility',
        'at_land_area',
        'maids_rooms',
        'bedrooms',
        'bathrooms',
        'furnishing',
        'option_ids',
        'at_property_business_center'

    ].some(key => o[key] !== undefined);
}

export function isAnyNearByDetailsPropertyDefined(o: any): boolean {
    return Array.isArray(o.near_by) && o.near_by.some(
        (nearBy) => nearBy?.type !== undefined || nearBy?.place !== undefined || nearBy?.distance !== undefined
    );
}
