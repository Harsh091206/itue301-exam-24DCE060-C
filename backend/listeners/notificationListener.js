const parcelEvents = require('../events/parcelEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} | parcel=${trackingId} to=${destinationCity} email=${customerEmail || 'unknown'}`
    );
    // Simulate external SMS gateway latency without blocking the HTTP response
    await delay(2000);
    console.log(
      `[NOTIFY] done ${new Date().toISOString()} | SMS dispatched for ${trackingId}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error ${new Date().toISOString()} | ${err.message}`);
  }
});

// Prevent unhandled 'error' events on the emitter from crashing the Node process
parcelEvents.on('error', (err) => {
  console.error(`[EVENT_BUS] error ${new Date().toISOString()} | ${err.message}`);
});
