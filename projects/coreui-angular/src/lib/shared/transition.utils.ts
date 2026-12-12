/**
 * CSS transitions running on an element.
 * Ignores CSS animations, script animations and descendants' transitions.
 * @param element the element whose own transitions to read
 * @returns the running transitions, empty when the platform has no `getAnimations` (jsdom, server)
 */
export const runningTransitions = (element: Element): Animation[] =>
  element.getAnimations?.().filter((animation) => 'transitionProperty' in animation) ?? [];

/**
 * Waits for the CSS transitions running on an element to finish.
 * Reads them at once: call it right after the style change that starts them.
 * If one is cancelled (replaced by a later style change), reads again and waits for those running then.
 * Ignores CSS animations, script animations and descendants' transitions.
 * @param element the element whose own transitions to wait for
 * @returns a promise that never rejects; it resolves in a microtask when nothing transitions or the platform has no `getAnimations` (jsdom, server)
 */
export const afterTransitions = async (element: Element): Promise<void> => {
  for (let transitions = runningTransitions(element); transitions.length; ) {
    const results = await Promise.allSettled(transitions.map((transition) => transition.finished));
    transitions = results.some(({ status }) => status === 'rejected') ? runningTransitions(element) : [];
  }
};
