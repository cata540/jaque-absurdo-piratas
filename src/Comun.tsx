import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, spring} from 'remotion';
import {loadFont as titular} from '@remotion/google-fonts/Cinzel';
import {loadFont as cuerpo} from '@remotion/google-fonts/Fredoka';
import data from './data.json';

export const CIN = titular('normal', {weights: ['800', '900'], subsets: ['latin']}).fontFamily;
export const FRE = cuerpo('normal', {weights: ['500', '700'], subsets: ['latin']}).fontFamily;

export type Linea = {t: number; f: number; ronda: number; hasta: number | null; texto: string; escena: string};
export type Escena = {at: number; tipo: string; ronda: number};
export type Ply = {t: number; dur: number; tipo: string; de: string; a: string; suceso: string; blanca: boolean; id: number; comida: number | null; nuevo: string | null; revivida: number | null; jaque: boolean; mate: boolean; explota: number[]};
export const LIN = data.lineas as Linea[];
export const ESC = data.escenas as Escena[];
export const PAR = data.partidas as unknown as Record<string, {inicio: {id: number; tipo: string; sq: string; nace?: boolean}[]; plies: Ply[]}>;
const PZ = data.piezas as Record<string, string>;

export const TINTA = '#2a2140', ORO = '#ffd23f', ORO2 = '#c98a00', MARMOL = '#f6f1e6', PIEDRA = '#cfc6b2', VINO = '#4a1030', ROJO = '#ff4d5e', CIELO = '#7fe7ff', OLIVA = '#8fae3b';
export const FIELTRO = '#0b4a30', FIELTRO2 = '#1a5c3f', CARMESI = '#7a0f24', PLOMO = '#4d525c', MORADO = '#3a2060';
/** paleta de esta tanda (Navidad): hielo, aurora boreal y pino navideño con vetas doradas (CORTEZA reusaba el marrón de Yggdrasil de la tanda nordica anterior; variedad.py lo detectaba como copiado) */
export const HIELO = '#7fe0ff', HIELO2 = '#e8fbff', ESCARCHA = '#2f7fa3', AURORA = '#7effc0', AURORA2 = '#b98bff', CORTEZA = '#163d22', CORTEZA2 = '#235c34', BRONCE = '#e8b83a';

export const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
export const ramp = (t: number, a: number, b: number, de = 0, hasta = 1, e: (x: number) => number = (x) => x) => interpolate(t, [a, b], [de, hasta], {...clamp, easing: e});
export const suave = Easing.inOut(Easing.cubic), fuera = Easing.out(Easing.cubic), dentro = Easing.in(Easing.cubic);
export const pop = (t: number, at: number) => (t < at ? 0 : spring({frame: (t - at) * 30, fps: 30, config: {damping: 12, stiffness: 170}}));
export const tiembla = (t: number, at: number, f: number, dur = 0.45) => { const k = t < at ? 0 : Math.max(0, 1 - (t - at) / dur); return {x: Math.sin(t * 87) * f * k, y: Math.cos(t * 71) * f * k}; };

export type Clave = [number, number, number, number];
/** si el hueco entre dos claves de camara pasa de `paso` segundos, mete puntos intermedios con una deriva suave:
 * ninguna escena se queda con el mismo plano fijo mas de un instante (detectado el 8-dic: resultados y marcador
 * se quedaban 2+ segundos clavados en la misma clave). */
