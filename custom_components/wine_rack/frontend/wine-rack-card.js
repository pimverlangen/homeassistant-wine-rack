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
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: ee, getOwnPropertySymbols: te, getPrototypeOf: ne } = Object, f = globalThis, re = f.trustedTypes, ie = re ? re.emptyScript : "", ae = f.reactiveElementPolyfillSupport, p = (e, t) => e, m = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? ie : null;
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
}, h = (e, t) => !l(e, t), oe = {
	attribute: !0,
	type: String,
	converter: m,
	reflect: !1,
	useDefault: !1,
	hasChanged: h
};
Symbol.metadata ??= Symbol("metadata"), f.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var g = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = oe) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && u(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = d(this.prototype, e) ?? {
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
		return this.elementProperties.get(e) ?? oe;
	}
	static _$Ei() {
		if (this.hasOwnProperty(p("elementProperties"))) return;
		let e = ne(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(p("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(p("properties"))) {
			let e = this.properties, t = [...ee(e), ...te(e)];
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
			let i = (n.converter?.toAttribute === void 0 ? m : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? m : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? h)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
g.elementStyles = [], g.shadowRootOptions = { mode: "open" }, g[p("elementProperties")] = /* @__PURE__ */ new Map(), g[p("finalized")] = /* @__PURE__ */ new Map(), ae?.({ ReactiveElement: g }), (f.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var se = globalThis, ce = (e) => e, _ = se.trustedTypes, le = _ ? _.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, v = "$lit$", y = `lit$${Math.random().toFixed(9).slice(2)}$`, b = "?" + y, ue = `<${b}>`, x = document, S = () => x.createComment(""), C = (e) => e === null || typeof e != "object" && typeof e != "function", de = Array.isArray, fe = (e) => de(e) || typeof e?.[Symbol.iterator] == "function", pe = "[ 	\n\f\r]", w = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, me = /-->/g, he = />/g, T = RegExp(`>|${pe}(?:([^\\s"'>=/]+)(${pe}*=${pe}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), ge = /'/g, _e = /"/g, ve = /^(?:script|style|textarea|title)$/i, E = ((e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}))(1), D = Symbol.for("lit-noChange"), O = Symbol.for("lit-nothing"), ye = /* @__PURE__ */ new WeakMap(), k = x.createTreeWalker(x, 129);
function be(e, t) {
	if (!de(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return le === void 0 ? t : le.createHTML(t);
}
var xe = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = w;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === w ? c[1] === "!--" ? o = me : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = T) : (ve.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = T) : o = he : o === T ? c[0] === ">" ? (o = i ?? w, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? T : c[3] === "\"" ? _e : ge) : o === _e || o === ge ? o = T : o === me || o === he ? o = w : (o = T, i = void 0);
		let d = o === T && e[t + 1].startsWith("/>") ? " " : "";
		a += o === w ? n + ue : l >= 0 ? (r.push(s), n.slice(0, l) + v + n.slice(l) + y + d) : n + y + (l === -2 ? t : d);
	}
	return [be(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, A = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = xe(t, n);
		if (this.el = e.createElement(l, r), k.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = k.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(v)) {
					let t = u[o++], n = i.getAttribute(e).split(y), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Ce : r[1] === "?" ? we : r[1] === "@" ? Te : N
					}), i.removeAttribute(e);
				} else e.startsWith(y) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (ve.test(i.tagName)) {
					let e = i.textContent.split(y), t = e.length - 1;
					if (t > 0) {
						i.textContent = _ ? _.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], S()), k.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], S());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === b) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(y, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += y.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = x.createElement("template");
		return n.innerHTML = e, n;
	}
};
function j(e, t, n = e, r) {
	if (t === D) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = C(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = j(e, i._$AS(e, t.values), i, r)), t;
}
var Se = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? x).importNode(t, !0);
		k.currentNode = r;
		let i = k.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new M(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Ee(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = k.nextNode(), a++);
		}
		return k.currentNode = x, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, M = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = O, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = j(this, e, t), C(e) ? e === O || e == null || e === "" ? (this._$AH !== O && this._$AR(), this._$AH = O) : e !== this._$AH && e !== D && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? fe(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== O && C(this._$AH) ? this._$AA.nextSibling.data = e : this.T(x.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = A.createElement(be(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new Se(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = ye.get(e.strings);
		return t === void 0 && ye.set(e.strings, t = new A(e)), t;
	}
	k(t) {
		de(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(S()), this.O(S()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = ce(e).nextSibling;
			ce(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, N = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = O, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = O;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = j(this, e, t, 0), a = !C(e) || e !== this._$AH && e !== D, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = j(this, r[n + o], t, o), s === D && (s = this._$AH[o]), a ||= !C(s) || s !== this._$AH[o], s === O ? e = O : e !== O && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === O ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Ce = class extends N {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === O ? void 0 : e;
	}
}, we = class extends N {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== O);
	}
}, Te = class extends N {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = j(this, e, t, 0) ?? O) === D) return;
		let n = this._$AH, r = e === O && n !== O || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== O && (n === O || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Ee = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		j(this, e);
	}
}, De = {
	M: v,
	P: y,
	A: b,
	C: 1,
	L: xe,
	R: Se,
	D: fe,
	V: j,
	I: M,
	H: N,
	N: we,
	U: Te,
	B: Ce,
	F: Ee
};
(0, se.litHtmlPolyfillSupport)?.(A, M), (se.litHtmlVersions ??= []).push("3.3.3");
var Oe = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new M(t.insertBefore(S(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, P = globalThis, F = class extends g {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Oe(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return D;
	}
};
F._$litElement$ = !0, F.finalized = !0, P.litElementHydrateSupport?.({ LitElement: F }), (0, P.litElementPolyfillSupport)?.({ LitElement: F }), (P.litElementVersions ??= []).push("4.2.2");
// node_modules/@lit/reactive-element/decorators/property.js
var ke = {
	attribute: !0,
	type: String,
	converter: m,
	reflect: !1,
	hasChanged: h
}, Ae = (e = ke, t, n) => {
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
function I(e) {
	return (t, n) => typeof n == "object" ? Ae(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
// node_modules/@lit/reactive-element/decorators/state.js
function L(e) {
	return I({
		...e,
		state: !0,
		attribute: !1
	});
}
// node_modules/@lit/reactive-element/decorators/base.js
var je = (e, t, n) => (n.configurable = !0, n.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, n), n);
// node_modules/@lit/reactive-element/decorators/query.js
function Me(e, t) {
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
			return je(n, r, { get() {
				let n = e.call(this);
				return n === void 0 && (n = a(this), (n !== null || this.hasUpdated) && t.call(this, n)), n;
			} });
		}
		return je(n, r, { get() {
			return a(this);
		} });
	};
}
// src/api.ts
var Ne = {
	red: "Red",
	white: "White",
	rose: "Rosé",
	sparkling: "Sparkling",
	dessert: "Dessert",
	other: "Other"
};
function Pe(e, t) {
	return e.connection.subscribeMessage(t, { type: "wine_rack/subscribe" }, { resubscribe: !1 });
}
function Fe(e, t, n) {
	return e.callWS({
		type: "wine_rack/add_bottle",
		slot: t,
		bottle: n
	});
}
function Ie(e, t, n, r) {
	return e.callWS({
		type: "wine_rack/update_bottle",
		slot: t,
		bottle_id: n,
		changes: r
	});
}
function Le(e, t, n, r, i) {
	return e.callWS({
		type: "wine_rack/remove_bottle",
		slot: t,
		bottle_id: n,
		rating: r,
		tasting_note: i
	});
}
function Re(e, t, n, r, i) {
	return e.callWS({
		type: "wine_rack/move_bottle",
		from_slot: t,
		to_slot: n,
		bottle_id: r,
		target_bottle_id: i
	});
}
function ze(e, t, n) {
	return e.callWS({
		type: "wine_rack/update_history_entry",
		entry_id: t,
		changes: n
	});
}
function Be(e, t) {
	return e.callWS({
		type: "wine_rack/delete_history_entry",
		entry_id: t
	});
}
function Ve(e, t) {
	return e.callWS({
		type: "wine_rack/read_label",
		photo_id: t
	});
}
async function He(e, t) {
	let n = new FormData();
	n.append("photo", t);
	let r = await e.fetchWithAuth("/api/wine_rack/photo", {
		method: "POST",
		body: n
	});
	if (!r.ok) throw await Ue(r);
	return (await r.json()).photo_id;
}
async function Ue(e) {
	return e.headers.get("content-type")?.includes("application/json") ? {
		code: (await e.json()).code,
		message: e.statusText
	} : {
		code: e.status === 413 ? "too_large" : "upload_failed",
		message: e.statusText
	};
}
// node_modules/lit-html/directive-helpers.js
var { I: We } = De, Ge = (e) => e === null || typeof e != "object" && typeof e != "function", Ke = (e) => e.strings === void 0, qe = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Je = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Ye = class {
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
}, R = (e, t) => {
	let n = e._$AN;
	if (n === void 0) return !1;
	for (let e of n) e._$AO?.(t, !1), R(e, t);
	return !0;
}, z = (e) => {
	let t, n;
	do {
		if ((t = e._$AM) === void 0) break;
		n = t._$AN, n.delete(e), e = t;
	} while (n?.size === 0);
}, Xe = (e) => {
	for (let t; t = e._$AM; e = t) {
		let n = t._$AN;
		if (n === void 0) t._$AN = n = /* @__PURE__ */ new Set();
		else if (n.has(e)) break;
		n.add(e), $e(t);
	}
};
function Ze(e) {
	this._$AN === void 0 ? this._$AM = e : (z(this), this._$AM = e, Xe(this));
}
function Qe(e, t = !1, n = 0) {
	let r = this._$AH, i = this._$AN;
	if (i !== void 0 && i.size !== 0) {
		if (t) {
			if (Array.isArray(r)) for (let e = n; e < r.length; e++) R(r[e], !1), z(r[e]);
			else r != null && (R(r, !1), z(r));
		} else R(this, e);
	}
}
var $e = (e) => {
	e.type == qe.CHILD && (e._$AP ??= Qe, e._$AQ ??= Ze);
}, et = class extends Ye {
	constructor() {
		super(...arguments), this._$AN = void 0;
	}
	_$AT(e, t, n) {
		super._$AT(e, t, n), Xe(this), this.isConnected = e._$AU;
	}
	_$AO(e, t = !0) {
		e !== this.isConnected && (this.isConnected = e, e ? this.reconnected?.() : this.disconnected?.()), t && (R(this, e), z(this));
	}
	setValue(e) {
		if (Ke(this._$Ct)) this._$Ct._$AI(e, this);
		else {
			let t = [...this._$Ct._$AH];
			t[this._$Ci] = e, this._$Ct._$AI(t, this, 0);
		}
	}
	disconnected() {}
	reconnected() {}
}, tt = class {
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
}, nt = class {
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
}, rt = (e) => !Ge(e) && typeof e.then == "function", it = 0x3fffffff, at = Je(class extends et {
	constructor() {
		super(...arguments), this._$Cwt = it, this._$Cbt = [], this._$CK = new tt(this), this._$CX = new nt();
	}
	render(...e) {
		return e.find((e) => !rt(e)) ?? D;
	}
	update(e, t) {
		let n = this._$Cbt, r = n.length;
		this._$Cbt = t;
		let i = this._$CK, a = this._$CX;
		this.isConnected || this.disconnected();
		for (let e = 0; e < t.length && !(e > this._$Cwt); e++) {
			let o = t[e];
			if (!rt(o)) return this._$Cwt = e, o;
			e < r && o === n[e] || (this._$Cwt = it, r = 0, Promise.resolve(o).then(async (e) => {
				for (; a.get();) await a.get();
				let t = i.deref();
				if (t !== void 0) {
					let n = t._$Cbt.indexOf(o);
					n > -1 && n < t._$Cwt && (t._$Cwt = n, t.setValue(e));
				}
			}));
		}
		return D;
	}
	disconnected() {
		this._$CK.disconnect(), this._$CX.pause();
	}
	reconnected() {
		this._$CK.reconnect(this), this._$CX.resume();
	}
}), ot = 3600, st = 3e5, ct = /* @__PURE__ */ new Map();
function lt(e, t, n) {
	let r = `/media/local/wine_rack/${t}${n === "thumb" ? "_thumb" : ""}.jpg`, i = ct.get(r);
	if (i && Date.now() < i.expiresAt - st) return i;
	let a = e.callWS({
		type: "auth/sign_path",
		path: r,
		expires: ot
	}).then((e) => e.path), o = {
		url: a,
		src: a.catch(() => (ct.delete(r), O)),
		expiresAt: Date.now() + ot * 1e3
	};
	return ct.set(r, o), o;
}
function ut(e, t, n) {
	return lt(e, t, n).src;
}
function B(e, t, n = "") {
	return E`<img src=${at(ut(e, t, "thumb"), O)} alt=${n} />`;
}
// src/bottle-details.ts
var V = 5;
function H(e, t, n = !0) {
	return new Intl.DateTimeFormat(e.language, {
		day: "numeric",
		month: "short",
		year: n ? "numeric" : void 0,
		timeZone: "UTC"
	}).format(new Date(t));
}
function U(e) {
	return e.vintage ? `${e.name} ${e.vintage}` : e.name;
}
function dt(e) {
	return E`<span aria-label="${e} of ${V}">${"★".repeat(e) + "☆".repeat(V - e)}</span>`;
}
function ft(e, t) {
	return E`
    <div class="rating" role="group" aria-label="Rating">
      ${Array.from({ length: V }, (e, t) => t + 1).map((n) => E`
          <button
            type="button"
            aria-label="${n} of ${V}"
            aria-pressed=${e === n}
            @click=${() => t(e === n ? null : n)}
          >
            ${e !== null && n <= e ? "★" : "☆"}
          </button>
        `)}
    </div>
  `;
}
function pt(e, t, n, r) {
	return E`
    <div class="tasting">
      <span>Rating</span>
      ${ft(e, n)}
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
function mt(e, t) {
	let n = [
		t.producer,
		t.type && Ne[t.type],
		t.region
	].filter(Boolean);
	return E`
    ${t.photo_id ? B(e, t.photo_id, "Label photo") : O}
    <h3>${U(t)}</h3>
    ${n.length ? E`<p>${n.join(" · ")}</p>` : O}
    <p>Added ${H(e, t.added_at)}</p>
    ${t.notes ? E`<p>Notes: ${t.notes}</p>` : O}
  `;
}
var ht = o`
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
`, gt = o`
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
`, W = o`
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
`, _t = o`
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
`, G = o`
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
`;
// \0@oxc-project+runtime@0.160.0/helpers/esm/decorate.js
function K(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/bottle-form.ts
function vt(e, t, n) {
	let r = Object.entries(t).filter(([e, t]) => t !== null && !n.has(e));
	return {
		...e,
		...Object.fromEntries(r)
	};
}
var q = class extends F {
	constructor(...e) {
		super(...e), this.initial = {}, this.reading = !1, this.saving = !1, this.tasting = !1, this.values = {}, this.typedFields = /* @__PURE__ */ new Set();
	}
	willUpdate(e) {
		e.has("initial") && (this.values = { ...this.initial }, this.typedFields.clear()), e.has("suggested") && this.suggested && (this.values = vt(this.values, this.suggested, this.typedFields));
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
		return E`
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
		return E`
      <form @submit=${this.submit}>
        ${this.reading ? E`<p class="reading">Reading the label…</p>` : ""}
        ${this.renderInput("name", "Name")} ${this.renderInput("producer", "Producer")}
        ${this.renderInput("vintage", "Vintage", "number")}
        <label>
          Type
          <select @change=${(e) => this.setField("type", e.target.value)}>
            <option value="" ?selected=${!this.values.type}>Unknown</option>
            ${Object.entries(Ne).map(([e, t]) => E`<option value=${e} ?selected=${this.values.type === e}>${t}</option>`)}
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
		return pt(this.values.rating ?? null, this.values.tasting_note ?? "", (e) => this.values = {
			...this.values,
			rating: e
		}, (e) => this.setField("tasting_note", e));
	}
	static {
		this.styles = [
			W,
			G,
			gt,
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
K([I({ attribute: !1 })], q.prototype, "initial", void 0), K([I({ attribute: !1 })], q.prototype, "suggested", void 0), K([I({ type: Boolean })], q.prototype, "reading", void 0), K([I({ type: Boolean })], q.prototype, "saving", void 0), K([I({ type: Boolean })], q.prototype, "tasting", void 0), K([L()], q.prototype, "values", void 0);
// src/previous-picker.ts
var yt = 30;
function bt(e, t) {
	let n = t.trim().toLowerCase();
	return e.name.toLowerCase().includes(n) || (e.producer?.toLowerCase().includes(n) ?? !1);
}
function xt(e, t) {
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
		if (r.has(n) || !bt(e, t)) continue;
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
var St = class extends F {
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
		let e = xt(this.rackState, this.query).slice(0, yt);
		return E`
      <input
        type="search"
        placeholder="Search name or producer"
        .value=${this.query}
        @input=${(e) => this.query = e.target.value}
      />
      ${e.length === 0 ? E`<p class="empty">No bottles found.</p>` : O}
      <ul>
        ${e.map((e) => E`
            <li>
              <button @click=${() => this.select(e)}>
                ${e.photo_id ? B(this.hass, e.photo_id) : E`<span class="thumb"></span>`}
                <span>${U(e)}</span>
                <span class="producer">${e.producer ?? ""}</span>
              </button>
            </li>
          `)}
      </ul>
    `;
	}
	static {
		this.styles = [
			W,
			G,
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
K([I({ attribute: !1 })], St.prototype, "rackState", void 0), K([L()], St.prototype, "query", void 0);
// src/history-view.ts
var Ct = 50;
function wt(e, t) {
	return e.filter((e) => bt(e, t));
}
var J = class extends F {
	constructor(...e) {
		super(...e), this.history = [], this.query = "";
	}
	render() {
		if (!this.history.length) return E`<p class="message">No removed bottles yet.</p>`;
		let e = wt(this.history, this.query);
		return E`
      <input
        type="search"
        placeholder="Search name or producer"
        aria-label="Search history"
        .value=${this.query}
        @input=${(e) => this.query = e.target.value}
      />
      <ul>
        ${e.slice(0, Ct).map((e) => this.renderEntry(e))}
      </ul>
      ${e.length ? O : E`<p class="message">No removed bottles match.</p>`}
      ${e.length > Ct ? E`<p class="message">Showing the newest ${Ct}. Search to find older bottles.</p>` : O}
      ${this.openEntry ? E`<wine-rack-history-dialog
            .hass=${this.hass}
            .entry=${this.openEntry}
            @dialog-closed=${() => this.openEntry = void 0}
          ></wine-rack-history-dialog>` : O}
    `;
	}
	renderEntry(e) {
		return E`
      <li>
        <button @click=${() => this.openEntry = e}>
          ${e.photo_id ? B(this.hass, e.photo_id) : E`<span class="thumb"></span>`}
          <span class="text">
            <span class="title">
              <strong>${U(e)}</strong>
              <span>${e.rating ? dt(e.rating) : ""} ${e.slot}</span>
            </span>
            <span class="dates">
              in ${H(this.hass, e.added_at, !1)} · out ${H(this.hass, e.removed_at, !1)}
            </span>
            ${e.tasting_note ? E`<span class="note">"${e.tasting_note}"</span>` : O}
          </span>
        </button>
      </li>
    `;
	}
	static {
		this.styles = [
			W,
			G,
			o`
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
      .dates,
      .note,
      .message {
        color: var(--secondary-text-color);
      }
      .message {
        text-align: center;
      }
    `
		];
	}
};
K([I({ attribute: !1 })], J.prototype, "history", void 0), K([L()], J.prototype, "query", void 0), K([L()], J.prototype, "openEntry", void 0);
var Y = class extends F {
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
		await this.run(() => ze(this.hass, this.entry.id, e.detail));
	}
	async delete() {
		await this.run(() => Be(this.hass, this.entry.id));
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
		return E`
      <dialog @close=${this.announceClosed} aria-labelledby="title">
        <header>
          <h2 id="title">${this.entry.slot}</h2>
          <button class="close" aria-label="Close" @click=${() => this.dialog.close()}>✕</button>
        </header>
        ${this.problem ? E`<p class="problem" role="alert">${this.problem}</p>` : O}
        ${this.step === "view" ? this.renderView() : O}
        ${this.step === "edit" ? this.renderEdit() : O}
        ${this.step === "confirm-delete" ? this.renderConfirmDelete() : O}
      </dialog>
    `;
	}
	renderView() {
		let e = this.entry;
		return E`
      <div class="details">
        ${mt(this.hass, e)}
        <p>Removed ${H(this.hass, e.removed_at)}</p>
        ${e.rating ? E`<p>${dt(e.rating)}</p>` : O}
        ${e.tasting_note ? E`<p>Tasting note: ${e.tasting_note}</p>` : O}
      </div>
      <div class="actions">
        <button class="primary" @click=${() => this.step = "edit"}>Edit</button>
        <button class="secondary" @click=${() => this.step = "confirm-delete"}>Delete</button>
      </div>
    `;
	}
	renderEdit() {
		return E`
      <wine-rack-bottle-form
        tasting
        .initial=${this.entry}
        .saving=${this.saving}
        @bottle-submit=${this.save}
      ></wine-rack-bottle-form>
    `;
	}
	renderConfirmDelete() {
		return E`
      <p>Delete ${this.entry.name} from the history? This cannot be undone.</p>
      <div class="actions">
        <button class="secondary" @click=${() => this.step = "view"}>Cancel</button>
        <button class="primary" ?disabled=${this.saving} @click=${this.delete}>Delete</button>
      </div>
    `;
	}
	static {
		this.styles = [
			_t,
			G,
			ht
		];
	}
};
K([I({ attribute: !1 })], Y.prototype, "entry", void 0), K([L()], Y.prototype, "step", void 0), K([L()], Y.prototype, "saving", void 0), K([L()], Y.prototype, "problem", void 0), K([Me("dialog")], Y.prototype, "dialog", void 0);
// src/layout.ts
var Tt = "ABCDE", Et = "FGHIJ";
function Dt(e, t) {
	return `${e}${t}`;
}
var Ot = class {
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
}, kt = {
	red: "--red-color",
	white: "--amber-color",
	rose: "--pink-color",
	sparkling: "--yellow-color",
	dessert: "--orange-color",
	other: "--grey-color"
}, At = Array.from({ length: 10 }, (e, t) => t + 1), X = class extends F {
	constructor(...e) {
		super(...e), this.bottles = {}, this.drag = new Ot((e) => this.liftBottle(e)), this.pointerX = 0, this.pointerY = 0, this.cancelDrag = () => {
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
		return E`
      <div class="grid" @touchmove=${this.preventScrollWhileLifted}>
        ${At.map((e) => E`
            ${[...Tt].map((t) => this.renderSlot(Dt(t, e)))}
            <span class="block-gap"></span>
            ${[...Et].map((t) => this.renderSlot(Dt(t, e)))}
          `)}
      </div>
      ${this.liftedSlot ? this.renderLifted(this.liftedSlot) : O}
    `;
	}
	renderSlot(e) {
		let t = this.bottles[e], n = e === this.liftedSlot, r = e === this.targetSlot;
		return E`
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
        ${t ? this.renderBottle(t) : O}
      </button>
    `;
	}
	renderLifted(e) {
		let t = this.bottles[e];
		return E`
      <div class="floating" style="left: ${this.pointerX}px; top: ${this.pointerY}px">
        <span class="thumb">${t ? this.renderBottle(t) : O}</span>
        ${this.targetSlot ? E`<span>→ ${this.targetSlot}</span>` : O}
      </div>
    `;
	}
	renderBottle(e) {
		return E`
      <span class="dot" style="background: var(${kt[e.type ?? "other"]})"></span>
      ${e.photo_id ? B(this.hass, e.photo_id) : O}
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
K([I({ attribute: !1 })], X.prototype, "bottles", void 0), K([L()], X.prototype, "liftedSlot", void 0), K([L()], X.prototype, "overSlot", void 0), K([Me(".floating")], X.prototype, "floating", void 0);
// src/rack-subscription.ts
var jt = 5e3, Mt = ["not_loaded", "unknown_command"], Nt = class {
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
				let e = await Pe(this.hass, this.onState);
				this.running ? this.unsubscribe = e : e();
			} catch (e) {
				if (!Mt.includes(e.code)) throw e;
				this.running && (this.onNotLoaded(), this.retryTimer = setTimeout(() => this.subscribe(), jt));
			} finally {
				this.subscribing = !1;
			}
		}
	}
}, Pt = "This slot was just filled on another device", Z = "This bottle was just changed on another device", Ft = "Couldn't read the label, fill it in yourself", It = "No AI service is set up to read labels, fill it in yourself", Lt = "Reading the label took too long, fill it in yourself", Rt = "This photo could not be used, fill it in yourself", zt = 100;
function Bt(e) {
	return e.code === "no_ai_task" ? It : e.code === "timeout" ? Lt : e.code === "failed" ? Vt(e.message) : Ft;
}
function Vt(e) {
	return e ? `The AI service refused the request (${Ht(e)}), fill it in yourself` : "The AI service refused the request, fill it in yourself";
}
function Ht(e) {
	return e.length <= zt ? e : `${e.slice(0, zt)}…`;
}
var Q = class extends F {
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
				this.photoId = await He(this.hass, t);
			} catch {
				this.problem = Rt, this.reading = !1;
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
				this.photoId = await He(this.hass, t);
			} catch {
				this.problem = Rt;
			} finally {
				this.uploading = !1;
			}
		}
	}
	async readPhoto(e) {
		this.reading = !0;
		try {
			this.suggested = await Ve(this.hass, e);
		} catch (e) {
			this.problem = Bt(e);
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
			this.bottle ? await Ie(this.hass, this.slot, this.bottle.id, t) : await Fe(this.hass, this.slot, t), this.dialog.close();
		} catch (e) {
			let t = e;
			if (t.code === "slot_taken") {
				this.dialog.close(Pt);
				return;
			}
			if (t.code === "bottle_changed") {
				this.dialog.close(Z);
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
			await Le(this.hass, this.slot, e.id, t, n), this.dialog.close();
		} catch (e) {
			let t = e;
			if (t.code === "bottle_changed") {
				this.dialog.close(Z);
				return;
			}
			this.problem = t.message;
		} finally {
			this.saving = !1;
		}
	}
	render() {
		return E`
      <dialog @close=${this.announceClosed} aria-labelledby="title">
        <header>
          <h2 id="title">${this.slot}</h2>
          <button class="close" aria-label="Close" @click=${() => this.dialog.close()}>✕</button>
        </header>
        ${this.problem ? E`<p class="problem" role="alert">${this.problem}</p>` : O}
        ${this.step === "start" ? this.renderStart() : O}
        ${this.step === "previous" ? E`<wine-rack-previous-picker
              .hass=${this.hass}
              .rackState=${this.rackState}
              @previous-selected=${(e) => this.usePrevious(e.detail)}
            ></wine-rack-previous-picker>` : O}
        ${this.step === "form" ? this.renderForm() : O}
        ${this.step === "view" && this.bottle ? this.renderView(this.bottle) : O}
        ${this.step === "remove" && this.bottle ? this.renderRemove(this.bottle) : O}
      </dialog>
    `;
	}
	renderStart() {
		return E`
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
		return E`
      <div class="details">${mt(this.hass, e)}</div>
      <div class="actions">
        <button class="primary" @click=${() => this.editBottle(e)}>Edit</button>
        <button class="secondary" @click=${() => this.step = "remove"}>Remove bottle</button>
      </div>
    `;
	}
	renderRemove(e) {
		return E`
      <p>How was it? Both are optional.</p>
      ${pt(this.rating, this.tastingNote, (e) => this.rating = e, (e) => this.tastingNote = e)}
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
		return E`
      <div class="actions">
        <label class="action secondary">
          New photo
          <input type="file" accept="image/*" capture="environment" @change=${this.replacePhoto} />
        </label>
        ${this.photoId ? E`<button
              class="secondary"
              ?disabled=${this.reading || this.uploading}
              @click=${() => this.readPhoto(this.photoId)}
            >
              Read label again
            </button>` : O}
      </div>
    `;
	}
	renderForm() {
		return E`
      ${this.photoId ? B(this.hass, this.photoId, "Label photo") : O}
      ${this.bottle ? this.renderEditPhoto() : O}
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
			_t,
			G,
			W,
			ht,
			gt,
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
K([I()], Q.prototype, "slot", void 0), K([I({ attribute: !1 })], Q.prototype, "bottle", void 0), K([I({ attribute: !1 })], Q.prototype, "rackState", void 0), K([L()], Q.prototype, "step", void 0), K([L()], Q.prototype, "prefill", void 0), K([L()], Q.prototype, "photoId", void 0), K([L()], Q.prototype, "suggested", void 0), K([L()], Q.prototype, "reading", void 0), K([L()], Q.prototype, "uploading", void 0), K([L()], Q.prototype, "saving", void 0), K([L()], Q.prototype, "problem", void 0), K([L()], Q.prototype, "rating", void 0), K([L()], Q.prototype, "tastingNote", void 0), K([Me("dialog")], Q.prototype, "dialog", void 0);
// src/wine-rack-card.ts
var Ut = new URL(import.meta.url).searchParams.get("v") ?? "unknown";
console.info(`%c  WINE-RACK-CARD \n%c  Version ${Ut}    `, "color: orange; font-weight: bold; background: black", "color: white; font-weight: bold; background: dimgray");
var Wt = 5e3;
function Gt(e) {
	return e.code === "slot_taken" ? Pt : e.code === "bottle_changed" ? Z : e.message;
}
var $ = class extends F {
	constructor(...e) {
		super(...e), this.tab = "rack", this.notLoaded = !1, this.dialogBottle = null, this.subscription = new Nt((e) => {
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
		return E`
      <div class="card">
        <div class="tabs" role="tablist">
          ${this.renderTab("rack", "Rack")} ${this.renderTab("history", "History")}
        </div>
        ${this.renderBody()}
      </div>
    `;
	}
	renderTab(e, t) {
		return E`
      <button role="tab" aria-selected=${this.tab === e} @click=${() => this.tab = e}>
        ${t}
      </button>
    `;
	}
	renderBody() {
		return this.notLoaded ? E`<p class="message">The wine rack is not set up yet.</p>` : this.rackState ? this.tab === "history" ? E`<wine-rack-history .hass=${this.hass} .history=${this.rackState.history}></wine-rack-history>` : this.renderRack(this.rackState) : E`<p class="message">Loading…</p>`;
	}
	renderRack(e) {
		return E`
      <wine-rack-grid
        .hass=${this.hass}
        .bottles=${e.bottles}
        @slot-selected=${(e) => this.openSlot(e.detail.slot)}
        @bottle-moved=${(e) => this.moveSlot(e.detail.fromSlot, e.detail.toSlot)}
      ></wine-rack-grid>
      ${this.notice ? this.renderNotice(this.notice) : ""}
      ${this.dialogSlot ? E`<wine-rack-slot-dialog
            .hass=${this.hass}
            .slot=${this.dialogSlot}
            .bottle=${this.dialogBottle}
            .rackState=${e}
            @dialog-closed=${(e) => this.closeSlot(e.detail.message)}
          ></wine-rack-slot-dialog>` : ""}
    `;
	}
	renderNotice(e) {
		return E`
      <p class="notice ${e.tone}" role="status">
        ${e.text}
        ${e.undo ? E`<button class="undo" @click=${this.undo}>Undo</button>` : O}
      </p>
    `;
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
			await Re(this.hass, e, t, n.id, r?.id ?? null);
		} catch (e) {
			this.showNotice({
				text: Gt(e),
				tone: "error"
			});
			return;
		}
		let i = r ? `Swapped ${e} and ${t}` : `Moved ${U(n)} to ${t}`;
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
		clearTimeout(this.noticeTimer), this.notice = e, this.noticeTimer = setTimeout(() => this.notice = void 0, Wt);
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
K([L()], $.prototype, "rackState", void 0), K([L()], $.prototype, "tab", void 0), K([L()], $.prototype, "notLoaded", void 0), K([L()], $.prototype, "dialogSlot", void 0), K([L()], $.prototype, "dialogBottle", void 0), K([L()], $.prototype, "notice", void 0), customElements.whenDefined("home-assistant").then(() => {
	customElements.define("wine-rack-grid", X), customElements.define("wine-rack-bottle-form", q), customElements.define("wine-rack-previous-picker", St), customElements.define("wine-rack-slot-dialog", Q), customElements.define("wine-rack-history", J), customElements.define("wine-rack-history-dialog", Y), customElements.define("wine-rack-card", $);
}), (window.customCards ??= []).push({
	type: "wine-rack-card",
	name: "Wine rack",
	description: "The wine rack as a grid, with label photos and a history of removed bottles."
});
export { $ as WineRackCard };
