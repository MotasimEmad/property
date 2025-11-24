CREATE MATERIALIZED VIEW category_path_mv AS
SELECT
    cp.id AS category_path_id,
    cp.is_last AS is_last,
    json_object_agg(mln.level_name, path_parts.value) AS selected_category,
    REPLACE(cp.path::text, '.', '/') AS path
FROM
    category_path cp
    JOIN LATERAL unnest(string_to_array(cp.path::text, '.')) WITH ORDINALITY AS path_parts(value, idx) ON TRUE
    JOIN main_level_naming mln ON mln.level = path_parts.idx
GROUP BY cp.id, cp.path;