export const densifica = (claves: Clave[], paso = 1.1, amp = 46): Clave[] => {
	const out: Clave[] = [claves[0]];
	for (let i = 0; i < claves.length - 1; i++) {
		const [t0, x0, y0, z0] = claves[i], [t1, x1, y1, z1] = claves[i + 1];
		/** tope duro: una clave mal encontrada (p.ej. frase() sin match, cayendo en su default de 1e9) no debe
		 * traducirse en un bucle de cientos de millones de iteraciones que cuelga el render (visto 8-dic, Piratas). */
		const n = Math.min(200, Math.floor((t1 - t0) / paso));
		for (let j = 1; j <= n; j++) {
			const f = j / (n + 1), tt = t0 + (t1 - t0) * f;
			out.push([tt, x0 + (x1 - x0) * f + Math.sin(tt * 1.7 + i) * amp, y0 + (y1 - y0) * f + Math.cos(tt * 1.3 + i * 2) * amp * 0.6, z0 + (z1 - z0) * f]);
		}
		out.push(claves[i + 1]);
	}
	return out;
};
export const camara = (t: number, claves: Clave[], giro = 0): React.CSSProperties => {
	let a = claves[0], b = claves[0];
	for (const c of claves) { if (c[0] <= t) { a = c; b = c; } else { b = c; break; } }
	const dur = Math.min(0.5, Math.max(0.01, b[0] - a[0]));
	const k = a === b ? 0 : suave(Math.min(1, Math.max(0, (t - (b[0] - dur)) / dur)));
	const z = Math.max(1, a[3] + (b[3] - a[3]) * k);
	const lim = (v: number, m: number, total: number) => Math.min(total - m / z, Math.max(m / z, v));
	const cx = lim(a[1] + (b[1] - a[1]) * k, 960, 1920), cy = lim(a[2] + (b[2] - a[2]) * k, 540, 1080);
	return {position: 'absolute', width: 1920, height: 1080, transform: `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z}) rotate(${giro}deg)`, transformOrigin: '0 0'};
};

export const Txt: React.FC<{x: number; y: number; s: number; c?: string; f?: string; w?: number; centro?: boolean; borde?: number; max?: number; st?: React.CSSProperties; children: React.ReactNode}> = ({x, y, s, c = '#fff', f = CIN, w, centro, borde, max, st, children}) => (
	<div style={{position: 'absolute', left: x, top: y, fontFamily: f, fontSize: s, fontWeight: w ?? (f === CIN ? 900 : 700), color: c, whiteSpace: max ? 'normal' : 'nowrap', width: max, textAlign: centro ? 'center' : 'left', lineHeight: 1.12, translate: centro ? '-50% 0' : undefined, WebkitTextStroke: borde ? `${borde}px ${TINTA}` : undefined, paintOrder: 'stroke fill', ...st}}>{children}</div>
);

/** texto que cae como una losa y levanta polvo */
export const Losa: React.FC<{t: number; at: number; x: number; y: number; s: number; c?: string; children: React.ReactNode}> = ({t, at, x, y, s, c = ORO, children}) => {
	if (t < at) return null;
	const k = ramp(t, at, at + 0.2, 0, 1, dentro);
	return (
		<>
			<Txt x={x} y={y - (1 - k) * 320} s={s} c={c} centro borde={s * 0.16} st={{opacity: Math.min(1, k * 3), scale: `1 ${k < 1 ? 1.15 : 1 + Math.sin(Math.min(1, (t - at - 0.2) * 5) * Math.PI) * -0.12}`, textShadow: '0 12px 0 rgba(42,33,64,.55)'}}>{children}</Txt>
			<Polvareda t={t} at={at + 0.2} x={x} y={y + s} r={s * 2.2} />
		</>
	);
};

export const Polvareda: React.FC<{t: number; at: number; x: number; y: number; r: number}> = ({t, at, x, y, r}) => {
	const k = (t - at) / 0.8;
	if (k < 0 || k > 1) return null;
	return <>{Array.from({length: 14}).map((_, i) => { const lado = i % 2 ? 1 : -1; const d = fuera(k) * r * (0.3 + random('pd' + i)); const tam = 26 + random('pt' + i) * 50 + k * 40; return <div key={i} style={{position: 'absolute', left: x + lado * d - tam / 2, top: y - random('py' + i) * 70 * k - tam / 2, width: tam, height: tam, borderRadius: '50%', background: '#f3e3c8', opacity: 0.75 * (1 - k)}} />; })}</>;
};

