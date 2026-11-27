/**
 * Host half of the Minecraft UI skin.
 *
 * Everything visible lives in the Client half (`client.js`): it stacks a
 * token layer over the active theme and registers three decorations. The Host
 * half only needs to exist so the bundle shows up as one loader entry.
 */
export function apply() {}
