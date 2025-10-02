import express from "express";
import * as itemsController from "../controllers/itemsController.js";
import { body } from "express-validator";

const router = express.Router();

router.get("/", itemsController.showAllItems);

// Admin routes
router.get("/admin", itemsController.showAdminPage);

router.get("/admin/add", itemsController.showAddForm);
router.post(
    "/admin/add",
    [
        body("name").notEmpty().withMessage("Name is required"),
        body("company").notEmpty().withMessage("Company is required"),
        body("price").isNumeric().withMessage("Price must be a number"),
        body("categoryId").isInt().withMessage("Category is required"),
        body("quantity").isInt({ min: 0 }).withMessage("Quantity must be >= 0"),
    ],
    itemsController.addItem
);

router.get("/admin/update", itemsController.showUpdateForm);
router.post(
    "/admin/update",
    [
        body("id")
            .isInt().withMessage("Item must be selected"),

body("price")
    .trim()
    .custom((value) => value === "" || !isNaN(value))
    .withMessage("Price must be a number"),

body("quantity")
    .trim()
    .custom((value) => {
        if (value === "") return true;
        const num = Number(value);
        return Number.isInteger(num) && num >= 0;
    })
    .withMessage("Quantity must be >= 0"),
    ],
    itemsController.updateItem
);

router.get("/:id", itemsController.showItem);

export default router;
