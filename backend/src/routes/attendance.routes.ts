import express from "express";

import {
  getAttendance,
  getAttendanceById,
  getMyAttendance,
  registerAttendanceEvent,
  registerLabourAttendanceEvent,
  createAttendance,
  updateAttendance,
  deleteAttendance,
  assignEmployeeShift,
  assignLabourShift,
  updateEmployeeWage,
  updateLabourWage,
  getAttendanceCalculations,
  getAttendancePhoto,
} from "../controllers/attendance.controller";

import authMiddleware from "../middlewares/auth.middleware";
import upload from "../middlewares/upload.middleware";
import createFirebaseUpload from "../middlewares/firebaseUpload.middleware";

const router =
  express.Router();

const attendancePhotoUpload = createFirebaseUpload({
  folder: "toyhub/attendance",
  visibility: "private",
  maxImageSizeMB: 5,
  allowedMimeTypes: [
    "image/jpeg",
    "image/png",
    "image/webp",
  ],
});

router.use(
  authMiddleware
);

router.get(
  "/my/today",
  getMyAttendance
);

router.post(
  "/my/event",
  attendancePhotoUpload.single("photo"),
  registerAttendanceEvent
);

router.post(
  "/labour/:labourId/event",
  attendancePhotoUpload.single("photo"),
  registerLabourAttendanceEvent
);

router.patch(
  "/employee/shift",
  assignEmployeeShift
);

router.patch(
  "/labour/shift",
  assignLabourShift
);

router.patch(
  "/employee/:id/wage",
  updateEmployeeWage
);

router.patch(
  "/labour/:id/wage",
  updateLabourWage
);

router.get(
  "/:id/calculations",
  getAttendanceCalculations
);

router.get(
  "/",
  getAttendance
);

router.get(
  "/:id",
  getAttendanceById
);

router.post(
  "/",
  upload.single("photo"),
  createAttendance
);

router.put(
  "/:id",
  upload.single("photo"),
  updateAttendance
);

router.delete(
  "/:id",
  deleteAttendance
);

export default router;