
import { Router } from "express";

import authMiddleware from "../middlewares/auth.middleware";
import roleMiddleware from "../middlewares/role.middleware";

import createFirebaseUpload from "../middlewares/firebaseUpload.middleware";

import {
  createProduction,
  createProductionFromOrder,
  getProductions,
  getProductionById,
  updateProduction,
  updateProductionItem,
  getMaterialConsumption,
  deleteProduction,
  calculateProduction,
  uploadProductionImage,
} from "../controllers/production.controller";

const router = Router();

const upload = createFirebaseUpload({
  folder: "toyhub/production",
  visibility: "public",
  maxImageSizeMB: 5,
});

router.get(
  "/",
  authMiddleware,
  getProductions
);

router.post(
  "/upload-image",
  authMiddleware,
  roleMiddleware(["FOUNDER", "CRM"]),
  upload.single("image"),
  uploadProductionImage
);

router.post(
  "/",
  authMiddleware,
  roleMiddleware(["FOUNDER", "CRM"]),
  createProduction
);

router.post(
  "/calculate",
  authMiddleware,
  calculateProduction
);

router.post(
  "/from-order/:orderId",
  authMiddleware,
  roleMiddleware(["FOUNDER", "CRM"]),
  createProductionFromOrder
);

router.get(
  "/:id",
  authMiddleware,
  getProductionById
);

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware(["FOUNDER", "CRM"]),
  updateProduction
);

router.put(
  "/:id/items/:itemId",
  authMiddleware,
  roleMiddleware(["FOUNDER", "PRODUCTION"]),
  updateProductionItem
);

router.get(
  "/:id/material-consumption",
  authMiddleware,
  getMaterialConsumption
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware(["FOUNDER", "CRM"]),
  deleteProduction
);

export default router;
