/** Just enough of a page for the consent pack: elements, clicks, focus and a dialog. */
export class FakeElement {
  constructor(tag, doc) { Object.assign(this, { tag, doc, children: [], attributes: {}, listeners: {}, text: "", className: "", parent: null }); }
  get textContent() { return this.text + this.children.map((c) => c.textContent).join(" "); }
  set textContent(value) { this.text = value; this.children = []; }
  append(...items) { for (const item of items) { item.parent = this; this.children.push(item); } }
  setAttribute(name, value) { this.attributes[name] = value; }
  addEventListener(type, handler) { this.listeners[type] = handler; }
  click() { this.listeners.click(); }
  focus() { this.doc.activeElement = this; }
  closest(selector) { return this.inside === selector ? this : null; }
  remove() { this.parent.children = this.parent.children.filter((c) => c !== this); }
  replaceWith(other) { other.parent = this.parent; this.parent.children = this.parent.children.map((c) => (c === this ? other : c)); }
  showModal() { this.open = true; }
  close(value) { this.open = false; if (value !== undefined) this.returnValue = value; this.listeners.close(); }
  all(className) { return [...(this.className.split(" ").includes(className) ? [this] : []), ...this.children.flatMap((c) => c.all(className))]; }
}

export function fakeDocument() {
  const doc = { createElement: (tag) => new FakeElement(tag, doc) };
  doc.body = doc.createElement("body");
  doc.activeElement = doc.body;
  return doc;
}
