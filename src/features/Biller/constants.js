/** Path of the Chrisub delivery webhook on durable-backend. */
export const CHRISUB_WEBHOOK_PATH = "/api/v1/transactions/manage-chrisub-webhook";

/** Path of the FireData transaction-status webhook on durable-backend (the secret is appended as ?key=). */
export const FIREDATA_WEBHOOK_PATH = "/api/v1/transactions/manage-firedata-webhook";

/** Path of the GSUBZ webhook on durable-backend (requests are signed, so there is no secret in the URL). */
export const GSUBZ_WEBHOOK_PATH = "/api/v1/transactions/manage-gsubz-webhook";
