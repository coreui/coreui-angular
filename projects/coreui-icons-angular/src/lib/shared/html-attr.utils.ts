import { Renderer2, RendererStyleFlags2 } from '@angular/core';

/**
 * Splits class names on ASCII whitespace, the separators of the `class` attribute.
 * @param classes a whitespace-separated string of class names, or a list of such strings; values that are not
 * strings are skipped
 * @returns the class names, without empty entries
 */
export const splitClasses = (classes: unknown): string[] =>
  (Array.isArray(classes) ? classes : [classes])
    .flatMap((value) => (typeof value === 'string' ? value.split(/[\t\n\f\r ]+/) : []))
    .filter(Boolean);

/**
 * Own keys of a map with their values, without keys set to `undefined`.
 * @param map names mapped to values
 * @returns the name and value pairs
 */
const ownEntries = (map: unknown): [string, unknown][] =>
  Object.entries(map && typeof map === 'object' ? map : {}).filter(([, value]) => value !== undefined);

/**
 * Dash-case form of a style property name, as in the `style` attribute.
 * @param property a style property name in camelCase or dash-case
 * @returns the dash-case name
 */
const dashCase = (property: string): string =>
  property.startsWith('--') ? property : property.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/**
 * Renderer flags for a style property: dash-case for a name with a dash.
 * @param property a style property name in camelCase or dash-case
 * @returns the renderer flags
 */
const styleFlags = (property: string): RendererStyleFlags2 | undefined =>
  property.includes('-') ? RendererStyleFlags2.DashCase : undefined;

/**
 * Property names of a `style` value: style object keys or style string declarations.
 * @param style a style object or a style string
 * @returns the property names, those of a style string in lowercase except for custom properties
 */
const styleProperties = (style: unknown): string[] =>
  typeof style === 'string'
    ? style
        .split(';')
        .map((declaration) => declaration.split(':')[0].trim())
        .map((property) => (property.startsWith('--') ? property : property.toLowerCase()))
        .filter(Boolean)
    : ownEntries(style).map(([property]) => property);

/**
 * The names a map of HTML attributes writes to an element.
 */
export interface HtmlAttributeNames {
  attributes: string[];
  classes: string[];
  styles: string[];
}

/**
 * Names a map of HTML attributes writes: attributes other than `class` and `style`, classes, style properties.
 * @param attributes attribute names mapped to their values
 * @returns the names
 */
export const htmlAttributeNames = (attributes?: Record<string, unknown>): HtmlAttributeNames => {
  const map = Object.fromEntries(ownEntries(attributes));
  return {
    attributes: Object.keys(map).filter((name) => name !== 'class' && name !== 'style'),
    classes: splitClasses(map['class']),
    styles: styleProperties(map['style'])
  };
};

/**
 * Removes the classes, style properties and attributes the previous map wrote,
 * unless the next map or the element's static names have them.
 * @param renderer the renderer that writes to the element
 * @param element the element to write to
 * @param previous the names the previous map wrote
 * @param next the names the next map writes
 * @param kept the static names of the element
 */
export const removeHtmlAttributes = (
  renderer: Renderer2,
  element: Element,
  previous: HtmlAttributeNames | undefined,
  next: HtmlAttributeNames,
  kept: HtmlAttributeNames
): void => {
  const classes = new Set([...next.classes, ...kept.classes]);
  const styles = new Set([...next.styles, ...kept.styles].map(dashCase));
  const attributes = new Set(next.attributes);
  const keptAttributes = new Set(kept.attributes.map((name) => name.toLowerCase()));
  previous?.classes
    .filter((className) => !classes.has(className))
    .forEach((className) => renderer.removeClass(element, className));
  previous?.styles
    .filter((property) => !styles.has(dashCase(property)))
    .forEach((property) => renderer.removeStyle(element, property, styleFlags(property)));
  previous?.attributes
    .filter((name) => !attributes.has(name) && !keptAttributes.has(name.toLowerCase()))
    .forEach((name) => renderer.removeAttribute(element, name));
};

/**
 * Writes the own keys of a map of HTML attributes to an element. `class` adds each class.
 * A `style` object sets each property, a `style` string the attribute. Other values set the attribute.
 * `null` removes it, but changes nothing for `class` and `style`. `undefined` counts as a missing key.
 * @param renderer the renderer that writes to the element
 * @param element the element to write to
 * @param attributes attribute names mapped to their values
 */
export const setHtmlAttributes = (renderer: Renderer2, element: Element, attributes?: Record<string, any>): void => {
  for (const [name, value] of ownEntries(attributes)) {
    if (name === 'class') {
      splitClasses(value).forEach((className) => renderer.addClass(element, className));
    } else if (name === 'style' && typeof value === 'object') {
      for (const [property, propertyValue] of ownEntries(value)) {
        if (property) {
          renderer.setStyle(element, property, propertyValue, styleFlags(property));
        }
      }
    } else if (value === null) {
      renderer.removeAttribute(element, name);
    } else {
      renderer.setAttribute(element, name, value as string);
    }
  }
};
