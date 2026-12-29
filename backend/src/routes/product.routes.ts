
import { Router } from "express";

import authMiddleware from "../middlewares/auth.middleware";
import roleMiddleware from "../middlewares/role.middleware";

import createFirebaseUpload from "../middlewares/firebaseUpload.middleware";

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductById,
} from "../controllers/product.controller";

const router = Router();

const upload = createFirebaseUpload({
  folder: "toyhub/inventory",
  visibility: "public",
  maxImageSizeMB: 5,
});

router.get(
  "/",
  authMiddleware,
  getProducts
);

router.post(
  "/",
  authMiddleware,
  roleMiddleware(["FOUNDER", "INVENTORY"]),
  upload.single("image"),
  createProduct
);

router.get(
  "/:id",
  authMiddleware,
  getProductById
);

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware(["FOUNDER", "INVENTORY"]),
  upload.single("image"),
  updateProduct
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware(["FOUNDER"]),
  deleteProduct
);

export default router;
