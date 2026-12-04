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
var _ = globalThis, se = (e) => e, v = _.trustedTypes, ce = v ? v.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, y = "$lit$", b = `lit$${Math.random().toFixed(9).slice(2)}$`, x = "?" + b, le = `<${x}>`, S = document, C = () => S.createComment(""), w = (e) => e === null || typeof e != "object" && typeof e != "function", T = Array.isArray, ue = (e) => T(e) || typeof e?.[Symbol.iterator] == "function", E = "[ 	\n\f\r]", D = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, de = /-->/g, O = />/g, k = RegExp(`>|${E}(?:([^\\s"'>=/]+)(${E}*=${E}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), fe = /'/g, pe = /"/g, me = /^(?:script|style|textarea|title)$/i, A = ((e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}))(1), j = Symbol.for("lit-noChange"), M = Symbol.for("lit-nothing"), he = /* @__PURE__ */ new WeakMap(), N = S.createTreeWalker(S, 129);
function ge(e, t) {
	if (!T(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ce === void 0 ? t : ce.createHTML(t);
}
var _e = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = D;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === D ? c[1] === "!--" ? o = de : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = k) : (me.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = k) : o = O : o === k ? c[0] === ">" ? (o = i ?? D, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? k : c[3] === "\"" ? pe : fe) : o === pe || o === fe ? o = k : o === de || o === O ? o = D : (o = k, i = void 0);
		let d = o === k && e[t + 1].startsWith("/>") ? " " : "";
		a += o === D ? n + le : l >= 0 ? (r.push(s), n.slice(0, l) + y + n.slice(l) + b + d) : n + b + (l === -2 ? t : d);
	}
	return [ge(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, P = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = _e(t, n);
		if (this.el = e.createElement(l, r), N.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = N.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(y)) {
					let t = u[o++], n = i.getAttribute(e).split(b), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? ve : r[1] === "?" ? ye : r[1] === "@" ? be : R
					}), i.removeAttribute(e);
				} else e.startsWith(b) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (me.test(i.tagName)) {
					let e = i.textContent.split(b), t = e.length - 1;
					if (t > 0) {
						i.textContent = v ? v.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], C()), N.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], C());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === x) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(b, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += b.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = S.createElement("template");
		return n.innerHTML = e, n;
	}
};
function F(e, t, n = e, r) {
	if (t === j) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = w(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = F(e, i._$AS(e, t.values), i, r)), t;
}
var I = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? S).importNode(t, !0);
		N.currentNode = r;
		let i = N.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new L(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new xe(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = N.nextNode(), a++);
		}
		return N.currentNode = S, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, L = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = M, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = F(this, e, t), w(e) ? e === M || e == null || e === "" ? (this._$AH !== M && this._$AR(), this._$AH = M) : e !== this._$AH && e !== j && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? ue(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== M && w(this._$AH) ? this._$AA.nextSibling.data = e : this.T(S.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = P.createElement(ge(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new I(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = he.get(e.strings);
		return t === void 0 && he.set(e.strings, t = new P(e)), t;
	}
	k(t) {
		T(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(C()), this.O(C()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = se(e).nextSibling;
			se(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, R = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = M, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = M;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = F(this, e, t, 0), a = !w(e) || e !== this._$AH && e !== j, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = F(this, r[n + o], t, o), s === j && (s = this._$AH[o]), a ||= !w(s) || s !== this._$AH[o], s === M ? e = M : e !== M && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === M ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, ve = class extends R {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === M ? void 0 : e;
	}
}, ye = class extends R {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== M);
	}
}, be = class extends R {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = F(this, e, t, 0) ?? M) === j) return;
		let n = this._$AH, r = e === M && n !== M || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== M && (n === M || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, xe = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		F(this, e);
	}
}, Se = {
	M: y,
	P: b,
	A: x,
	C: 1,
	L: _e,
	R: I,
	D: ue,
	V: F,
	I: L,
	H: R,
	N: ye,
	U: be,
	B: ve,
	F: xe
};
(0, _.litHtmlPolyfillSupport)?.(P, L), (_.litHtmlVersions ??= []).push("3.3.3");
var Ce = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new L(t.insertBefore(C(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, z = globalThis, B = class extends g {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ce(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return j;
	}
};
B._$litElement$ = !0, B.finalized = !0, z.litElementHydrateSupport?.({ LitElement: B }), (0, z.litElementPolyfillSupport)?.({ LitElement: B }), (z.litElementVersions ??= []).push("4.2.2");
// node_modules/@lit/reactive-element/decorators/property.js
var we = {
	attribute: !0,
	type: String,
	converter: m,
	reflect: !1,
	hasChanged: h
}, Te = (e = we, t, n) => {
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
function V(e) {
	return (t, n) => typeof n == "object" ? Te(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
// node_modules/@lit/reactive-element/decorators/state.js
function H(e) {
	return V({
		...e,
		state: !0,
		attribute: !1
	});
}
// node_modules/@lit/reactive-element/decorators/base.js
var Ee = (e, t, n) => (n.configurable = !0, n.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, n), n);
// node_modules/@lit/reactive-element/decorators/query.js
function De(e, t) {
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
			return Ee(n, r, { get() {
				let n = e.call(this);
				return n === void 0 && (n = a(this), (n !== null || this.hasUpdated) && t.call(this, n)), n;
			} });
		}
		return Ee(n, r, { get() {
			return a(this);
		} });
	};
}
// src/api.ts
var Oe = {
	red: "Red",
	white: "White",
	rose: "Rosé",
	sparkling: "Sparkling",
	dessert: "Dessert",
	other: "Other"
};
function ke(e, t) {
	return e.connection.subscribeMessage(t, { type: "wine_rack/subscribe" }, { resubscribe: !1 });
}
function Ae(e, t, n) {
	return e.callWS({
		type: "wine_rack/add_bottle",
		slot: t,
		bottle: n
	});
}
function je(e, t) {
	return e.callWS({
		type: "wine_rack/read_label",
		photo_id: t
	});
}
async function Me(e, t) {
	let n = new FormData();
	n.append("photo", t);
	let r = await e.fetchWithAuth("/api/wine_rack/photo", {
		method: "POST",
		body: n
	});
	if (!r.ok) throw await Ne(r);
	return (await r.json()).photo_id;
}
async function Ne(e) {
	return e.headers.get("content-type")?.includes("application/json") ? {
		code: (await e.json()).code,
		message: e.statusText
	} : {
		code: e.status === 413 ? "too_large" : "upload_failed",
		message: e.statusText
	};
}
// src/styles.ts
var Pe = o`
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
`, U = o`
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
`;
// \0@oxc-project+runtime@0.160.0/helpers/esm/decorate.js
function W(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/bottle-form.ts
function Fe(e, t, n) {
	let r = Object.entries(t).filter(([e, t]) => t !== null && !n.has(e));
	return {
		...e,
		...Object.fromEntries(r)
	};
}
var G = class extends B {
	constructor(...e) {
		super(...e), this.initial = {}, this.reading = !1, this.saving = !1, this.values = {}, this.typedFields = /* @__PURE__ */ new Set();
	}
	willUpdate(e) {
		e.has("initial") && (this.values = { ...this.initial }, this.typedFields.clear()), e.has("suggested") && this.suggested && (this.values = Fe(this.values, this.suggested, this.typedFields));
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
		this.dispatchEvent(new CustomEvent("bottle-submit", {
			detail: r,
			bubbles: !0,
			composed: !0
		}));
	}
	renderInput(e, t, n = "text") {
		return A`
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
		return A`
      <form @submit=${this.submit}>
        ${this.reading ? A`<p class="reading">Reading the label…</p>` : ""}
        ${this.renderInput("name", "Name")} ${this.renderInput("producer", "Producer")}
        ${this.renderInput("vintage", "Vintage", "number")}
        <label>
          Type
          <select @change=${(e) => this.setField("type", e.target.value)}>
            <option value="" ?selected=${!this.values.type}>Unknown</option>
            ${Object.entries(Oe).map(([e, t]) => A`<option value=${e} ?selected=${this.values.type === e}>${t}</option>`)}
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
        ${this.renderInput("added_at", "Date added", "date")}
        <button class="primary" type="submit" ?disabled=${this.saving}>Save</button>
      </form>
    `;
	}
	static {
		this.styles = [
			Pe,
			U,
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
W([V({ attribute: !1 })], G.prototype, "initial", void 0), W([V({ attribute: !1 })], G.prototype, "suggested", void 0), W([V({ type: Boolean })], G.prototype, "reading", void 0), W([V({ type: Boolean })], G.prototype, "saving", void 0), W([H()], G.prototype, "values", void 0);
// node_modules/lit-html/directive-helpers.js
var { I: Ie } = Se, Le = (e) => e === null || typeof e != "object" && typeof e != "function", Re = (e) => e.strings === void 0, ze = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Be = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Ve = class {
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
}, K = (e, t) => {
	let n = e._$AN;
	if (n === void 0) return !1;
	for (let e of n) e._$AO?.(t, !1), K(e, t);
	return !0;
}, q = (e) => {
	let t, n;
	do {
		if ((t = e._$AM) === void 0) break;
		n = t._$AN, n.delete(e), e = t;
	} while (n?.size === 0);
}, He = (e) => {
	for (let t; t = e._$AM; e = t) {
		let n = t._$AN;
		if (n === void 0) t._$AN = n = /* @__PURE__ */ new Set();
		else if (n.has(e)) break;
		n.add(e), Ge(t);
	}
};
function Ue(e) {
	this._$AN === void 0 ? this._$AM = e : (q(this), this._$AM = e, He(this));
}
function We(e, t = !1, n = 0) {
	let r = this._$AH, i = this._$AN;
	if (i !== void 0 && i.size !== 0) {
		if (t) {
			if (Array.isArray(r)) for (let e = n; e < r.length; e++) K(r[e], !1), q(r[e]);
			else r != null && (K(r, !1), q(r));
		} else K(this, e);
	}
}
var Ge = (e) => {
	e.type == ze.CHILD && (e._$AP ??= We, e._$AQ ??= Ue);
}, Ke = class extends Ve {
	constructor() {
		super(...arguments), this._$AN = void 0;
	}
	_$AT(e, t, n) {
		super._$AT(e, t, n), He(this), this.isConnected = e._$AU;
	}
	_$AO(e, t = !0) {
		e !== this.isConnected && (this.isConnected = e, e ? this.reconnected?.() : this.disconnected?.()), t && (K(this, e), q(this));
	}
	setValue(e) {
		if (Re(this._$Ct)) this._$Ct._$AI(e, this);
		else {
			let t = [...this._$Ct._$AH];
			t[this._$Ci] = e, this._$Ct._$AI(t, this, 0);
		}
	}
	disconnected() {}
	reconnected() {}
}, qe = class {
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
}, Je = class {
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
}, Ye = (e) => !Le(e) && typeof e.then == "function", Xe = 0x3fffffff, Ze = Be(class extends Ke {
	constructor() {
		super(...arguments), this._$Cwt = Xe, this._$Cbt = [], this._$CK = new qe(this), this._$CX = new Je();
	}
	render(...e) {
		return e.find((e) => !Ye(e)) ?? j;
	}
	update(e, t) {
		let n = this._$Cbt, r = n.length;
		this._$Cbt = t;
		let i = this._$CK, a = this._$CX;
		this.isConnected || this.disconnected();
		for (let e = 0; e < t.length && !(e > this._$Cwt); e++) {
			let o = t[e];
			if (!Ye(o)) return this._$Cwt = e, o;
			e < r && o === n[e] || (this._$Cwt = Xe, r = 0, Promise.resolve(o).then(async (e) => {
				for (; a.get();) await a.get();
				let t = i.deref();
				if (t !== void 0) {
					let n = t._$Cbt.indexOf(o);
					n > -1 && n < t._$Cwt && (t._$Cwt = n, t.setValue(e));
				}
			}));
		}
		return j;
	}
	disconnected() {
		this._$CK.disconnect(), this._$CX.pause();
	}
	reconnected() {
		this._$CK.reconnect(this), this._$CX.resume();
	}
}), Qe = 3600, $e = 3e5, J = /* @__PURE__ */ new Map();
function et(e, t, n) {
	let r = `/media/local/wine_rack/${t}${n === "thumb" ? "_thumb" : ""}.jpg`, i = J.get(r);
	if (i && Date.now() < i.expiresAt - $e) return i;
	let a = e.callWS({
		type: "auth/sign_path",
		path: r,
		expires: Qe
	}).then((e) => e.path), o = {
		url: a,
		src: a.catch(() => (J.delete(r), M)),
		expiresAt: Date.now() + Qe * 1e3
	};
	return J.set(r, o), o;
}
function tt(e, t, n) {
	return et(e, t, n).src;
}
function Y(e, t, n = "") {
	return A`<img src=${Ze(tt(e, t, "thumb"), M)} alt=${n} />`;
}
// src/previous-picker.ts
var nt = 30;
function rt(e, t) {
	let n = t.trim().toLowerCase();
	return e.name.toLowerCase().includes(n) || (e.producer?.toLowerCase().includes(n) ?? !1);
}
function it(e, t) {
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
		if (r.has(n) || !rt(e, t)) continue;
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
var X = class extends B {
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
		let e = it(this.rackState, this.query).slice(0, nt);
		return A`
      <input
        type="search"
        placeholder="Search name or producer"
        .value=${this.query}
        @input=${(e) => this.query = e.target.value}
      />
      ${e.length === 0 ? A`<p class="empty">No bottles found.</p>` : M}
      <ul>
        ${e.map((e) => A`
            <li>
              <button @click=${() => this.select(e)}>
                ${e.photo_id ? Y(this.hass, e.photo_id) : A`<span class="thumb"></span>`}
                <span>${e.name}${e.vintage ? ` ${e.vintage}` : ""}</span>
                <span class="producer">${e.producer ?? ""}</span>
              </button>
            </li>
          `)}
      </ul>
    `;
	}
	static {
		this.styles = [
			Pe,
			U,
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
W([V({ attribute: !1 })], X.prototype, "rackState", void 0), W([H()], X.prototype, "query", void 0);
// src/layout.ts
var at = "ABCDE", ot = "FGHIJ";
function Z(e, t) {
	return `${e}${t}`;
}
// src/rack-grid.ts
var st = {
	red: "--red-color",
	white: "--amber-color",
	rose: "--pink-color",
	sparkling: "--yellow-color",
	dessert: "--orange-color",
	other: "--grey-color"
}, ct = Array.from({ length: 10 }, (e, t) => t + 1), lt = class extends B {
	constructor(...e) {
		super(...e), this.bottles = {};
	}
	selectSlot(e) {
		this.dispatchEvent(new CustomEvent("slot-selected", {
			detail: { slot: e },
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return A`
      <div class="grid">
        ${ct.map((e) => A`
            ${[...at].map((t) => this.renderSlot(Z(t, e)))}
            <span class="block-gap"></span>
            ${[...ot].map((t) => this.renderSlot(Z(t, e)))}
          `)}
      </div>
    `;
	}
	renderSlot(e) {
		let t = this.bottles[e];
		return A`
      <button
        class="slot ${t ? "occupied" : "empty"}"
        aria-label=${t ? `${e}: ${t.name}` : `${e}: empty`}
        @click=${() => this.selectSlot(e)}
      >
        ${t ? this.renderBottle(t) : M}
      </button>
    `;
	}
	renderBottle(e) {
		return A`
      <span class="dot" style="background: var(${st[e.type ?? "other"]})"></span>
      ${e.photo_id ? Y(this.hass, e.photo_id) : M}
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
W([V({ attribute: !1 })], lt.prototype, "bottles", void 0);
// src/rack-subscription.ts
var ut = 5e3, dt = ["not_loaded", "unknown_command"], ft = class {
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
				let e = await ke(this.hass, this.onState);
				this.running ? this.unsubscribe = e : e();
			} catch (e) {
				if (!dt.includes(e.code)) throw e;
				this.running && (this.onNotLoaded(), this.retryTimer = setTimeout(() => this.subscribe(), ut));
			} finally {
				this.subscribing = !1;
			}
		}
	}
}, pt = "This slot was just filled on another device", mt = "Couldn't read the label, fill it in yourself", ht = "This photo could not be used, fill it in yourself", Q = class extends B {
	constructor(...e) {
		super(...e), this.slot = "", this.bottle = null, this.step = "start", this.prefill = {}, this.photoId = null, this.reading = !1, this.uploading = !1, this.saving = !1, this.problem = "";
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
				this.photoId = await Me(this.hass, t);
			} catch {
				this.problem = ht, this.reading = !1;
				return;
			} finally {
				this.uploading = !1;
			}
			await this.readPhoto(this.photoId);
		}
	}
	async readPhoto(e) {
		this.reading = !0;
		try {
			this.suggested = await je(this.hass, e);
		} catch {
			this.problem = mt;
		} finally {
			this.reading = !1;
		}
	}
	usePrevious(e) {
		let { photo_id: t, ...n } = e;
		this.photoId = t, this.showForm(n);
	}
	async save(e) {
		this.saving = !0;
		try {
			await Ae(this.hass, this.slot, {
				...e.detail,
				photo_id: this.photoId
			}), this.dialog.close();
		} catch (e) {
			let t = e;
			if (t.code === "slot_taken") {
				this.dialog.close(pt);
				return;
			}
			this.problem = t.message;
		} finally {
			this.saving = !1;
		}
	}
	render() {
		return A`
      <dialog @close=${this.announceClosed} aria-labelledby="title">
        <header>
          <h2 id="title">${this.slot}</h2>
          <button class="close" aria-label="Close" @click=${() => this.dialog.close()}>✕</button>
        </header>
        ${this.problem ? A`<p class="problem" role="alert">${this.problem}</p>` : M}
        ${this.step === "start" ? this.renderStart() : M}
        ${this.step === "previous" ? A`<wine-rack-previous-picker
              .hass=${this.hass}
              .rackState=${this.rackState}
              @previous-selected=${(e) => this.usePrevious(e.detail)}
            ></wine-rack-previous-picker>` : M}
        ${this.step === "form" ? this.renderForm() : M}
      </dialog>
    `;
	}
	renderStart() {
		return A`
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
	renderForm() {
		return A`
      ${this.photoId ? Y(this.hass, this.photoId, "Label photo") : M}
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
		this.styles = [U, o`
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
    `];
	}
};
W([V()], Q.prototype, "slot", void 0), W([V({ attribute: !1 })], Q.prototype, "bottle", void 0), W([V({ attribute: !1 })], Q.prototype, "rackState", void 0), W([H()], Q.prototype, "step", void 0), W([H()], Q.prototype, "prefill", void 0), W([H()], Q.prototype, "photoId", void 0), W([H()], Q.prototype, "suggested", void 0), W([H()], Q.prototype, "reading", void 0), W([H()], Q.prototype, "uploading", void 0), W([H()], Q.prototype, "saving", void 0), W([H()], Q.prototype, "problem", void 0), W([De("dialog")], Q.prototype, "dialog", void 0);
// src/wine-rack-card.ts
var gt = new URL(import.meta.url).searchParams.get("v") ?? "unknown";
console.info(`%c  WINE-RACK-CARD \n%c  Version ${gt}    `, "color: orange; font-weight: bold; background: black", "color: white; font-weight: bold; background: dimgray");
var _t = 5e3, $ = class extends B {
	constructor(...e) {
		super(...e), this.tab = "rack", this.notLoaded = !1, this.notice = "", this.subscription = new ft((e) => {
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
		super.disconnectedCallback(), this.subscription.stop();
	}
	render() {
		return A`
      <div class="card">
        <div class="tabs" role="tablist">
          ${this.renderTab("rack", "Rack")} ${this.renderTab("history", "History")}
        </div>
        ${this.tab === "rack" ? this.renderRack() : A`<p class="message">No removed bottles yet.</p>`}
      </div>
    `;
	}
	renderTab(e, t) {
		return A`
      <button role="tab" aria-selected=${this.tab === e} @click=${() => this.tab = e}>
        ${t}
      </button>
    `;
	}
	renderRack() {
		return this.notLoaded ? A`<p class="message">The wine rack is not set up yet.</p>` : this.rackState ? A`
      ${this.notice ? A`<p class="notice" role="status">${this.notice}</p>` : ""}
      <wine-rack-grid
        .hass=${this.hass}
        .bottles=${this.rackState.bottles}
        @slot-selected=${(e) => this.openSlot(e.detail.slot)}
      ></wine-rack-grid>
      ${this.dialogSlot ? A`<wine-rack-slot-dialog
            .hass=${this.hass}
            .slot=${this.dialogSlot}
            .rackState=${this.rackState}
            @dialog-closed=${(e) => this.closeSlot(e.detail.message)}
          ></wine-rack-slot-dialog>` : ""}
    ` : A`<p class="message">Loading…</p>`;
	}
	openSlot(e) {
		this.rackState?.bottles[e] || (this.dialogSlot = e);
	}
	closeSlot(e) {
		this.dialogSlot = void 0, this.notice = e, e && setTimeout(() => this.notice = "", _t);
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
      margin: 0 0 8px;
      color: var(--error-color);
      text-align: center;
    }
  `;
	}
};
W([H()], $.prototype, "rackState", void 0), W([H()], $.prototype, "tab", void 0), W([H()], $.prototype, "notLoaded", void 0), W([H()], $.prototype, "dialogSlot", void 0), W([H()], $.prototype, "notice", void 0), customElements.whenDefined("home-assistant").then(() => {
	customElements.define("wine-rack-grid", lt), customElements.define("wine-rack-bottle-form", G), customElements.define("wine-rack-previous-picker", X), customElements.define("wine-rack-slot-dialog", Q), customElements.define("wine-rack-card", $);
}), (window.customCards ??= []).push({
	type: "wine-rack-card",
	name: "Wine rack",
	description: "The wine rack as a grid, with label photos and a history of removed bottles."
});
export { $ as WineRackCard };
