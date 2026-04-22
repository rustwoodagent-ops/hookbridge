import { SUPPORTED_EVENTS } from "../constants.js";

export function isSupportedEvent(value) {
  return SUPPORTED_EVENTS.includes(value);
}
