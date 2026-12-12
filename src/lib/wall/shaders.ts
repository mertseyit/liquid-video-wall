// Cam karo shader'ları. Geometri: 1×1, 16×12 alt bölümlü düzlem; shader onu uQuad boyutuna
// (karo + gölge payı) ölçekler ve curve.ts'teki projectToSphere ile aynı yay eşlemesini uygular.

export const tileVertex = /* glsl */ `
uniform float uR;
uniform vec2 uCenter;
uniform vec2 uQuad;
uniform float uHover;
varying vec2 vUv;
varying vec3 vWorld;   // dünya konumu (model matrisi yok, p zaten dünyada)
varying vec3 vSphereN; // küre yüzey normali: ışığın/bakışın karoya göre açısı buradan gelir

void main() {
	vUv = uv;
	vec2 flatPos = uCenter + position.xy * uQuad * (1.0 + 0.03 * uHover);
	float d = length(flatPos);
	vec3 p = vec3(flatPos, 0.0);
	if (d > 0.0001) {
		float th = d / uR;
		p = vec3(flatPos / d * uR * sin(th), uR * (cos(th) - 1.0));
	}
	vSphereN = normalize(p - vec3(0.0, 0.0, -uR));
	p.z += uHover * 14.0;
	vWorld = p;
	gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

export const tileFragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vSphereN;

uniform sampler2D uVideo;
uniform sampler2D uLabel;
uniform sampler2D uEnv;      // equirectangular stüdyo ortamı (envMap.ts)
uniform float uVideoAspect;
uniform vec2 uSize;          // karo, px
uniform vec2 uQuad;          // karo + gölge payı, px
uniform float uRadius;       // köşe yarıçapı, px
uniform int uMode;           // 0 video, 1 poster, 2 düz renk
uniform vec3 uSurface;
uniform vec3 uInk;
uniform vec3 uWhite;
uniform float uBevel;        // pah genişliği, px
uniform float uBevelPower;   // superellipse üssü: 2 yastık, yüksek = keskin blok
uniform float uThickness;    // cam kalınlığı, px
uniform float uDome;         // yüzün ortadaki kabarıklığı, px
uniform float uRefract;      // kırılma gücü çarpanı
uniform float uIor;
uniform float uDispersion;   // kanal başına IOR farkı
uniform float uEnvIntensity;
uniform float uFaceVeil;     // düz yüzdeki yansıma oranı
uniform vec3 uTint;          // cam gövde rengi
uniform float uOpacity;

const float PI = 3.14159265;

float sdRoundBox(vec2 p, vec2 b, float r) {
	vec2 q = abs(p) - b + r;
	return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Superellipse pah profili (Codrops / kube.io) × hafif kubbe: yüz tam düz değil, ortası
// biraz kabarık. Kubbe yüzde hafif mercek büyütmesi ve açıya göre değişen yumuşak yansıma verir.
float glassHeight(vec2 p, vec2 hb) {
	float d = sdRoundBox(p, hb, uRadius);
	float e = clamp(1.0 + d / max(uBevel, 0.001), 0.0, 1.0);
	float profile = pow(max(1.0 - pow(e, uBevelPower), 0.0), 1.0 / uBevelPower);
	vec2 q = p / hb;
	float dome = uDome * (1.0 - 0.5 * dot(q, q));
	return profile * (uThickness + dome);
}

vec2 coverUv(vec2 uv) {
	float tileAspect = uSize.x / uSize.y;
	vec2 c = uv - 0.5;
	if (uVideoAspect > tileAspect) c.x *= tileAspect / uVideoAspect;
	else c.y *= uVideoAspect / tileAspect;
	return c + 0.5;
}

// Dışarı taşan örnekler aynalanır (iç yansıma gibi), kenara yapışıp çizgi çizgi akmaz.
vec2 mirrorUv(vec2 uv) {
	return 1.0 - abs(mod(uv, 2.0) - 1.0);
}

vec3 media(vec2 uv) {
	if (uMode == 2) return uSurface;
	return texture2D(uVideo, coverUv(mirrorUv(uv))).rgb;
}

vec3 envColor(vec3 R) {
	vec2 e = vec2(0.5 + atan(R.x, R.z) / (2.0 * PI), 0.5 + asin(clamp(R.y, -1.0, 1.0)) / PI);
	return texture2D(uEnv, e).rgb;
}

void main() {
	vec2 local = (vUv - 0.5) * uQuad;           // px, karo merkezine göre, y yukarı
	vec2 hb = uSize * 0.5;
	float sdf = sdRoundBox(local, hb, uRadius);
	float aa = max(fwidth(sdf), 0.5);

	// Karo dışı: yumuşak, aşağı kaymış lacivert gölge.
	if (sdf > 0.0) {
		float sh = sdRoundBox(local + vec2(0.0, uSize.y * 0.06), hb * 0.97, uRadius);
		float shadow = (1.0 - smoothstep(-uSize.y * 0.02, uSize.y * 0.12, sh)) * 0.14;
		float edge = 1.0 - smoothstep(-aa, aa, sdf);
		gl_FragColor = vec4(uInk, shadow * (1.0 - edge) * uOpacity);
		if (edge <= 0.0) return;
	}

	vec2 uv = local / uSize + 0.5;

	// Yükseklik alanından normal (sonlu farklar), teğet uzayında.
	float st = 1.0;
	float hx = glassHeight(local + vec2(st, 0.0), hb) - glassHeight(local - vec2(st, 0.0), hb);
	float hy = glassHeight(local + vec2(0.0, st), hb) - glassHeight(local - vec2(0.0, st), hb);
	vec3 nT = normalize(vec3(-hx / (2.0 * st), -hy / (2.0 * st), 1.0));

	// Küre üzerindeki karonun 3B çerçevesi: bakış açısı her karoda farklı.
	vec3 Ns = normalize(vSphereN);
	vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), Ns));
	vec3 B = cross(Ns, T);
	vec3 N = normalize(T * nT.x + B * nT.y + Ns * nT.z);
	vec3 V = normalize(cameraPosition - vWorld);

	// Kırılma: refract(-V, N, eta); ışın cam kalınlığı boyunca ilerler, videoda kayma verir.
	// Üç tap, her biri bir renk kanalına: hafif, gerçekçi dispersiyon.
	vec3 refracted = vec3(0.0);
	for (int i = 0; i < 3; i++) {
		float k = float(i) - 1.0;
		float eta = 1.0 / max(uIor + uDispersion * k, 1.0001);
		vec3 r = refract(-V, N, eta);
		vec3 rT = vec3(dot(r, T), dot(r, B), dot(r, Ns));
		float travel = uThickness / max(abs(rT.z), 0.05);
		vec2 off = rT.xy * travel * uRefract / uSize;
		vec3 c = media(uv + off);
		if (i == 0) refracted.r = c.r;
		else if (i == 1) refracted.g = c.g;
		else refracted.b = c.b;
	}
	// Camın kendi rengi: hafif mavimsi gövde (Codrops: refracted * tint).
	vec3 col = refracted * mix(uWhite, uTint, 0.22);

	// Metin okunaklılığı için altta ve üstte hafif koyulaşma.
	col = mix(col, uInk, smoothstep(0.45, 0.0, uv.y) * 0.35);
	col = mix(col, uInk, smoothstep(0.82, 1.0, uv.y) * 0.22);

	// Yansıma: ortam haritası, Schlick Fresnel ağırlığıyla.
	vec3 R = reflect(-V, N);
	float F = 0.04 + 0.96 * pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 5.0);
	// Yüzün tamamında ince bir yansıma perdesi: kubbe normaliyle açıya göre değişir.
	col = mix(col, envColor(R), clamp(uFaceVeil + F * uEnvIntensity, 0.0, 1.0));

	// Rim: kenarı saran ince ışık, üstte daha parlak.
	float rim = smoothstep(-1.6, 0.0, sdf);
	float rimTop = smoothstep(-0.6, 0.9, uv.y * 2.0 - 1.0);
	col = mix(col, uWhite, rim * mix(0.18, 0.6, rimTop));

	// Etiket dokusu: kırılmasız bindirilir.
	vec4 label = texture2D(uLabel, uv);
	col = mix(col, label.rgb, label.a);

	float alpha = 1.0 - smoothstep(-aa, aa, sdf);
	gl_FragColor = vec4(col, alpha * uOpacity);
}
`;
