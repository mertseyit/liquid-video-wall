// Hero arkasındaki "sıvı mermer" zemin. Domain-warp edilmiş fbm gürültüsü,
// dört token rengine (liquid1, liquid2, liquid3, bg) eşlenir.

export const liquidVertex = /* glsl */ `
varying vec2 vUv;
void main() {
	vUv = uv;
	gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const liquidFragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uColors[4];

float hash(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}

float noise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(
		mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
		mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
		u.y
	);
}

float fbm(vec2 p) {
	float v = 0.0;
	float a = 0.5;
	mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
	for (int i = 0; i < 5; i++) {
		v += a * noise(p);
		p = r * p * 2.0 + 3.1;
		a *= 0.5;
	}
	return v;
}

void main() {
	vec2 uv = vUv;
	vec2 p = uv;
	float aspect = uResolution.x / uResolution.y;
	p.x *= aspect;
	p *= 0.75;
	float t = uTime * 0.03;

	// İri ölçekli, yumuşak akış: az warp, yavaş zaman.
	vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3 - t)));
	vec2 r = vec2(fbm(p + 2.2 * q + vec2(1.7 + t, 9.2)), fbm(p + 2.2 * q + vec2(8.3, 2.8 + t)));
	float f = fbm(p + 2.0 * r);

	// Açık tonlar ağırlıklı: zemin çoğunlukla bg/liquid3, damarlarda liquid2/liquid1.
	vec3 col = mix(uColors[3], uColors[2], smoothstep(0.3, 0.6, f));
	col = mix(col, uColors[1], smoothstep(0.45, 0.75, f + 0.25 * r.x));
	col = mix(col, uColors[0], smoothstep(0.58, 0.9, f + 0.35 * q.y) * 0.9);

	// İpeksi parlama: yumuşak açık damarlar.
	float sheen = smoothstep(0.05, 0.0, abs(f - 0.6)) * 0.3;
	col = mix(col, uColors[3], sheen);

	// Ortada ve altta açık bir alan: başlık ve gradyan metin okunaklı kalsın.
	vec2 c = (uv - vec2(0.5, 0.45)) * vec2(aspect * 0.9, 1.0);
	float calm = smoothstep(0.55, 0.05, length(c));
	col = mix(col, uColors[3], calm * 0.7);
	col = mix(col, uColors[3], smoothstep(0.35, 0.0, uv.y) * 0.85);

	gl_FragColor = vec4(col, 1.0);
}
`;
