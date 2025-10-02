import pool from "./pool.js";

// 1. Get all items with category + quantity
export const getItems = async () => {
    const res = await pool.query(`
        SELECT i.item_id, i.item_name, i.item_company, i.item_price, 
               c.type AS category, q.count AS quantity
        FROM items i
        JOIN categories c ON i.category_id = c.category_id
        LEFT JOIN quantity q ON i.item_id = q.item_id
    `);
    return res.rows;
};

// 2. Get single item by id
export const getItemById = async (id) => {
    const res = await pool.query(`
        SELECT i.item_id, i.item_name, i.item_company, i.item_price, 
               c.type AS category, q.count AS quantity
        FROM items i
        JOIN categories c ON i.category_id = c.category_id
        LEFT JOIN quantity q ON i.item_id = q.item_id
        WHERE i.item_id = $1
    `, [id]);
    return res.rows[0];
};

// 3. Add new item (insert into items + quantity)
export const addItem = async (name, company, price, categoryId, count) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        // Insert into items
        const itemRes = await client.query(
            `INSERT INTO items (item_name, item_company, item_price, category_id)
             VALUES ($1, $2, $3, $4)
             RETURNING item_id`,
            [name, company, price, categoryId]
        );

        const itemId = itemRes.rows[0].item_id;

        // Insert into quantity
        await client.query(
            `INSERT INTO quantity (item_id, count) VALUES ($1, $2)`,
            [itemId, count]
        );

        await client.query("COMMIT");
        return { item_id: itemId, name, company, price, categoryId, count };
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

// 4. Update item (can update properties + quantity separately)
export const updateItem = async (id, fields) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const { quantity, ...itemFields } = fields;

        // --- Filter out empty strings and undefined values ---
        const cleanedFields = Object.fromEntries(
            Object.entries(itemFields).filter(([_, value]) => value !== "" && value !== undefined && value !== null)
        );

        // --- Update item fields dynamically ---
        if (Object.keys(cleanedFields).length > 0) {
            const keys = Object.keys(cleanedFields);
            const setClause = keys.map((k, i) => `${k} = $${i + 1}`).join(", ");
            const values = keys.map(k => cleanedFields[k]);

            await client.query(
                `UPDATE items SET ${setClause} WHERE item_id = $${keys.length + 1}`,
                [...values, id]
            );
        }

        // --- Update quantity if provided and not empty ---
        if (quantity !== undefined && quantity !== "" && quantity !== null) {
            await client.query(
                `UPDATE quantity SET count = $1 WHERE item_id = $2`,
                [quantity, id]
            );
        }

        await client.query("COMMIT");

        return await getItemById(id); // return updated row
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

// 5. Get all categories (for admin dropdown etc.)
export const getCategories = async () => {
    const res = await pool.query("SELECT * FROM categories ORDER BY type");
    return res.rows;
};
