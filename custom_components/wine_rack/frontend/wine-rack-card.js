// node_modules/@lit/reactive-element/css-tag.js
var e = globalThis, t = e.ShadowRoot && (e.ShadyCSS === void 0 || e.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, n = Symbol(), r = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, r) {
		if (this._$cssResult$ = !0, r !== n) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, n = this.t;
		if (t && e === void 0) {
			let t = n !== void 0 && n.length === 1;
			t && (e = r.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), t && r.set(n, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, a = (e) => new i(typeof e == "string" ? e : e + "", void 0, n), o = (e, ...t) => new i(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, n), s = (n, r) => {
	if (t) n.adoptedStyleSheets = r.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let t of r) {
		let r = document.createElement("style"), i = e.litNonce;
		i !== void 0 && r.setAttribute("nonce", i), r.textContent = t.cssText, n.appendChild(r);
	}
}, c = t ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return a(t);
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: ee, getOwnPropertyNames: te, getOwnPropertySymbols: ne, getPrototypeOf: re } = Object, d = globalThis, ie = d.trustedTypes, ae = ie ? ie.emptyScript : "", oe = d.reactiveElementPolyfillSupport, f = (e, t) => e, p = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? ae : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, se = (e, t) => !l(e, t), ce = {
	attribute: !0,
	type: String,
	converter: p,
	reflect: !1,
	useDefault: !1,
	hasChanged: se
};
Symbol.metadata ??= Symbol("metadata"), d.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var m = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = ce) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && u(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = ee(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? ce;
	}
	static _$Ei() {
		if (this.hasOwnProperty(f("elementProperties"))) return;
		let e = re(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(f("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(f("properties"))) {
			let e = this.properties, t = [...te(e), ...ne(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(c(e));
		} else e !== void 0 && t.push(c(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return s(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? p : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? p : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? se)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
m.elementStyles = [], m.shadowRootOptions = { mode: "open" }, m[f("elementProperties")] = /* @__PURE__ */ new Map(), m[f("finalized")] = /* @__PURE__ */ new Map(), oe?.({ ReactiveElement: m }), (d.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var h = globalThis, le = (e) => e, g = h.trustedTypes, ue = g ? g.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, de = "$lit$", _ = `lit$${Math.random().toFixed(9).slice(2)}$`, fe = "?" + _, pe = `<${fe}>`, v = document, y = () => v.createComment(""), b = (e) => e === null || typeof e != "object" && typeof e != "function", x = Array.isArray, me = (e) => x(e) || typeof e?.[Symbol.iterator] == "function", S = "[ 	\n\f\r]", C = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, he = /-->/g, ge = />/g, w = RegExp(`>|${S}(?:([^\\s"'>=/]+)(${S}*=${S}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), _e = /'/g, ve = /"/g, ye = /^(?:script|style|textarea|title)$/i, T = ((e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}))(1), E = Symbol.for("lit-noChange"), D = Symbol.for("lit-nothing"), be = /* @__PURE__ */ new WeakMap(), O = v.createTreeWalker(v, 129);
function xe(e, t) {
	if (!x(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ue === void 0 ? t : ue.createHTML(t);
}
var Se = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = C;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === C ? c[1] === "!--" ? o = he : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = w) : (ye.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = w) : o = ge : o === w ? c[0] === ">" ? (o = i ?? C, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? w : c[3] === "\"" ? ve : _e) : o === ve || o === _e ? o = w : o === he || o === ge ? o = C : (o = w, i = void 0);
		let ee = o === w && e[t + 1].startsWith("/>") ? " " : "";
		a += o === C ? n + pe : l >= 0 ? (r.push(s), n.slice(0, l) + de + n.slice(l) + _ + ee) : n + _ + (l === -2 ? t : ee);
	}
	return [xe(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, Ce = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = Se(t, n);
		if (this.el = e.createElement(l, r), O.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = O.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(de)) {
					let t = u[o++], n = i.getAttribute(e).split(_), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Te : r[1] === "?" ? Ee : r[1] === "@" ? De : j
					}), i.removeAttribute(e);
				} else e.startsWith(_) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (ye.test(i.tagName)) {
					let e = i.textContent.split(_), t = e.length - 1;
					if (t > 0) {
						i.textContent = g ? g.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], y()), O.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], y());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === fe) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(_, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += _.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = v.createElement("template");
		return n.innerHTML = e, n;
	}
};
function k(e, t, n = e, r) {
	if (t === E) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = b(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = k(e, i._$AS(e, t.values), i, r)), t;
}
var we = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? v).importNode(t, !0);
		O.currentNode = r;
		let i = O.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new A(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Oe(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = O.nextNode(), a++);
		}
		return O.currentNode = v, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, A = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = D, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = k(this, e, t), b(e) ? e === D || e == null || e === "" ? (this._$AH !== D && this._$AR(), this._$AH = D) : e !== this._$AH && e !== E && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? me(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== D && b(this._$AH) ? this._$AA.nextSibling.data = e : this.T(v.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = Ce.createElement(xe(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new we(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = be.get(e.strings);
		return t === void 0 && be.set(e.strings, t = new Ce(e)), t;
	}
	k(t) {
		x(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(y()), this.O(y()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = le(e).nextSibling;
			le(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, j = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = D, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = D;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = k(this, e, t, 0), a = !b(e) || e !== this._$AH && e !== E, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = k(this, r[n + o], t, o), s === E && (s = this._$AH[o]), a ||= !b(s) || s !== this._$AH[o], s === D ? e = D : e !== D && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === D ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Te = class extends j {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === D ? void 0 : e;
	}
}, Ee = class extends j {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== D);
	}
}, De = class extends j {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = k(this, e, t, 0) ?? D) === E) return;
		let n = this._$AH, r = e === D && n !== D || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== D && (n === D || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Oe = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		k(this, e);
	}
}, ke = {
	M: de,
	P: _,
	A: fe,
	C: 1,
	L: Se,
	R: we,
	D: me,
	V: k,
	I: A,
	H: j,
	N: Ee,
	U: De,
	B: Te,
	F: Oe
};
(0, h.litHtmlPolyfillSupport)?.(Ce, A), (h.litHtmlVersions ??= []).push("3.3.3");
var Ae = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new A(t.insertBefore(y(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, M = globalThis, N = class extends m {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ae(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return E;
	}
};
N._$litElement$ = !0, N.finalized = !0, M.litElementHydrateSupport?.({ LitElement: N }), (0, M.litElementPolyfillSupport)?.({ LitElement: N }), (M.litElementVersions ??= []).push("4.2.2");
// node_modules/@lit/reactive-element/decorators/property.js
var je = {
	attribute: !0,
	type: String,
	converter: p,
	reflect: !1,
	hasChanged: se
}, Me = (e = je, t, n) => {
	let { kind: r, metadata: i } = n, a = globalThis.litPropertyMetadata.get(i);
	if (a === void 0 && globalThis.litPropertyMetadata.set(i, a = /* @__PURE__ */ new Map()), r === "setter" && ((e = Object.create(e)).wrapped = !0), a.set(n.name, e), r === "accessor") {
		let { name: r } = n;
		return {
			set(n) {
				let i = t.get.call(this);
				t.set.call(this, n), this.requestUpdate(r, i, e, !0, n);
			},
			init(t) {
				return t !== void 0 && this.C(r, void 0, e, t), t;
			}
		};
	}
	if (r === "setter") {
		let { name: r } = n;
		return function(n) {
			let i = this[r];
			t.call(this, n), this.requestUpdate(r, i, e, !0, n);
		};
	}
	throw Error("Unsupported decorator location: " + r);
};
function P(e) {
	return (t, n) => typeof n == "object" ? Me(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
// node_modules/@lit/reactive-element/decorators/state.js
function F(e) {
	return P({
		...e,
		state: !0,
		attribute: !1
	});
}
// node_modules/@lit/reactive-element/decorators/base.js
var Ne = (e, t, n) => (n.configurable = !0, n.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, n), n);
// node_modules/@lit/reactive-element/decorators/query.js
function Pe(e, t) {
	return (n, r, i) => {
		let a = (t) => t.renderRoot?.querySelector(e) ?? null;
		if (t) {
			let { get: e, set: t } = typeof r == "object" ? n : i ?? (() => {
				let e = Symbol();
				return {
					get() {
						return this[e];
					},
					set(t) {
						this[e] = t;
					}
				};
			})();
			return Ne(n, r, { get() {
				let n = e.call(this);
				return n === void 0 && (n = a(this), (n !== null || this.hasUpdated) && t.call(this, n)), n;
			} });
		}
		return Ne(n, r, { get() {
			return a(this);
		} });
	};
}
// src/api.ts
var I = {
	red: "Red",
	white: "White",
	rose: "Rosé",
	sparkling: "Sparkling",
	dessert: "Dessert",
	other: "Other"
};
function Fe(e, t) {
	return e.connection.subscribeMessage(t, { type: "wine_rack/subscribe" }, { resubscribe: !1 });
}
function Ie(e, t, n) {
	return e.callWS({
		type: "wine_rack/add_bottle",
		slot: t,
		bottle: n
	});
}
function Le(e, t, n, r) {
	return e.callWS({
		type: "wine_rack/update_bottle",
		slot: t,
		bottle_id: n,
		changes: r
	});
}
function Re(e, t, n, r, i) {
	return e.callWS({
		type: "wine_rack/remove_bottle",
		slot: t,
		bottle_id: n,
		rating: r,
		tasting_note: i
	});
}
function ze(e, t, n, r, i) {
	return e.callWS({
		type: "wine_rack/move_bottle",
		from_slot: t,
		to_slot: n,
		bottle_id: r,
		target_bottle_id: i
	});
}
function Be(e, t, n) {
	return e.callWS({
		type: "wine_rack/update_history_entry",
		entry_id: t,
		changes: n
	});
}
function Ve(e, t) {
	return e.callWS({
		type: "wine_rack/delete_history_entry",
		entry_id: t
	});
}
function He(e, t) {
	return e.callWS({
		type: "wine_rack/read_label",
		photo_id: t
	});
}
async function Ue(e, t) {
	let n = new FormData();
	n.append("photo", t);
	let r = await e.fetchWithAuth("/api/wine_rack/photo", {
		method: "POST",
		body: n
	});
	if (!r.ok) throw await We(r);
	return (await r.json()).photo_id;
}
async function We(e) {
	return e.headers.get("content-type")?.includes("application/json") ? {
		code: (await e.json()).code,
		message: e.statusText
	} : {
		code: e.status === 413 ? "too_large" : "upload_failed",
		message: e.statusText
	};
}
// node_modules/lit-html/directive-helpers.js
var { I: Ge } = ke, Ke = (e) => e === null || typeof e != "object" && typeof e != "function", qe = (e) => e.strings === void 0, Je = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Ye = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Xe = class {
	constructor(e) {}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AT(e, t, n) {
		this._$Ct = e, this._$AM = t, this._$Ci = n;
	}
	_$AS(e, t) {
		return this.update(e, t);
	}
	update(e, t) {
		return this.render(...t);
	}
}, L = (e, t) => {
	let n = e._$AN;
	if (n === void 0) return !1;
	for (let e of n) e._$AO?.(t, !1), L(e, t);
	return !0;
}, R = (e) => {
	let t, n;
	do {
		if ((t = e._$AM) === void 0) break;
		n = t._$AN, n.delete(e), e = t;
	} while (n?.size === 0);
}, Ze = (e) => {
	for (let t; t = e._$AM; e = t) {
		let n = t._$AN;
		if (n === void 0) t._$AN = n = /* @__PURE__ */ new Set();
		else if (n.has(e)) break;
		n.add(e), et(t);
	}
};
function Qe(e) {
	this._$AN === void 0 ? this._$AM = e : (R(this), this._$AM = e, Ze(this));
}
function $e(e, t = !1, n = 0) {
	let r = this._$AH, i = this._$AN;
	if (i !== void 0 && i.size !== 0) {
		if (t) {
			if (Array.isArray(r)) for (let e = n; e < r.length; e++) L(r[e], !1), R(r[e]);
			else r != null && (L(r, !1), R(r));
		} else L(this, e);
	}
}
var et = (e) => {
	e.type == Je.CHILD && (e._$AP ??= $e, e._$AQ ??= Qe);
}, tt = class extends Xe {
	constructor() {
		super(...arguments), this._$AN = void 0;
	}
	_$AT(e, t, n) {
		super._$AT(e, t, n), Ze(this), this.isConnected = e._$AU;
	}
	_$AO(e, t = !0) {
		e !== this.isConnected && (this.isConnected = e, e ? this.reconnected?.() : this.disconnected?.()), t && (L(this, e), R(this));
	}
	setValue(e) {
		if (qe(this._$Ct)) this._$Ct._$AI(e, this);
		else {
			let t = [...this._$Ct._$AH];
			t[this._$Ci] = e, this._$Ct._$AI(t, this, 0);
		}
	}
	disconnected() {}
	reconnected() {}
}, nt = class {
	constructor(e) {
		this.G = e;
	}
	disconnect() {
		this.G = void 0;
	}
	reconnect(e) {
		this.G = e;
	}
	deref() {
		return this.G;
	}
}, rt = class {
	constructor() {
		this.Y = void 0, this.Z = void 0;
	}
	get() {
		return this.Y;
	}
	pause() {
		this.Y ??= new Promise((e) => this.Z = e);
	}
	resume() {
		this.Z?.(), this.Y = this.Z = void 0;
	}
}, it = (e) => !Ke(e) && typeof e.then == "function", at = 0x3fffffff, ot = Ye(class extends tt {
	constructor() {
		super(...arguments), this._$Cwt = at, this._$Cbt = [], this._$CK = new nt(this), this._$CX = new rt();
	}
	render(...e) {
		return e.find((e) => !it(e)) ?? E;
	}
	update(e, t) {
		let n = this._$Cbt, r = n.length;
		this._$Cbt = t;
		let i = this._$CK, a = this._$CX;
		this.isConnected || this.disconnected();
		for (let e = 0; e < t.length && !(e > this._$Cwt); e++) {
			let o = t[e];
			if (!it(o)) return this._$Cwt = e, o;
			e < r && o === n[e] || (this._$Cwt = at, r = 0, Promise.resolve(o).then(async (e) => {
				for (; a.get();) await a.get();
				let t = i.deref();
				if (t !== void 0) {
					let n = t._$Cbt.indexOf(o);
					n > -1 && n < t._$Cwt && (t._$Cwt = n, t.setValue(e));
				}
			}));
		}
		return E;
	}
	disconnected() {
		this._$CK.disconnect(), this._$CX.pause();
	}
	reconnected() {
		this._$CK.reconnect(this), this._$CX.resume();
	}
}), st = 3600, ct = 3e5, lt = /* @__PURE__ */ new Map();
function ut(e, t, n) {
	let r = `/media/local/wine_rack/${t}${n === "thumb" ? "_thumb" : ""}.jpg`, i = lt.get(r);
	if (i && Date.now() < i.expiresAt - ct) return i;
	let a = e.callWS({
		type: "auth/sign_path",
		path: r,
		expires: st
	}).then((e) => e.path), o = {
		url: a,
		src: a.catch(() => (lt.delete(r), D)),
		expiresAt: Date.now() + st * 1e3
	};
	return lt.set(r, o), o;
}
function dt(e, t, n) {
	return ut(e, t, n).src;
}
function z(e, t, n = "") {
	return T`<img src=${ot(dt(e, t, "thumb"), D)} alt=${n} />`;
}
// src/bottle-details.ts
var B = 5;
function V(e, t, n = !0) {
	return new Intl.DateTimeFormat(e.language, {
		day: "numeric",
		month: "short",
		year: n ? "numeric" : void 0,
		timeZone: "UTC"
	}).format(new Date(t));
}
function H(e) {
	return e.vintage ? `${e.name} ${e.vintage}` : e.name;
}
function ft(e) {
	return T`<span aria-label="${e} of ${B}">${"★".repeat(e) + "☆".repeat(B - e)}</span>`;
}
function pt(e, t) {
	return T`
    <div class="rating" role="group" aria-label="Rating">
      ${Array.from({ length: B }, (e, t) => t + 1).map((n) => T`
          <button
            type="button"
            aria-label="${n} of ${B}"
            aria-pressed=${e === n}
            @click=${() => t(e === n ? null : n)}
          >
            ${e !== null && n <= e ? "★" : "☆"}
          </button>
        `)}
    </div>
  `;
}
function mt(e, t, n, r) {
	return T`
    <div class="tasting">
      <span>Rating</span>
      ${pt(e, n)}
    </div>
    <label class="tasting">
      Tasting note
      <textarea
        .value=${t}
        @input=${(e) => r(e.target.value)}
      ></textarea>
    </label>
  `;
}
function ht(e) {
	return [
		e.producer,
		e.type && I[e.type],
		e.region
	].filter(Boolean).join(" · ");
}
function gt(e, t) {
	let n = ht(t);
	return T`
    ${t.photo_id ? z(e, t.photo_id, "Label photo") : D}
    <h3>${H(t)}</h3>
    ${n ? T`<p>${n}</p>` : D}
    <p>Added ${V(e, t.added_at)}</p>
    ${t.notes ? T`<p>Notes: ${t.notes}</p>` : D}
  `;
}
var _t = o`
  .details h3 {
    margin: 12px 0 4px;
  }
  .details p {
    margin: 4px 0;
  }
  .details img {
    display: block;
    width: 128px;
    height: 128px;
    margin: 12px 0;
    object-fit: cover;
    border-radius: 8px;
    background: var(--secondary-background-color);
  }
`, vt = o`
  .tasting {
    display: grid;
    gap: 4px;
    margin-top: 12px;
    color: var(--secondary-text-color);
  }
  .tasting textarea {
    min-height: 72px;
    padding: 8px 12px;
  }
  .rating {
    display: flex;
  }
  .rating button {
    min-width: 44px;
    font-size: 24px;
    color: var(--primary-color);
  }
`, U = o`
  input,
  select,
  textarea {
    box-sizing: border-box;
    width: 100%;
    min-height: 44px;
    padding: 0 12px;
    font: inherit;
    color: var(--primary-text-color);
    background: var(--secondary-background-color);
    border: 1px solid var(--divider-color);
    border-radius: 8px;
  }
`, yt = o`
  dialog {
    box-sizing: border-box;
    width: min(calc(100vw - 16px), 480px);
    max-height: calc(100vh - 32px);
    padding: 16px;
    color: var(--primary-text-color);
    background: var(--card-background-color);
    border: none;
    border-radius: 12px;
  }
  dialog::backdrop {
    background: rgb(0 0 0 / 50%);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  h2 {
    margin: 0;
  }
  .close {
    min-width: 44px;
    font-size: 20px;
    color: var(--secondary-text-color);
  }
  .problem {
    color: var(--error-color);
  }
`, W = o`
  button {
    min-height: 44px;
    font: inherit;
    color: inherit;
    background: none;
    border: none;
    cursor: pointer;
  }
  .primary {
    color: var(--text-primary-color);
    background: var(--primary-color);
    border-radius: 8px;
  }
  .secondary {
    border: 1px solid var(--divider-color);
    border-radius: 8px;
  }
  .actions {
    display: flex;
    gap: 12px;
    margin-top: 16px;
  }
  .actions > * {
    flex: 1;
    padding: 0 12px;
  }
`, bt = o`
  ul {
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
  }
  li + li {
    border-top: 1px solid var(--divider-color);
  }
  li button {
    display: flex;
    gap: 12px;
    width: 100%;
    padding: 8px 0;
    text-align: left;
  }
  img,
  .thumb {
    flex: none;
    width: 48px;
    height: 48px;
    object-fit: cover;
    border-radius: 6px;
    background: var(--secondary-background-color);
  }
  .text {
    display: grid;
    flex: 1;
    gap: 2px;
    min-width: 0;
  }
  .title {
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  .message {
    color: var(--secondary-text-color);
    text-align: center;
  }
`;
// \0@oxc-project+runtime@0.160.0/helpers/esm/decorate.js
function G(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/bottle-form.ts
function xt(e, t, n) {
	let r = Object.entries(t).filter(([e, t]) => t !== null && !n.has(e));
	return {
		...e,
		...Object.fromEntries(r)
	};
}
var K = class extends N {
	constructor(...e) {
		super(...e), this.initial = {}, this.reading = !1, this.saving = !1, this.tasting = !1, this.values = {}, this.typedFields = /* @__PURE__ */ new Set();
	}
	willUpdate(e) {
		e.has("initial") && (this.values = { ...this.initial }, this.typedFields.clear()), e.has("suggested") && this.suggested && (this.values = xt(this.values, this.suggested, this.typedFields));
	}
	setField(e, t) {
		this.typedFields.add(e), this.values = {
			...this.values,
			[e]: t
		};
	}
	submit(e) {
		e.preventDefault();
		let t = (e) => String(this.values[e] ?? "").trim() || null, n = t("vintage"), r = {
			name: t("name") ?? "",
			producer: t("producer"),
			vintage: n === null ? null : Number(n),
			type: t("type"),
			region: t("region"),
			notes: t("notes"),
			added_at: t("added_at") ?? void 0
		};
		this.tasting && (r.rating = this.values.rating ?? null, r.tasting_note = t("tasting_note")), this.dispatchEvent(new CustomEvent("bottle-submit", {
			detail: r,
			bubbles: !0,
			composed: !0
		}));
	}
	renderInput(e, t, n = "text") {
		return T`
      <label>
        ${t}
        <input
          type=${n}
          ?required=${e === "name"}
          .value=${String(this.values[e] ?? "")}
          @input=${(t) => this.setField(e, t.target.value)}
        />
      </label>
    `;
	}
	render() {
		return T`
      <form @submit=${this.submit}>
        ${this.reading ? T`<p class="reading">Reading the label…</p>` : ""}
        ${this.renderInput("name", "Name")} ${this.renderInput("producer", "Producer")}
        ${this.renderInput("vintage", "Vintage", "number")}
        <label>
          Type
          <select @change=${(e) => this.setField("type", e.target.value)}>
            <option value="" ?selected=${!this.values.type}>Unknown</option>
            ${Object.entries(I).map(([e, t]) => T`<option value=${e} ?selected=${this.values.type === e}>${t}</option>`)}
          </select>
        </label>
        ${this.renderInput("region", "Country or region")}
        <label>
          Notes
          <textarea
            .value=${this.values.notes ?? ""}
            @input=${(e) => this.setField("notes", e.target.value)}
          ></textarea>
        </label>
        ${this.renderInput("added_at", "Date added", "date")} ${this.tasting ? this.renderTasting() : ""}
        <button class="primary" type="submit" ?disabled=${this.saving}>Save</button>
      </form>
    `;
	}
	renderTasting() {
		return mt(this.values.rating ?? null, this.values.tasting_note ?? "", (e) => this.values = {
			...this.values,
			rating: e
		}, (e) => this.setField("tasting_note", e));
	}
	static {
		this.styles = [
			U,
			W,
			vt,
			o`
      form {
        display: grid;
        gap: 10px;
      }
      label {
        display: grid;
        gap: 4px;
        color: var(--secondary-text-color);
      }
      textarea {
        min-height: 72px;
        padding: 8px 12px;
      }
      .reading {
        margin: 0;
        color: var(--secondary-text-color);
      }
    `
		];
	}
};
G([P({ attribute: !1 })], K.prototype, "initial", void 0), G([P({ attribute: !1 })], K.prototype, "suggested", void 0), G([P({ type: Boolean })], K.prototype, "reading", void 0), G([P({ type: Boolean })], K.prototype, "saving", void 0), G([P({ type: Boolean })], K.prototype, "tasting", void 0), G([F()], K.prototype, "values", void 0);
// src/previous-picker.ts
var St = 30;
function Ct(e, t) {
	let n = t.trim().toLowerCase();
	return e.name.toLowerCase().includes(n) || (e.producer?.toLowerCase().includes(n) ?? !1);
}
function wt(e, t) {
	let n = [...Object.values(e.bottles).map((e) => ({
		bottle: e,
		date: e.added_at
	})), ...e.history.map((e) => ({
		bottle: e,
		date: e.removed_at
	}))].sort((e, t) => t.date.localeCompare(e.date)), r = /* @__PURE__ */ new Set(), i = [];
	for (let { bottle: e } of n) {
		let n = [
			e.name.toLowerCase(),
			e.producer?.toLowerCase(),
			e.vintage
		].join("|");
		if (r.has(n) || !Ct(e, t)) continue;
		r.add(n);
		let { name: a, producer: o, vintage: s, type: c, region: l, photo_id: u } = e;
		i.push({
			name: a,
			producer: o,
			vintage: s,
			type: c,
			region: l,
			photo_id: u
		});
	}
	return i;
}
var Tt = class extends N {
	constructor(...e) {
		super(...e), this.query = "";
	}
	select(e) {
		this.dispatchEvent(new CustomEvent("previous-selected", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		let e = wt(this.rackState, this.query).slice(0, St);
		return T`
      <input
        type="search"
        placeholder="Search name or producer"
        .value=${this.query}
        @input=${(e) => this.query = e.target.value}
      />
      ${e.length === 0 ? T`<p class="empty">No bottles found.</p>` : D}
      <ul>
        ${e.map((e) => T`
            <li>
              <button @click=${() => this.select(e)}>
                ${e.photo_id ? z(this.hass, e.photo_id) : T`<span class="thumb"></span>`}
                <span>${H(e)}</span>
                <span class="producer">${e.producer ?? ""}</span>
              </button>
            </li>
          `)}
      </ul>
    `;
	}
	static {
		this.styles = [
			U,
			W,
			o`
      ul {
        list-style: none;
        margin: 8px 0 0;
        padding: 0;
        max-height: 50vh;
        overflow-y: auto;
      }
      button {
        display: grid;
        grid-template-columns: 40px 1fr;
        column-gap: 12px;
        align-items: center;
        width: 100%;
        min-height: 56px;
        padding: 6px 4px;
        text-align: left;
        border-bottom: 1px solid var(--divider-color);
      }
      img,
      .thumb {
        grid-row: span 2;
        width: 40px;
        height: 40px;
        object-fit: cover;
        border-radius: 6px;
        background: var(--secondary-background-color);
      }
      .producer,
      .empty {
        color: var(--secondary-text-color);
      }
    `
		];
	}
};
G([P({ attribute: !1 })], Tt.prototype, "rackState", void 0), G([F()], Tt.prototype, "query", void 0);
// src/history-view.ts
var Et = 50;
function Dt(e, t) {
	return e.filter((e) => Ct(e, t));
}
var q = class extends N {
	constructor(...e) {
		super(...e), this.history = [], this.query = "";
	}
	render() {
		if (!this.history.length) return T`<p class="message">No removed bottles yet.</p>`;
		let e = Dt(this.history, this.query);
		return T`
      <input
        type="search"
        placeholder="Search name or producer"
        aria-label="Search history"
        .value=${this.query}
        @input=${(e) => this.query = e.target.value}
      />
      <ul>
        ${e.slice(0, Et).map((e) => this.renderEntry(e))}
      </ul>
      ${e.length ? D : T`<p class="message">No removed bottles match.</p>`}
      ${e.length > Et ? T`<p class="message">Showing the newest ${Et}. Search to find older bottles.</p>` : D}
      ${this.openEntry ? T`<wine-rack-history-dialog
            .hass=${this.hass}
            .entry=${this.openEntry}
            @dialog-closed=${() => this.openEntry = void 0}
          ></wine-rack-history-dialog>` : D}
    `;
	}
	renderEntry(e) {
		return T`
      <li>
        <button @click=${() => this.openEntry = e}>
          ${e.photo_id ? z(this.hass, e.photo_id) : T`<span class="thumb"></span>`}
          <span class="text">
            <span class="title">
              <strong>${H(e)}</strong>
              <span>${e.rating ? ft(e.rating) : ""} ${e.slot}</span>
            </span>
            <span class="dates">
              in ${V(this.hass, e.added_at, !1)} · out ${V(this.hass, e.removed_at, !1)}
            </span>
            ${e.tasting_note ? T`<span class="note">"${e.tasting_note}"</span>` : D}
          </span>
        </button>
      </li>
    `;
	}
	static {
		this.styles = [
			U,
			W,
			bt,
			o`
      .dates,
      .note {
        color: var(--secondary-text-color);
      }
    `
		];
	}
};
G([P({ attribute: !1 })], q.prototype, "history", void 0), G([F()], q.prototype, "query", void 0), G([F()], q.prototype, "openEntry", void 0);
var J = class extends N {
	constructor(...e) {
		super(...e), this.step = "view", this.saving = !1, this.problem = "";
	}
	firstUpdated() {
		this.dialog.showModal();
	}
	announceClosed() {
		let e = this.dialog.returnValue;
		this.dispatchEvent(new CustomEvent("dialog-closed", {
			detail: { message: e },
			bubbles: !0,
			composed: !0
		}));
	}
	async save(e) {
		await this.run(() => Be(this.hass, this.entry.id, e.detail));
	}
	async delete() {
		await this.run(() => Ve(this.hass, this.entry.id));
	}
	async run(e) {
		this.saving = !0;
		try {
			await e(), this.dialog.close();
		} catch (e) {
			this.problem = e.message;
		} finally {
			this.saving = !1;
		}
	}
	render() {
		return T`
      <dialog @close=${this.announceClosed} aria-labelledby="title">
        <header>
          <h2 id="title">${this.entry.slot}</h2>
          <button class="close" aria-label="Close" @click=${() => this.dialog.close()}>✕</button>
        </header>
        ${this.problem ? T`<p class="problem" role="alert">${this.problem}</p>` : D}
        ${this.step === "view" ? this.renderView() : D}
        ${this.step === "edit" ? this.renderEdit() : D}
        ${this.step === "confirm-delete" ? this.renderConfirmDelete() : D}
      </dialog>
    `;
	}
	renderView() {
		let e = this.entry;
		return T`
      <div class="details">
        ${gt(this.hass, e)}
        <p>Removed ${V(this.hass, e.removed_at)}</p>
        ${e.rating ? T`<p>${ft(e.rating)}</p>` : D}
        ${e.tasting_note ? T`<p>Tasting note: ${e.tasting_note}</p>` : D}
      </div>
      <div class="actions">
        <button class="primary" @click=${() => this.step = "edit"}>Edit</button>
        <button class="secondary" @click=${() => this.step = "confirm-delete"}>Delete</button>
      </div>
    `;
	}
	renderEdit() {
		return T`
      <wine-rack-bottle-form
        tasting
        .initial=${this.entry}
        .saving=${this.saving}
        @bottle-submit=${this.save}
      ></wine-rack-bottle-form>
    `;
	}
	renderConfirmDelete() {
		return T`
      <p>Delete ${this.entry.name} from the history? This cannot be undone.</p>
      <div class="actions">
        <button class="secondary" @click=${() => this.step = "view"}>Cancel</button>
        <button class="primary" ?disabled=${this.saving} @click=${this.delete}>Delete</button>
      </div>
    `;
	}
	static {
		this.styles = [
			yt,
			W,
			_t
		];
	}
};
G([P({ attribute: !1 })], J.prototype, "entry", void 0), G([F()], J.prototype, "step", void 0), G([F()], J.prototype, "saving", void 0), G([F()], J.prototype, "problem", void 0), G([Pe("dialog")], J.prototype, "dialog", void 0);
// src/layout.ts
var Ot = "ABCDE", kt = "FGHIJ";
function At(e, t) {
	return `${e}${t}`;
}
function jt() {
	let e = [];
	for (let t = 1; t <= 10; t++) for (let n of [...Ot, ...kt]) e.push(At(n, t));
	return e;
}
var Mt = jt(), Nt = class {
	constructor(e) {
		this.onLift = e;
	}
	press(e, t, n, r, i) {
		this.cancel();
		let a = {
			slot: e,
			occupied: t,
			pointerType: n,
			x: r,
			y: i,
			phase: "pressed"
		};
		this.pressed = a, t && n !== "mouse" && (this.holdTimer = setTimeout(() => this.lift(a), 500));
	}
	move(e, t) {
		let n = this.pressed;
		if (!n || n.phase !== "pressed") return;
		let r = Math.hypot(e - n.x, t - n.y);
		n.pointerType === "mouse" ? this.moveMouse(n, r) : this.moveTouch(n, r);
	}
	release(e) {
		let t = this.pressed;
		return this.cancel(), !t || t.phase === "movedAway" ? { kind: "none" } : t.phase === "pressed" ? {
			kind: "tap",
			slot: t.slot
		} : e === void 0 || e === t.slot ? { kind: "none" } : {
			kind: "move",
			fromSlot: t.slot,
			toSlot: e
		};
	}
	cancel() {
		clearTimeout(this.holdTimer), this.pressed = void 0;
	}
	moveMouse(e, t) {
		t < 5 || (e.occupied ? this.lift(e) : e.phase = "movedAway");
	}
	moveTouch(e, t) {
		t > 10 && (clearTimeout(this.holdTimer), e.phase = "movedAway");
	}
	lift(e) {
		e.phase = "lifted", this.onLift(e.slot);
	}
}, Pt = {
	red: "--red-color",
	white: "--amber-color",
	rose: "--pink-color",
	sparkling: "--yellow-color",
	dessert: "--orange-color",
	other: "--grey-color"
}, Ft = Array.from({ length: 10 }, (e, t) => t + 1), Y = class extends N {
	constructor(...e) {
		super(...e), this.bottles = {}, this.drag = new Nt((e) => this.liftBottle(e)), this.pointerX = 0, this.pointerY = 0, this.cancelDrag = () => {
			this.drag.cancel(), this.endDrag();
		}, this.cancelOnEscape = (e) => {
			e.key === "Escape" && this.cancelDrag();
		}, this.preventScrollWhileLifted = {
			handleEvent: (e) => {
				this.liftedSlot && e.preventDefault();
			},
			passive: !1
		};
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.cancelDrag();
	}
	get targetSlot() {
		if (this.liftedSlot !== void 0 && this.overSlot !== this.liftedSlot) return this.overSlot;
	}
	selectSlot(e) {
		this.dispatchEvent(new CustomEvent("slot-selected", {
			detail: { slot: e },
			bubbles: !0,
			composed: !0
		}));
	}
	announceMove(e, t) {
		this.dispatchEvent(new CustomEvent("bottle-moved", {
			detail: {
				fromSlot: e,
				toSlot: t
			},
			bubbles: !0,
			composed: !0
		}));
	}
	liftBottle(e) {
		this.liftedSlot = e, this.overSlot = e, navigator.vibrate?.(30), window.addEventListener("keydown", this.cancelOnEscape);
	}
	pressSlot(e, t) {
		this.activePointerId === void 0 && (e.pointerType !== "mouse" || e.button === 0) && (e.currentTarget.setPointerCapture(e.pointerId), this.activePointerId = e.pointerId, this.trackPointer(e), this.drag.press(t, t in this.bottles, e.pointerType, e.clientX, e.clientY));
	}
	movePointer(e) {
		e.pointerId === this.activePointerId && (this.drag.move(e.clientX, e.clientY), this.liftedSlot && (this.trackPointer(e), this.overSlot = this.slotAt(e.clientX, e.clientY)));
	}
	releasePointer(e) {
		if (e.pointerId !== this.activePointerId) return;
		let t = this.drag.release(this.slotAt(e.clientX, e.clientY));
		this.endDrag(), t.kind === "tap" && this.selectSlot(t.slot), t.kind === "move" && this.announceMove(t.fromSlot, t.toSlot);
	}
	cancelPointer(e) {
		e.pointerId === this.activePointerId && this.cancelDrag();
	}
	endDrag() {
		this.activePointerId = void 0, this.liftedSlot = void 0, this.overSlot = void 0, window.removeEventListener("keydown", this.cancelOnEscape);
	}
	trackPointer(e) {
		this.pointerX = e.clientX, this.pointerY = e.clientY, this.floating?.style.setProperty("left", `${this.pointerX}px`), this.floating?.style.setProperty("top", `${this.pointerY}px`);
	}
	slotAt(e, t) {
		return this.shadowRoot.elementFromPoint(e, t)?.closest("[data-slot]")?.dataset.slot;
	}
	preventContextMenuOnBottle(e, t) {
		t && e.preventDefault();
	}
	selectByKeyboard(e, t) {
		e.detail === 0 && this.selectSlot(t);
	}
	render() {
		return T`
      <div class="grid" @touchmove=${this.preventScrollWhileLifted}>
        ${Ft.map((e) => T`
            ${[...Ot].map((t) => this.renderSlot(At(t, e)))}
            <span class="block-gap"></span>
            ${[...kt].map((t) => this.renderSlot(At(t, e)))}
          `)}
      </div>
      ${this.liftedSlot ? this.renderLifted(this.liftedSlot) : D}
    `;
	}
	renderSlot(e) {
		let t = this.bottles[e], n = e === this.liftedSlot, r = e === this.targetSlot;
		return T`
      <button
        class="slot ${t ? "occupied" : "empty"} ${n ? "lifted" : ""} ${r ? "target" : ""}"
        data-slot=${e}
        aria-label=${t ? `${e}: ${t.name}` : `${e}: empty`}
        @pointerdown=${(t) => this.pressSlot(t, e)}
        @pointermove=${this.movePointer}
        @pointerup=${this.releasePointer}
        @pointercancel=${this.cancelPointer}
        @contextmenu=${(e) => this.preventContextMenuOnBottle(e, t)}
        @dragstart=${(e) => e.preventDefault()}
        @click=${(t) => this.selectByKeyboard(t, e)}
      >
        ${t ? this.renderBottle(t) : D}
      </button>
    `;
	}
	renderLifted(e) {
		let t = this.bottles[e];
		return T`
      <div class="floating" style="left: ${this.pointerX}px; top: ${this.pointerY}px">
        <span class="thumb">${t ? this.renderBottle(t) : D}</span>
        ${this.targetSlot ? T`<span>→ ${this.targetSlot}</span>` : D}
      </div>
    `;
	}
	renderBottle(e) {
		return T`
      <span class="dot" style="background: var(${Pt[e.type ?? "other"]})"></span>
      ${e.photo_id ? z(this.hass, e.photo_id) : D}
    `;
	}
	static {
		this.styles = o`
    .grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr) 10px repeat(5, 1fr);
      gap: 3px;
    }
    .slot {
      position: relative;
      aspect-ratio: 1;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      border-radius: 6px;
      border: 1px solid var(--divider-color);
      background: none;
      cursor: pointer;
    }
    .slot.occupied {
      border-color: transparent;
      background: var(--secondary-background-color);
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }
    .slot.lifted {
      opacity: 0.4;
    }
    .slot.target {
      outline: 2px solid var(--primary-color);
      outline-offset: 1px;
    }
    .floating {
      position: fixed;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 4px 8px 4px 4px;
      transform: translate(-50%, calc(-100% - 24px));
      pointer-events: none;
      color: var(--primary-text-color);
      font-weight: 500;
      background: var(--card-background-color);
      border-radius: 8px;
      box-shadow: 0 2px 8px rgb(0 0 0 / 40%);
    }
    .thumb {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      overflow: hidden;
      border-radius: 6px;
      background: var(--secondary-background-color);
    }
    img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .dot {
      width: 50%;
      height: 50%;
      border-radius: 50%;
    }
  `;
	}
};
G([P({ attribute: !1 })], Y.prototype, "bottles", void 0), G([F()], Y.prototype, "liftedSlot", void 0), G([F()], Y.prototype, "overSlot", void 0), G([Pe(".floating")], Y.prototype, "floating", void 0);
// src/rack-list.ts
var It = {
	name: "Sort by name",
	vintage: "Sort by vintage",
	added: "Sort by date added",
	slot: "Sort by slot"
};
function Lt(e) {
	return e.type ?? "other";
}
function Rt(e, t) {
	return Mt.indexOf(e.slot) - Mt.indexOf(t.slot);
}
function X(e, t) {
	return e.name.localeCompare(t.name) || Rt(e, t);
}
function zt(e, t) {
	return e.vintage === t.vintage ? 0 : e.vintage === null ? 1 : t.vintage === null ? -1 : e.vintage - t.vintage;
}
function Bt(e, t) {
	return t.added_at.localeCompare(e.added_at);
}
var Vt = {
	name: X,
	vintage: (e, t) => zt(e, t) || X(e, t),
	added: (e, t) => Bt(e, t) || X(e, t),
	slot: Rt
};
function Ht(e, t, n, r) {
	return Object.entries(e).map(([e, t]) => ({
		...t,
		slot: e
	})).filter((e) => Ct(e, t) && (n === null || Lt(e) === n)).sort(Vt[r]);
}
function Ut(e) {
	let t = [];
	for (let n of Object.keys(I)) {
		let r = Object.values(e).filter((e) => Lt(e) === n).length;
		r > 0 && t.push([n, r]);
	}
	return t;
}
var Z = class extends N {
	constructor(...e) {
		super(...e), this.bottles = {}, this.query = "", this.type = null, this.sort = "name";
	}
	willUpdate(e) {
		e.has("bottles") && this.type !== null && !this.hasBottlesOfType(this.type) && (this.type = null);
	}
	hasBottlesOfType(e) {
		return Object.values(this.bottles).some((t) => Lt(t) === e);
	}
	selectSlot(e) {
		this.dispatchEvent(new CustomEvent("slot-selected", {
			detail: { slot: e },
			bubbles: !0,
			composed: !0
		}));
	}
	toggleType(e) {
		this.type = this.type === e ? null : e;
	}
	render() {
		if (!Object.keys(this.bottles).length) return T`<p class="message">The rack is empty.</p>`;
		let e = Ht(this.bottles, this.query, this.type, this.sort);
		return T`
      <div class="controls">
        <input
          type="search"
          placeholder="Search name or producer"
          aria-label="Search the rack"
          .value=${this.query}
          @input=${(e) => this.query = e.target.value}
        />
        <select
          aria-label="Sort"
          @change=${(e) => this.sort = e.target.value}
        >
          ${Object.entries(It).map(([e, t]) => T`<option value=${e} ?selected=${this.sort === e}>${t}</option>`)}
        </select>
      </div>
      <div class="chips" role="group" aria-label="Filter by type">
        ${Ut(this.bottles).map(([e, t]) => this.renderChip(e, t))}
      </div>
      <ul>
        ${e.map((e) => this.renderBottle(e))}
      </ul>
      ${e.length ? D : T`<p class="message">No bottles match.</p>`}
    `;
	}
	renderChip(e, t) {
		return T`
      <button class="chip" aria-pressed=${this.type === e} @click=${() => this.toggleType(e)}>
        <span class="dot" style="background: var(${Pt[e]})"></span>
        ${I[e]} ${t}
      </button>
    `;
	}
	renderBottle(e) {
		let t = ht(e);
		return T`
      <li>
        <button @click=${() => this.selectSlot(e.slot)}>
          ${e.photo_id ? z(this.hass, e.photo_id) : T`<span class="thumb"></span>`}
          <span class="text">
            <span class="title">
              <span>${H(e)}</span>
              <strong>${e.slot}</strong>
            </span>
            ${t ? T`<span class="meta">${t}</span>` : D}
            <span class="meta">added ${V(this.hass, e.added_at, !1)}</span>
          </span>
        </button>
      </li>
    `;
	}
	static {
		this.styles = [
			U,
			W,
			bt,
			o`
      .controls {
        display: flex;
        gap: 8px;
      }
      .controls select {
        width: auto;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 8px;
      }
      .chip {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 0 12px;
        border: 1px solid var(--divider-color);
        border-radius: 22px;
      }
      .chip[aria-pressed="true"] {
        border-color: var(--primary-color);
        background: var(--secondary-background-color);
      }
      .dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
      }
      .meta {
        color: var(--secondary-text-color);
      }
    `
		];
	}
};
G([P({ attribute: !1 })], Z.prototype, "bottles", void 0), G([F()], Z.prototype, "query", void 0), G([F()], Z.prototype, "type", void 0), G([F()], Z.prototype, "sort", void 0);
// src/rack-subscription.ts
var Wt = 5e3, Gt = ["not_loaded", "unknown_command"], Kt = class {
	constructor(e, t) {
		this.onState = e, this.onNotLoaded = t, this.running = !1, this.subscribing = !1, this.subscribeAfterReconnect = () => {
			this.unsubscribe = void 0, clearTimeout(this.retryTimer), this.subscribe();
		};
	}
	start(e) {
		this.hass = e, this.running || (this.running = !0, e.connection.addEventListener("ready", this.subscribeAfterReconnect), this.subscribe());
	}
	stop() {
		this.running = !1, clearTimeout(this.retryTimer), this.hass?.connection.removeEventListener("ready", this.subscribeAfterReconnect), this.unsubscribe?.(), this.unsubscribe = void 0;
	}
	async subscribe() {
		if (this.running && this.hass && !this.subscribing && !this.unsubscribe) {
			this.subscribing = !0;
			try {
				let e = await Fe(this.hass, this.onState);
				this.running ? this.unsubscribe = e : e();
			} catch (e) {
				if (!Gt.includes(e.code)) throw e;
				this.running && (this.onNotLoaded(), this.retryTimer = setTimeout(() => this.subscribe(), Wt));
			} finally {
				this.subscribing = !1;
			}
		}
	}
}, qt = "This slot was just filled on another device", Jt = "This bottle was just changed on another device", Yt = "Couldn't read the label, fill it in yourself", Xt = "No AI service is set up to read labels, fill it in yourself", Zt = "Reading the label took too long, fill it in yourself", Qt = "This photo could not be used, fill it in yourself", $t = 100;
function en(e) {
	return e.code === "no_ai_task" ? Xt : e.code === "timeout" ? Zt : e.code === "failed" ? tn(e.message) : Yt;
}
function tn(e) {
	return e ? `The AI service refused the request (${nn(e)}), fill it in yourself` : "The AI service refused the request, fill it in yourself";
}
function nn(e) {
	return e.length <= $t ? e : `${e.slice(0, $t)}…`;
}
var Q = class extends N {
	constructor(...e) {
		super(...e), this.slot = "", this.bottle = null, this.step = "start", this.prefill = {}, this.photoId = null, this.reading = !1, this.uploading = !1, this.saving = !1, this.problem = "", this.rating = null, this.tastingNote = "";
	}
	willUpdate() {
		!this.hasUpdated && this.bottle && (this.step = "view");
	}
	firstUpdated() {
		this.dialog.showModal();
	}
	announceClosed() {
		let e = this.dialog.returnValue;
		this.dispatchEvent(new CustomEvent("dialog-closed", {
			detail: { message: e },
			bubbles: !0,
			composed: !0
		}));
	}
	today() {
		return new Intl.DateTimeFormat("sv-SE", { timeZone: this.hass.config.time_zone }).format(/* @__PURE__ */ new Date());
	}
	showForm(e) {
		this.prefill = {
			added_at: this.today(),
			...e
		}, this.step = "form";
	}
	async takePhoto(e) {
		let t = e.target.files?.[0];
		if (t) {
			this.showForm({}), this.reading = !0, this.uploading = !0;
			try {
				this.photoId = await Ue(this.hass, t);
			} catch {
				this.problem = Qt, this.reading = !1;
				return;
			} finally {
				this.uploading = !1;
			}
			await this.readPhoto(this.photoId);
		}
	}
	async replacePhoto(e) {
		let t = e.target.files?.[0];
		if (t) {
			this.uploading = !0;
			try {
				this.photoId = await Ue(this.hass, t);
			} catch {
				this.problem = Qt;
			} finally {
				this.uploading = !1;
			}
		}
	}
	async readPhoto(e) {
		this.reading = !0;
		try {
			this.suggested = await He(this.hass, e);
		} catch (e) {
			this.problem = en(e);
		} finally {
			this.reading = !1;
		}
	}
	usePrevious(e) {
		let { photo_id: t, ...n } = e;
		this.photoId = t, this.showForm(n);
	}
	editBottle(e) {
		let { photo_id: t, ...n } = e;
		this.photoId = t, this.showForm(n);
	}
	async save(e) {
		this.saving = !0;
		let t = {
			...e.detail,
			photo_id: this.photoId
		};
		try {
			this.bottle ? await Le(this.hass, this.slot, this.bottle.id, t) : await Ie(this.hass, this.slot, t), this.dialog.close();
		} catch (e) {
			let t = e;
			if (t.code === "slot_taken") {
				this.dialog.close(qt);
				return;
			}
			if (t.code === "bottle_changed") {
				this.dialog.close(Jt);
				return;
			}
			this.problem = t.message;
		} finally {
			this.saving = !1;
		}
	}
	async saveRemoval(e, t, n) {
		this.saving = !0;
		try {
			await Re(this.hass, this.slot, e.id, t, n), this.dialog.close();
		} catch (e) {
			let t = e;
			if (t.code === "bottle_changed") {
				this.dialog.close(Jt);
				return;
			}
			this.problem = t.message;
		} finally {
			this.saving = !1;
		}
	}
	render() {
		return T`
      <dialog @close=${this.announceClosed} aria-labelledby="title">
        <header>
          <h2 id="title">${this.slot}</h2>
          <button class="close" aria-label="Close" @click=${() => this.dialog.close()}>✕</button>
        </header>
        ${this.problem ? T`<p class="problem" role="alert">${this.problem}</p>` : D}
        ${this.step === "start" ? this.renderStart() : D}
        ${this.step === "previous" ? T`<wine-rack-previous-picker
              .hass=${this.hass}
              .rackState=${this.rackState}
              @previous-selected=${(e) => this.usePrevious(e.detail)}
            ></wine-rack-previous-picker>` : D}
        ${this.step === "form" ? this.renderForm() : D}
        ${this.step === "view" && this.bottle ? this.renderView(this.bottle) : D}
        ${this.step === "remove" && this.bottle ? this.renderRemove(this.bottle) : D}
      </dialog>
    `;
	}
	renderStart() {
		return T`
      <div class="starts">
        <label class="action primary">
          Take photo
          <input type="file" accept="image/*" capture="environment" @change=${this.takePhoto} />
        </label>
        <button class="action primary" @click=${() => this.step = "previous"}>Same as a previous bottle</button>
        <button class="link" @click=${() => this.showForm({})}>Fill in by hand</button>
      </div>
    `;
	}
	renderView(e) {
		return T`
      <div class="details">${gt(this.hass, e)}</div>
      <div class="actions">
        <button class="primary" @click=${() => this.editBottle(e)}>Edit</button>
        <button class="secondary" @click=${() => this.step = "remove"}>Remove bottle</button>
      </div>
    `;
	}
	renderRemove(e) {
		return T`
      <p>How was it? Both are optional.</p>
      ${mt(this.rating, this.tastingNote, (e) => this.rating = e, (e) => this.tastingNote = e)}
      <div class="actions">
        <button class="secondary" ?disabled=${this.saving} @click=${() => this.saveRemoval(e, null, null)}>Skip</button>
        <button
          class="primary"
          ?disabled=${this.saving}
          @click=${() => this.saveRemoval(e, this.rating, this.tastingNote.trim() || null)}
        >
          Remove bottle
        </button>
      </div>
    `;
	}
	renderEditPhoto() {
		return T`
      <div class="actions">
        <label class="action secondary">
          New photo
          <input type="file" accept="image/*" capture="environment" @change=${this.replacePhoto} />
        </label>
        ${this.photoId ? T`<button
              class="secondary"
              ?disabled=${this.reading || this.uploading}
              @click=${() => this.readPhoto(this.photoId)}
            >
              Read label again
            </button>` : D}
      </div>
    `;
	}
	renderForm() {
		return T`
      ${this.photoId ? z(this.hass, this.photoId, "Label photo") : D}
      ${this.bottle ? this.renderEditPhoto() : D}
      <wine-rack-bottle-form
        .initial=${this.prefill}
        .suggested=${this.suggested}
        .reading=${this.reading}
        .saving=${this.saving || this.uploading}
        @bottle-submit=${this.save}
      ></wine-rack-bottle-form>
    `;
	}
	static {
		this.styles = [
			yt,
			W,
			U,
			_t,
			vt,
			o`
      .starts {
        display: grid;
        gap: 12px;
        margin-top: 12px;
      }
      .action {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 48px;
        cursor: pointer;
      }
      .action input {
        display: none;
      }
      .link {
        color: var(--primary-color);
        text-decoration: underline;
      }
      img {
        display: block;
        width: 96px;
        height: 96px;
        margin: 12px 0;
        object-fit: cover;
        border-radius: 8px;
        background: var(--secondary-background-color);
      }
    `
		];
	}
};
G([P()], Q.prototype, "slot", void 0), G([P({ attribute: !1 })], Q.prototype, "bottle", void 0), G([P({ attribute: !1 })], Q.prototype, "rackState", void 0), G([F()], Q.prototype, "step", void 0), G([F()], Q.prototype, "prefill", void 0), G([F()], Q.prototype, "photoId", void 0), G([F()], Q.prototype, "suggested", void 0), G([F()], Q.prototype, "reading", void 0), G([F()], Q.prototype, "uploading", void 0), G([F()], Q.prototype, "saving", void 0), G([F()], Q.prototype, "problem", void 0), G([F()], Q.prototype, "rating", void 0), G([F()], Q.prototype, "tastingNote", void 0), G([Pe("dialog")], Q.prototype, "dialog", void 0);
// src/wine-rack-card.ts
var rn = new URL(import.meta.url).searchParams.get("v") ?? "unknown";
console.info(`%c  WINE-RACK-CARD \n%c  Version ${rn}    `, "color: orange; font-weight: bold; background: black", "color: white; font-weight: bold; background: dimgray");
var an = 5e3;
function on(e) {
	return e.code === "slot_taken" ? qt : e.code === "bottle_changed" ? Jt : e.message;
}
var $ = class extends N {
	constructor(...e) {
		super(...e), this.tab = "rack", this.notLoaded = !1, this.dialogBottle = null, this.subscription = new Kt((e) => {
			this.rackState = e, this.notLoaded = !1;
		}, () => {
			this.notLoaded = !0;
		});
	}
	set hass(e) {
		this.currentHass = e, this.isConnected && this.subscription.start(e);
	}
	get hass() {
		return this.currentHass;
	}
	static getStubConfig() {
		return {};
	}
	setConfig() {}
	getCardSize() {
		return 12;
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.currentHass && this.subscription.start(this.currentHass);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.subscription.stop(), clearTimeout(this.noticeTimer);
	}
	render() {
		return T`
      <div class="card">
        <div class="tabs" role="tablist">
          ${this.renderTab("rack", "Rack")} ${this.renderTab("list", "List")} ${this.renderTab("history", "History")}
        </div>
        ${this.renderBody()}
      </div>
    `;
	}
	renderTab(e, t) {
		return T`
      <button role="tab" aria-selected=${this.tab === e} @click=${() => this.tab = e}>
        ${t}
      </button>
    `;
	}
	renderBody() {
		return this.notLoaded ? T`<p class="message">The wine rack is not set up yet.</p>` : this.rackState ? this.tab === "history" ? T`<wine-rack-history .hass=${this.hass} .history=${this.rackState.history}></wine-rack-history>` : T`
      ${this.tab === "list" ? this.renderList(this.rackState) : this.renderRack(this.rackState)}
      ${this.notice ? this.renderNotice(this.notice) : ""}
      ${this.renderSlotDialog(this.rackState)}
    ` : T`<p class="message">Loading…</p>`;
	}
	renderRack(e) {
		return T`
      <wine-rack-grid
        .hass=${this.hass}
        .bottles=${e.bottles}
        @slot-selected=${this.onSlotSelected}
        @bottle-moved=${(e) => this.moveSlot(e.detail.fromSlot, e.detail.toSlot)}
      ></wine-rack-grid>
    `;
	}
	renderList(e) {
		return T`
      <wine-rack-list
        .hass=${this.hass}
        .bottles=${e.bottles}
        @slot-selected=${this.onSlotSelected}
      ></wine-rack-list>
    `;
	}
	renderNotice(e) {
		return T`
      <p class="notice ${e.tone}" role="status">
        ${e.text}
        ${e.undo ? T`<button class="undo" @click=${this.undo}>Undo</button>` : D}
      </p>
    `;
	}
	renderSlotDialog(e) {
		return this.dialogSlot ? T`
      <wine-rack-slot-dialog
        .hass=${this.hass}
        .slot=${this.dialogSlot}
        .bottle=${this.dialogBottle}
        .rackState=${e}
        @dialog-closed=${(e) => this.closeSlot(e.detail.message)}
      ></wine-rack-slot-dialog>
    ` : "";
	}
	onSlotSelected(e) {
		this.openSlot(e.detail.slot);
	}
	openSlot(e) {
		this.dialogSlot = e, this.dialogBottle = this.rackState?.bottles[e] ?? null;
	}
	closeSlot(e) {
		this.dialogSlot = void 0, e ? this.showNotice({
			text: e,
			tone: "error"
		}) : this.clearNotice();
	}
	async moveSlot(e, t) {
		let n = this.rackState?.bottles[e];
		if (!n) return;
		let r = this.rackState?.bottles[t] ?? null;
		try {
			await ze(this.hass, e, t, n.id, r?.id ?? null);
		} catch (e) {
			this.showNotice({
				text: on(e),
				tone: "error"
			});
			return;
		}
		let i = r ? `Swapped ${e} and ${t}` : `Moved ${H(n)} to ${t}`;
		this.showNotice({
			text: i,
			tone: "info",
			undo: () => this.moveSlot(t, e)
		});
	}
	undo() {
		let e = this.notice?.undo;
		this.clearNotice(), e?.();
	}
	showNotice(e) {
		clearTimeout(this.noticeTimer), this.notice = e, this.noticeTimer = setTimeout(() => this.notice = void 0, an);
	}
	clearNotice() {
		clearTimeout(this.noticeTimer), this.notice = void 0;
	}
	static {
		this.styles = o`
    .card {
      padding: 8px;
      background: var(--ha-card-background, var(--card-background-color));
      border-radius: var(--ha-card-border-radius, 12px);
      box-shadow: var(--ha-card-box-shadow, none);
      color: var(--primary-text-color);
    }
    .tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 8px;
    }
    [role="tab"] {
      flex: 1;
      min-height: 44px;
      border: none;
      border-bottom: 2px solid transparent;
      background: none;
      color: var(--secondary-text-color);
      font: inherit;
      cursor: pointer;
    }
    [role="tab"][aria-selected="true"] {
      border-bottom-color: var(--primary-color);
      color: var(--primary-text-color);
    }
    .message {
      color: var(--secondary-text-color);
      text-align: center;
    }
    .notice {
      position: sticky;
      bottom: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin: 8px 0 0;
      padding: 4px 0;
      text-align: center;
      background: var(--ha-card-background, var(--card-background-color));
    }
    .notice.info {
      color: var(--primary-text-color);
    }
    .notice.error {
      color: var(--error-color);
    }
    .undo {
      min-height: 44px;
      padding: 0 12px;
      border: none;
      background: none;
      color: var(--primary-color);
      font: inherit;
      font-weight: 500;
      cursor: pointer;
    }
  `;
	}
};
G([F()], $.prototype, "rackState", void 0), G([F()], $.prototype, "tab", void 0), G([F()], $.prototype, "notLoaded", void 0), G([F()], $.prototype, "dialogSlot", void 0), G([F()], $.prototype, "dialogBottle", void 0), G([F()], $.prototype, "notice", void 0), customElements.whenDefined("home-assistant").then(() => {
	customElements.define("wine-rack-grid", Y), customElements.define("wine-rack-list", Z), customElements.define("wine-rack-bottle-form", K), customElements.define("wine-rack-previous-picker", Tt), customElements.define("wine-rack-slot-dialog", Q), customElements.define("wine-rack-history", q), customElements.define("wine-rack-history-dialog", J), customElements.define("wine-rack-card", $);
}), (window.customCards ??= []).push({
	type: "wine-rack-card",
	name: "Wine rack",
	description: "The wine rack as a grid, with label photos and a history of removed bottles."
});
export { $ as WineRackCard };
