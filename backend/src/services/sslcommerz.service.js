
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const SSLCommerzPayment = require("sslcommerz-lts");

const getGateway = () => {
  const { SSLCOMMERZ_STORE_ID, SSLCOMMERZ_STORE_PASSWORD } = process.env;

  if (!SSLCOMMERZ_STORE_ID || !SSLCOMMERZ_STORE_PASSWORD) {
    throw new Error("SSLCommerz credentials are not configured.");
  }

  return new SSLCommerzPayment(
    SSLCOMMERZ_STORE_ID,
    SSLCOMMERZ_STORE_PASSWORD,
    process.env.SSLCOMMERZ_IS_LIVE === "true"
  );
};

export const createPaymentSession = async (data) => {
  const gateway = getGateway();
  return gateway.init(data);
};

export const validatePayment = async (valId) => {
  if (!valId) throw new Error("Missing SSLCommerz validation ID.");

  const gateway = getGateway();
  return gateway.validate({ val_id: valId });
};