/** esquirlas (captura/rotura generica) */
export const Esquirlas: React.FC<{t: number; at: number; x: number; y: number; r: number; n?: number; col?: string}> = ({t, at, x, y, r, n = 18, col = '#4a3c6b'}) => {
	const k = (t - at) / 0.8;
	if (k < 0 || k > 1) return null;
	return <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{Array.from({length: n}).map((_, i) => {
		const a = (i / n) * Math.PI * 2 + random('e' + i), d = r * fuera(k) * (0.4 + random('ed' + i)), s = 12 + random('es' + i) * 22;
		return <polygon key={i} points={`0,${-s} ${s * 0.7},${s * 0.5} ${-s * 0.6},${s * 0.4}`} fill={i % 3 ? col : MARMOL} stroke={TINTA} strokeWidth={3} opacity={1 - k * k} transform={`translate(${x + Math.cos(a) * d} ${y + Math.sin(a) * d + 260 * k * k}) rotate(${k * 600 + i * 50})`} />;
	})}</svg>;
};

export const Pz: React.FC<{k: string; x: number; y: number; s: number; st?: React.CSSProperties}> = ({k, x, y, s, st}) => <svg viewBox="0 0 150 150" width={s} height={s} style={{position: 'absolute', left: x, top: y, overflow: 'visible', ...st}} dangerouslySetInnerHTML={{__html: PZ[k]}} />;

const grad = (id: string, paradas: [number, string][]) => <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">{paradas.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}</linearGradient>;
export const Defs: React.FC = () => (
	<svg width={0} height={0} style={{position: 'absolute'}}>
		<defs>
			{grad('marmol', [[0, '#ffffff'], [0.55, '#f6f2e8'], [1, '#d3cab6']])}
			{grad('oro', [[0, '#ffe66b'], [1, '#f0a30a']])}
			{grad('rojo', [[0, '#ff5a5f'], [1, '#b3123a']])}
			{grad('bronce', [[0, '#e8a15a'], [1, '#9a5420']])}
			{grad('violeta', [[0, '#8d7cf0'], [1, '#4a36ad']])}
			{grad('rosa', [[0, '#ff8fc4'], [1, '#d6337f']])}
			{grad('piel', [[0, '#ffe0bd'], [1, '#f0ab72']])}
			{grad('negro', [[0, '#6d6190'], [0.45, '#43385f'], [1, '#251c3d']])}
			{grad('fieltro', [[0, '#1f9c63'], [1, '#0b4a30']])}
			{grad('carmesi', [[0, '#e23a56'], [1, '#7a0f24']])}
			{grad('plomo', [[0, '#8d939c'], [1, '#4d525c']])}
			{grad('morado', [[0, '#8d5bd0'], [1, '#3a2060']])}
			{grad('hielo', [[0, HIELO2], [1, HIELO]])}
			{grad('corteza', [[0, CORTEZA2], [1, CORTEZA]])}
			{grad('bronce_runa', [[0, '#f0d99a'], [1, BRONCE]])}
			{grad('aurora', [[0, AURORA], [1, AURORA2]])}
		</defs>
	</svg>
);

/** el fondo del canal: cielo rojo de siempre (no cambia nunca). video7 lo cambió a azul helado solo para el especial de Navidad (excepción puntual aprobada 8-dic); este vídeo vuelve al estándar. */
export const Cielo: React.FC<{t: number}> = ({t}) => (
	<AbsoluteFill style={{background: 'radial-gradient(circle at 72% 12%, #ffd166 0%, #f0544f 38%, #3a0a3e 100%)'}}>
		{Array.from({length: 110}).map((_, i) => <div key={i} style={{position: 'absolute', left: random('ex' + i) * 1920, top: random('ey' + i) * 1080, width: 3 + random('er' + i) * 3, height: 3 + random('er' + i) * 3, borderRadius: 9, background: '#fff', opacity: 0.25 + 0.55 * Math.abs(Math.sin(t * (0.5 + random('ev' + i)) + i))}} />)}
		<div style={{position: 'absolute', left: 150 + t * 0.7, top: 90, width: 190, height: 190, borderRadius: 100, background: 'radial-gradient(circle at 35% 30%, #fff0d2, #e0624a 65%, #6b1747)'}} />
	</AbsoluteFill>
);

