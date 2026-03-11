import { Worker } from "bullmq";

const connection = {
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: parseInt(process.env.REDIS_PORT || '6379'),
};

export const orderWorker = new Worker(
    'orderQueue',
    async (job) => {
        const { orderId } = job.data;
        console.log(`[Worker] Processing order: ${orderId}`);

        // Simulate heavy work (e.g., generating PDF, sending SMS)
        await new Promise((resolve) => setTimeout(resolve, 3000));

        console.log(`[Worker] Order ${orderId} processed successfully!`);
    },
    { connection }
);

orderWorker.on('completed', (job) => {
    console.log(`[Worker] Job ${job.id} completed`);
});

orderWorker.on('failed', (job, err) => {
    console.log(`[Worker] Job ${job?.id} failed with error: ${err.message}`);
});
