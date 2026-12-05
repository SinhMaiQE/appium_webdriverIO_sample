import LoginFlow from './LoginFlow.js';

/** Flow registry: key -> Flow class, available as `ctx.flows.<key>`. */
export const FLOWS = Object.freeze({
  login: LoginFlow,
});