/** casillas coral y crema (siempre las mismas) */
export const Casillas: React.FC<{x: number; y: number; c: number; n?: number; m?: number; gris?: boolean; marco?: boolean}> = ({x, y, c, n = 8, m = 8, gris, marco = true}) => (
	<>
		{marco && <div style={{position: 'absolute', left: x - c * 0.14, top: y - c * 0.14, width: c * n + c * 0.28, height: c * m + c * 0.28, borderRadius: 10, background: gris ? '#5d6376' : 'linear-gradient(135deg,#ffe66b,#c98a00)', border: `5px solid ${TINTA}`, boxSizing: 'border-box', boxShadow: '0 16px 0 rgba(30,10,40,.35)'}} />}
		{Array.from({length: n * m}).map((_, i) => { const claro = ((i % n) + Math.floor(i / n)) % 2 === 0; return <div key={i} style={{position: 'absolute', left: x + (i % n) * c, top: y + Math.floor(i / n) * c, width: c + 0.5, height: c + 0.5, background: gris ? (claro ? '#cfd3dd' : '#767d91') : claro ? 'linear-gradient(135deg, #fff0d2, #ffdca8)' : 'linear-gradient(135deg, #e0624a, #bd3f45)'}} />; })}
	</>
);

export const Marmol: React.FC<{x: number; y: number; w: number; h: number; r?: number; st?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, r = 18, st, children}) => (
	<div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, background: `repeating-linear-gradient(112deg, rgba(160,148,125,.0) 0 90px, rgba(160,148,125,.22) 92px 95px, rgba(160,148,125,0) 99px 170px), linear-gradient(160deg, #fffdf7, ${MARMOL} 45%, ${PIEDRA})`, border: `6px solid ${TINTA}`, boxSizing: 'border-box', boxShadow: '0 16px 0 rgba(30,10,40,.35)', ...st}}>{children}</div>
);

/** mesa de fieltro verde con canto de oro: el panel nuevo de esta tanda */
export const Fieltro: React.FC<{x: number; y: number; w: number; h: number; r?: number; st?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, r = 22, st, children}) => (
	<div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, background: `radial-gradient(circle at 30% 20%, #228a56, ${FIELTRO} 70%)`, border: `7px solid ${ORO2}`, outline: `3px solid ${TINTA}`, outlineOffset: -10, boxSizing: 'border-box', boxShadow: '0 16px 0 rgba(10,20,15,.4)', ...st}}>{children}</div>
);

export const Greca: React.FC<{x: number; y: number; w: number; h?: number; c?: string}> = ({x, y, w, h = 26, c = ORO2}) => {
	const u = h * 1.5, n = Math.floor(w / u);
	return <svg width={w} height={h} style={{position: 'absolute', left: x + (w - n * u) / 2, top: y, overflow: 'visible'}}>{Array.from({length: n}).map((_, i) => <path key={i} d={`M${i * u} ${h} V0 H${i * u + u * 0.8} V${h * 0.7} H${i * u + u * 0.4} V${h * 0.4} M${i * u} ${h} H${i * u + u}`} stroke={c} strokeWidth={5} fill="none" />)}</svg>;
};

