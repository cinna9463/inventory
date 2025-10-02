import * as query from "../db/queries.js";
import { validationResult } from "express-validator";

// Show all items
export const showAllItems = async (req, res) => {
    try {
        const items = await query.getItems();
        res.render("user/index", { items });
    } catch (err) {
        res.status(500).send("Error fetching items");
    }
};

// Show single item
export const showItem = async (req, res) => {
    try {
        const { id } = req.params;
        const item = await query.getItemById(id);
        if (!item) return res.status(404).send("Item not found");
        res.render("user/show", { item });
    } catch (err) {
        res.status(500).send("Error fetching item");
    }
};

// Show add form
export const showAddForm = async (req, res) => {
    const categories = await query.getCategories();
    res.render("admin/add", { categories, errors: [] });
};

// Handle add form POST with validation
export const addItem = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const categories = await query.getCategories();
        return res.status(400).render("admin/add", {
            categories,
            errors: errors.array(),
        });
    }

    const { name, company, price, categoryId, quantity } = req.body;
    await query.addItem(name, company, price, categoryId, quantity);
    res.redirect("/");
};

// Show update form
export const showUpdateForm = async (req, res) => {
    const items = await query.getItems();
    const categories = await query.getCategories();
    res.render("admin/update", { items, categories, errors: [] });
};

// Handle update form POST with validation
export const updateItem = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const items = await query.getItems();
        const categories = await query.getCategories();
        return res.status(400).render("admin/update", {
            items,
            categories,
            errors: errors.array(),
        });
    }

    const { id, name, company, price, categoryId, quantity } = req.body;
    const fields = {};
    if (name) fields.item_name = name;
    if (company) fields.item_company = company;
    if (price) fields.item_price = price;
    if (categoryId) fields.category_id = categoryId;
    if (quantity !== undefined) fields.quantity = quantity;

    await query.updateItem(id, fields);
    res.redirect("/" + id);
};

// Admin page
export const showAdminPage = (req, res) => {
    res.render("admin/index");
};
