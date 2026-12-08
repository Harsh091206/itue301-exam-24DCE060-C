const EventEmitter = require('events');

class ParcelEventEmitter extends EventEmitter {}

// Single shared emitter instance so producers and listeners share the same event bus
const parcelEvents = new ParcelEventEmitter();

module.exports = parcelEvents;