/** una carta (as/figura) marcada: usada en el marcador y en los efectos */
export const Carta: React.FC<{x: number; y: number; w: number; h: number; pinta?: string; col?: string; ang?: number; st?: React.CSSProperties}> = ({x, y, w, h, pinta = '♠', col = '#151416', ang = 0, st}) => (
	<div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: w * 0.1, background: '#fbfbf8', border: `${Math.max(3, w * 0.045)}px solid ${TINTA}`, boxSizing: 'border-box', rotate: `${ang}deg`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: w * 0.5, color: col, fontWeight: 900, boxShadow: '0 8px 0 rgba(10,20,15,.3)', ...st}}>{pinta}</div>
);

/** ficha de casino dorada: marcador (reemplaza al laurel) */
export const Ficha: React.FC<{x: number; y: number; s: number; c?: string; st?: React.CSSProperties}> = ({x, y, s, c = ORO, st}) => (
	<svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x, top: y, overflow: 'visible', ...st}}>
		<circle cx={50} cy={50} r={46} fill={c} stroke={TINTA} strokeWidth={6} />
		<circle cx={50} cy={50} r={30} fill="none" stroke={TINTA} strokeWidth={5} strokeDasharray="10 9" />
		{Array.from({length: 8}).map((_, i) => <rect key={i} x={46} y={2} width={8} height={16} rx={3} fill="#fff" stroke={TINTA} strokeWidth={3} transform={`rotate(${i * 45} 50 50)`} />)}
	</svg>
);

export const Rayo: React.FC<{t: number; at: number; x: number; y0: number; y1: number; w?: number}> = ({t, at, x, y0, y1, w = 22}) => {
	const k = t - at;
	if (k < 0 || k > 0.5) return null;
	const pts = Array.from({length: 9}).map((_, i) => `${x + (i && i < 8 ? (random('r' + i + Math.floor(t * 30)) - 0.5) * 160 : 0)},${y0 + ((y1 - y0) * i) / 8}`).join(' ');
	return (
		<>
			<AbsoluteFill style={{background: '#fff', opacity: Math.max(0, 0.8 - k * 3)}} />
			<svg width={1920} height={1080} style={{position: 'absolute', overflow: 'visible'}}><polyline points={pts} fill="none" stroke="#fff6b0" strokeWidth={w * 2.2} opacity={0.5 * (1 - k * 2)} /><polyline points={pts} fill="none" stroke="#fff" strokeWidth={w} opacity={1 - k * 2} /></svg>
		</>
	);
};

/** dado rodando */
export const Dado: React.FC<{x: number; y: number; s: number; giro: number}> = ({x, y, s, giro}) => (
	<svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x, top: y, overflow: 'visible', transform: `rotate(${giro}deg)`}}>
		<rect x={6} y={6} width={88} height={88} rx={18} fill="#fbfbf8" stroke={TINTA} strokeWidth={7} />
		{[[30, 30], [70, 30], [30, 70], [70, 70], [50, 50]].map(([cx, cy]) => <circle key={cx + '' + cy} cx={cx} cy={cy} r={8} fill={TINTA} />)}
	</svg>
);

/** puff de humo (purpurina de magia / puro de casino) */
export const Humo: React.FC<{t: number; at: number; x: number; y: number; col?: string}> = ({t, at, x, y, col = '#cfd3dd'}) => {
	const k = (t - at) / 1.1;
	if (k < 0 || k > 1) return null;
	return <>{Array.from({length: 16}).map((_, i) => { const a = random('hu' + i) * Math.PI * 2; const d = fuera(k) * (60 + random('hd' + i) * 170); const s = 30 + random('hs' + i) * 70 + k * 90; return <div key={i} style={{position: 'absolute', left: x + Math.cos(a) * d - s / 2, top: y + Math.sin(a) * d * 0.6 - s / 2 - k * 90, width: s, height: s, borderRadius: '50%', background: col, opacity: 0.55 * (1 - k)}} />; })}</>;
};

