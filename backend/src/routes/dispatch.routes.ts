import { Router } from "express";

import {
  createDispatch,
  getDispatches,
  getDispatchById,
  getDispatchBalanceForItem,
  getDispatchesByProductionItem,
  updateDispatch,
  viewDispatchFile,
} from "../controllers/dispatch.controller";

import authMiddleware from "../middlewares/auth.middleware";
import createFirebaseUpload from "../middlewares/firebaseUpload.middleware";
const router = Router();

router.use(authMiddleware);

const dispatchUpload = createFirebaseUpload({
  folder: "toyhub/dispatch",
  visibility: "private",
  maxImageSizeMB: 5,
  allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
});

/* DISPATCH LIST                     */


router.get("/", getDispatches);


/* DISPATCH CREATION                                                          */


router.post("/", createDispatch);


/* DISPATCH BALANCE                                                           */
/*                                                                            */
/* GET /dispatch/production/:productionId/item/:itemId/balance                */
/*                                                                            */
/* Returns:                                                                   */
/* Ordered / Available / Dispatched / Remaining / Dispatchable                */


router.get(
  "/production/:productionId/item/:itemId/balance",
  getDispatchBalanceForItem,
);


/* DISPATCH HISTORY                                                           */
/*                                                                            */
/* GET /dispatch/production/:productionId/item/:itemId/history                */


router.get(
  "/production/:productionId/item/:itemId/history",
  getDispatchesByProductionItem,
);

router.get("/file", viewDispatchFile);

router.post(
  "/upload-carton-photos",
  dispatchUpload.array("photos", 10),
  (req, res) => {
    const files = (req.files || []) as Express.Multer.File[];

    return res.json({
      paths: files.map((file) => file.path),
    });
  },
);

router.post(
  "/upload-challan-photo",
  dispatchUpload.single("photo"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        message: "Challan photo is required.",
      });
    }

    return res.json({
      path: req.file.path,
    });
  },
);

router.get("/file", viewDispatchFile);

router.post(
  "/upload-carton-photos",
  dispatchUpload.array("photos", 10),
  (req, res) => {
    const files = (req.files || []) as Express.Multer.File[];

    return res.json({
      paths: files.map((file) => file.path),
    });
  },
);

router.post(
  "/upload-challan-photo",
  dispatchUpload.single("photo"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        message: "Challan photo is required.",
      });
    }

    return res.json({
      path: req.file.path,
    });
  },
);

router.get("/:id", getDispatchById);


/* SINGLE DISPATCH                                                            */


router.get("/:id", getDispatchById);

router.put("/:id", updateDispatch);

export default router;