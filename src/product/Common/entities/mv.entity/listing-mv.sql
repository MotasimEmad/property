CREATE MATERIALIZED VIEW listing_materialized AS
SELECT
    products.id,
    products.product_mirror_id,
    products.cdn_key AS object_id,
    products.at_title,
    products.status,
    products.category_path_id,
    category_path.category_id,
    category_path.path AS category_path,
    category.name AS category_name,
    products.purpose,
    products.property_status,
    products.property_type,
    listing_features.bedrooms,
    listing_features.bathrooms,
    listing_features.furnishing,
    listing_features.amenities,
    listing_rental_details.rent_is_paid,
    listing_rental_details.rent_frequency,
    listing_rental_details.paid_by,
    listing_off_plan_details.sale_type,
    listing_off_plan_details.handover,
    listing_off_plan_details.pre_handover_payment,
    products.price,
    products.area,
    products.address,
    products.at_unit_number,
    products.at_reference_number,
    products."userId" AS user_id,
    products.at_description,
    products.currency,
    products.auto_renew,
    products.is_featured,
    products.created_at,
    products.updated_at,
    listing_timestamps.posted_at,
    listing_reject_details.rejected_type,
    (
        SELECT json_agg(
            json_build_object(
                'id', media.id,
                'url', media.thumbnail_url,
                'position', media."position"
            ) ORDER BY media."position" ASC
        )
        FROM listing_media media
        WHERE media."listingId" = products.id
    ) AS media_json
FROM products
LEFT JOIN listing_features ON listing_features.listing_id = products.id
LEFT JOIN listing_rental_details ON listing_rental_details.listing_id = products.id
LEFT JOIN listing_buy_details ON listing_buy_details.listing_id = products.id
LEFT JOIN listing_off_plan_details ON listing_off_plan_details.listing_id = products.id
LEFT JOIN listing_timestamps ON listing_timestamps.listing_id = products.id
LEFT JOIN listing_reject_details ON listing_reject_details.listing_id = products.id
LEFT JOIN category_path ON category_path.id = products.category_path_id
LEFT JOIN category ON category.id = category_path.category_id;