export const Chispero: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => {
	const k = (t - at) / 0.7;
	if (k < 0 || k > 1) return null;
	return <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{Array.from({length: 22}).map((_, i) => {
		const a = -Math.PI / 2 + (random('s' + i) - 0.5) * 2.4, v = 130 + random('sv' + i) * 260;
		const px = (q: number) => x + Math.cos(a) * v * q, py = (q: number) => y + Math.sin(a) * v * q + 280 * q * q;
		return <line key={i} x1={px(Math.max(0, k - 0.12))} y1={py(Math.max(0, k - 0.12))} x2={px(k)} y2={py(k)} stroke={i % 3 ? ORO : '#ff7a1a'} strokeWidth={9 * (1 - k) + 2} strokeLinecap="round" />;
	})}</svg>;
};

export const actualDe = (t: number, filtro: (l: Linea) => boolean) => [...LIN].reverse().find((l) => filtro(l) && t >= l.t - 0.15);

/** panel de corteza de Yggdrasil con canto de bronce rúnico: el panel nuevo de esta tanda (sustituye al mimbre/fieltro) */
export const Rama: React.FC<{x: number; y: number; w: number; h: number; r?: number; st?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, r = 24, st, children}) => (
	<div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, background: `repeating-linear-gradient(100deg, rgba(0,0,0,0) 0 14px, rgba(0,0,0,.14) 15px 17px), radial-gradient(circle at 30% 18%, ${CORTEZA2}, ${CORTEZA} 70%)`, border: `7px solid ${BRONCE}`, outline: `3px solid ${TINTA}`, outlineOffset: -10, boxSizing: 'border-box', boxShadow: '0 16px 0 rgba(10,15,25,.4)', ...st}}>{children}</div>
);

/** piedra ruica (particula/decoracion, sustituye al ovillo de lana) */
export const Runa: React.FC<{x: number; y: number; s: number; ang?: number; col?: string}> = ({x, y, s, ang = 0, col = HIELO}) => (
	<svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', transform: `rotate(${ang}deg)`}}>
		<rect x={10} y={10} width={80} height={80} rx={12} fill={col} stroke={TINTA} strokeWidth={6} />
		<path d="M30 70 L50 30 L70 70 M38 55 H62" fill="none" stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
	</svg>
);

/** carambano cruzado (reemplaza a las agujas de punto / efecto de poder generico) */
export const Carambano: React.FC<{x: number; y: number; s: number; giro?: number}> = ({x, y, s, giro = 0}) => (
	<svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', transform: `rotate(${giro}deg)`}}>
		<line x1={10} y1={90} x2={90} y2={10} stroke={HIELO} strokeWidth={7} strokeLinecap="round" /><circle cx={10} cy={90} r={7} fill="#fbfbf8" stroke={TINTA} strokeWidth={3} />
		<line x1={10} y1={10} x2={90} y2={90} stroke={HIELO} strokeWidth={7} strokeLinecap="round" /><circle cx={10} cy={10} r={7} fill="#fbfbf8" stroke={TINTA} strokeWidth={3} />
	</svg>
);

/** esquirlas de hielo que se funden (particula generica nueva, sustituye a la lana) */
export const Escarcha: React.FC<{t: number; at: number; x: number; y: number; col?: string}> = ({t, at, x, y, col = HIELO2}) => {
	const k = (t - at) / 1.0;
	if (k < 0 || k > 1) return null;
	return <>{Array.from({length: 14}).map((_, i) => { const a = random('wl' + i) * Math.PI * 2; const d = fuera(k) * (50 + random('wd' + i) * 160); const s = 10 + random('ws' + i) * 16; return <div key={i} style={{position: 'absolute', left: x + Math.cos(a) * d - s / 2, top: y + Math.sin(a) * d * 0.6 - s / 2 - k * 70, width: s, height: s * 2.2, borderRadius: s * 0.3, background: col, opacity: 0.8 * (1 - k), rotate: `${a}rad`}} />; })}</>;
};
