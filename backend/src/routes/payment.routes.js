
import { Router } from "express";
import {
  initiateDonation,
  paymentSuccess,
  paymentFailed,
  paymentCancelled,
  paymentIpn,
  verifyDonationPayment,
} from "../controllers/payment.controller.js";

const router = Router();



router.get("/verify/:tranId", verifyDonationPayment);

router.post("/donate", initiateDonation);
router.post("/success", paymentSuccess);
router.get("/success", paymentSuccess);
router.post("/fail", paymentFailed);
router.post("/cancel", paymentCancelled);
router.post("/ipn", paymentIpn);

export default router;
