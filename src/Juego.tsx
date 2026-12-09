import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Carambano, Casillas, Cielo, Clave, ESC, Esquirlas, Ficha as Chip, Rama, FRE, Escarcha, LIN, Losa, ORO, ORO2, PAR, PLOMO, Ply, Pz, ROJO, Txt, HIELO, AURORA, AURORA2, BRONCE, actualDe, dentro, fuera, pop, ramp, suave, tiembla} from './Comun';
import {AYUDAS, INFO, ORDEN, etiqueta, previo} from './datos';

/** esta tanda el tablero va a la IZQUIERDA y el panel a la DERECHA (al reves que en la suegra): nada de calcar la misma composicion video tras video */
export const C = 126, BX = 24, BY = 36;
export const xyq = (q: string, bx = BX, by = BY, c = C) => ({x: bx + (q.charCodeAt(0) - 97) * c, y: by + (8 - Number(q[1])) * c});
const centro = (q: string) => { const p = xyq(q); return {x: p.x + C / 2, y: p.y + C / 2}; };
const FORMA_PLANA: Record<string, string> = {U: 'wp', L: 'wn', O: 'wb', T: 'wr', F: 'wq'};
// 8-dic-2026: comprobado en Gambito Loco (el outlier real del nicho, 298K vistas, "Ajedrez, pero
// mis piezas son DINOSAURIOS GIGANTES") fotograma a fotograma -- AHI SI el personaje ilustrado
// completo (el raptor) esta de pie sobre la base/peana de la pieza, en el propio tablero, en pose
// de accion. Las piezas rivales (negras) siguen siendo la silueta clasica lisa. Por eso el arte de
// fal.ai (figura(), personaje + peana) va tambien en el tablero, no solo en las escenas de
// presentacion; dibujo() usa la misma clave que las escenas grandes.
export const dibujo = (tipo: string) => (tipo === tipo.toUpperCase() ? (AYUDAS[tipo] ?? 'w' + tipo.toLowerCase()) : 'b' + tipo);
export const maquina = (tipo: string) => (tipo === tipo.toUpperCase() ? (FORMA_PLANA[tipo] ?? 'w' + tipo.toLowerCase()) : 'b' + tipo);

type Pieza = {id: number; tipo: string; x: number; y: number; q: string; fuera: number; nacioEn: number; vuela: number};
export const estado = (r: number, t: number) => {
	const g = PAR[r];
	const ps: Pieza[] = g.inicio.map((p) => ({id: p.id, tipo: p.tipo, q: p.sq, ...xyq(p.sq), fuera: -1, nacioEn: -1, vuela: 0}));
	const porId = new Map(ps.map((p) => [p.id, p]));
	const bajas: string[] = [];
	let ultima: Ply | null = null, usos = 0, n = 0;
	for (const m of g.plies) {
		if (t < m.t) break;
		ultima = m; n++;
		if (m.tipo === 'r') {
			// freya revive: una pieza nueva nace en la casilla destino, no se mueve nada
			const d = xyq(m.a);
			const nueva: Pieza = {id: m.revivida!, tipo: m.nuevo!, q: m.a, x: d.x, y: d.y, fuera: -1, nacioEn: m.t, vuela: 0};
			porId.set(m.revivida!, nueva);
			ps.push(nueva);
			if (t >= m.t) usos++;
			continue;
		}
		const p = porId.get(m.id)!;
		const comida = m.comida === null ? null : porId.get(m.comida)!;
		const o = xyq(m.de), d = xyq(m.a);
		const k = Math.min(1, (t - m.t) / m.dur);
		const e = suave(k);
		const salto = p.tipo === 'n' || p.tipo === 'N' || p.tipo === 'L';
		p.x = o.x + (d.x - o.x) * e; p.y = o.y + (d.y - o.y) * e - Math.sin(Math.PI * e) * (salto ? 90 : 14); p.vuela = k < 1 ? Math.sin(Math.PI * k) : 0;
		if (k >= 1) {
			p.q = m.a;
			if (comida) { comida.fuera = t - m.t - m.dur; bajas.push(comida.tipo); }
			if (m.explota) for (const eid of m.explota) {
				const ex = porId.get(eid);
				if (ex && ex.fuera < 0) { ex.fuera = t - m.t - m.dur; bajas.push(ex.tipo); }
			}
			if (m.nuevo) p.tipo = m.nuevo;
			if (m.suceso) usos++;
		}
	}
	return {ps, ultima, bajas, usos, n};
};

const GRITO = (m: Ply): [string, string] | null => {
	if (m.suceso === 'ancla') return ['¡ANCLA!', BRONCE];
	if (m.suceso === 'polvora') return ['¡PÓLVORA!', '#ff6a3a'];
	if (m.suceso === 'nudo') return ['¡NUDO!', HIELO];
	if (m.suceso === 'salva') return ['¡SALVA!', AURORA2];
	if (m.suceso === 'revive') return ['¡REVIVE!', ORO];
	return null;
};
const especial = (m: Ply) => !!GRITO(m) || m.mate;
/** ironia dramatica (usuario, 9-dic: "mira la competencia" -- Peon Enmascarado/Gambito Loco narran
 * siempre "lo que ve la maquina" (una pieza normal) justo antes de revelar lo que pasa de verdad).
 * Reusa maquina(), ya existente, para la pieza clasica que "ve" Stockfish. */
const NOMBRE_CLASICO: Record<string, string> = {wp: 'UN PEÓN NORMAL', wn: 'UN CABALLO NORMAL', wb: 'UN ALFIL NORMAL', wr: 'UNA TORRE NORMAL', wq: 'UNA DAMA NORMAL', wk: 'UN REY NORMAL'};
const loQueVe = (m: Ply) => (m.suceso === 'revive' ? null : NOMBRE_CLASICO[maquina(m.tipo)] ?? null);

const claves = (r: number): Clave[] => {
	const g = PAR[r];
	const lineas = LIN.filter((l) => l.ronda === r && l.escena === 'juego');
	/** cada ronda arranca con un encuadre de apertura ligeramente distinto (evita que las 6 rondas compartan el mismo plano fijo) */
	const dx0 = [0, -70, 50, -40, 70, -60, 30, -80, 60, -30][r % 10], dy0 = [0, 30, -40, 50, -20, 40, -50, 20, -30, 45][r % 10];
	const z0 = 1.14 + ((r * 7) % 5) * 0.02;
	const out: Clave[] = [[lineas[0].t - 0.8, 700 + dx0, 540 + dy0, z0], [lineas[0].t, 960, 540, 1]];
	const poner = (at: number, q: string | null, z: number) => { const c = q ? centro(q) : {x: 960, y: 540}; out.push([Math.max(at, out[out.length - 1][0] + 0.05), c.x, c.y, z]); };
	let hechas = 0;
	for (const l of lineas) {
		const hasta = l.hasta ?? hechas;
		const mias = g.plies.slice(hechas, hasta);
		hechas = hasta;
		if (!mias.length) { poner(l.t + 0.4, null, 1.0); poner(l.f, g.plies[Math.max(0, hechas - 1)]?.a ?? null, 1.12); }
		else if (mias.length > 3) {
			/** segmento largo: la camara deriva despacio en vez de quedarse en un unico plano fijo */
			const dur = l.f - l.t, mitad = l.t + dur * 0.55;
			const qa = mias[Math.floor(mias.length * 0.3)]?.a ?? null, qb = mias[Math.floor(mias.length * 0.7)]?.a ?? null;
			poner(l.t + 0.3, null, 1.0);
			poner(mitad, qa, 1.1);
			poner(l.f - Math.min(0.6, dur * 0.15), qb, 1.06);
		}
		else mias.forEach((m) => poner(m.t + 0.1, m.tipo === 'r' ? m.a : m.a, especial(m) ? 1.55 : 1.22));
		const u = mias[mias.length - 1];
		if (u && especial(u) && !u.mate) poner(u.t + u.dur + 1.4, null, 1);
		if (u && u.mate) poner(u.t + u.dur + 1.6, null, 1);
	}
	return out;
};
/** la camara solo mueve el tablero; el panel se queda quieto */
const zoom = (t: number, c: Clave[]): React.CSSProperties => {
	let a = c[0], b = c[0];
	for (const k of c) { if (k[0] <= t) { a = k; b = k; } else { b = k; break; } }
	const dur = Math.min(0.5, Math.max(0.01, b[0] - a[0]));
	const q = a === b ? 0 : suave(Math.min(1, Math.max(0, (t - (b[0] - dur)) / dur)));
	const z = Math.max(1, a[3] + (b[3] - a[3]) * q);
	const dentroX = (v: number) => Math.min(BX + 8 * C, Math.max(BX, v)), dentroY = (v: number) => Math.min(BY + 8 * C, Math.max(BY, v));
	const o = (u: Clave) => (u[3] <= 1.001 ? null : u);
	const oa = o(a) ?? o(b) ?? a, ob = o(b) ?? o(a) ?? b;
	const x = dentroX(oa[1] + (ob[1] - oa[1]) * q), y = dentroY(oa[2] + (ob[2] - oa[2]) * q);
	return {position: 'absolute', width: 1920, height: 1080, scale: `${z}`, transformOrigin: `${x}px ${y}px`};
};
const CAMARAS: Record<number, Clave[]> = {};
const cam = (r: number) => (CAMARAS[r] ??= claves(r));

const Efectos: React.FC<{t: number; u: Ply}> = ({t, u}) => {
	const d = centro(u.a), fin = u.t + u.dur, k = t - fin;
	return (
		<>
			{u.tipo === 'r' && t - u.t < 1.1 && <>
				<div style={{position: 'absolute', left: d.x - C * 0.6, top: d.y - C * 0.6, width: C * 1.2, height: C * 1.2, borderRadius: '50%', background: `radial-gradient(circle, #fff, ${HIELO} 45%, transparent 72%)`, opacity: ramp(t - u.t, 0.0, 0.6, 0.85, 0)}} />
				<Escarcha t={t} at={u.t + 0.1} x={d.x} y={d.y} col="#eafcff" />
			</>}
			{u.suceso === 'ancla' && t - u.t < 1.0 && <>
				<div style={{position: 'absolute', left: d.x - C * 0.7, top: d.y - C * 0.7, width: C * 1.4, height: C * 1.4, borderRadius: '50%', border: `10px solid ${BRONCE}`, boxSizing: 'border-box', opacity: ramp(t - u.t, 0.1, 0.5, 0.9, 0), scale: `${1 + ramp(t - u.t, 0.1, 0.7, 0, 1.4)}`}} />
			</>}
			{u.suceso === 'polvora' && t - u.t < 0.9 && <>
				<div style={{position: 'absolute', left: d.x - C * 0.4, top: d.y - C * 0.4, width: C * 0.8, height: C * 0.8, borderRadius: '50%', border: `8px solid #ff6a3a`, boxSizing: 'border-box', opacity: ramp(t - u.t, 0.1, 0.4, 0.95, 0), scale: `${1 + ramp(t - u.t, 0.1, 0.5, 0, 0.8)}`}} />
			</>}
			{u.suceso === 'nudo' && t - u.t < 1.0 && <>
				<div style={{position: 'absolute', left: d.x + C * 0.2, top: d.y - C * 0.1, width: 20, height: 20, borderRadius: '50%', background: HIELO, opacity: ramp(t - u.t, 0.1, 0.4, 1, 0)}} />
			</>}
			{u.suceso === 'salva' && t - u.t < 1.0 && <>
				<Carambano x={d.x} y={d.y - 90 - ramp(t - u.t, 0.1, 0.6, 0, 40, fuera)} s={70} giro={ramp(t - u.t, 0.1, 1.0, 0, 90)} />
			</>}
			{u.suceso === 'revive' && t - u.t < 1.1 && Array.from({length: 8}).map((_, i) => <div key={i} style={{position: 'absolute', left: d.x + Math.cos(i) * 30, top: d.y - ramp(t - u.t, 0, 1.0, 0, 220 + i * 18, fuera), width: 14, height: 14, borderRadius: '50%', background: AURORA, opacity: ramp(t - u.t, 0, 1.0, 0.9, 0)}} />)}
			{u.comida !== null && <Esquirlas t={t} at={fin} x={d.x} y={d.y} r={210} col={u.blanca ? '#e8a15a' : PLOMO} />}
			{u.mate && <Esquirlas t={t} at={fin} x={d.x} y={d.y} r={460} n={34} col={ORO2} />}
			{u.jaque && !u.mate && k >= 0 && k < 1.1 && <Txt x={Math.min(900, Math.max(180, d.x))} y={Math.max(70, d.y - 110 - k * 30)} s={58} c={ROJO} centro borde={13} st={{opacity: ramp(k, 0.8, 1.1, 1, 0)}}>¡JAQUE!</Txt>}
		</>
	);
};

const Tablilla: React.FC<{r: number; t: number}> = ({r, t}) => {
	const I = INFO[r];
	const e = estado(r, t);
	const g = PAR[r];
	const fin = g.plies[g.plies.length - 1];
	const acabo = t >= fin.t + fin.dur + 0.5;
	const marc = acabo ? I.marcador : previo(r);
	const VALOR: Record<string, number> = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 0, u: 1, l: 3, o: 3, t: 5, f: 9};
	const material = e.ps.filter((p) => p.fuera < 0).reduce((s, p) => s + (VALOR[p.tipo.toLowerCase()] ?? 0) * (p.tipo === p.tipo.toUpperCase() ? 1 : -1), 0);
	const X = 1088;
	const u = e.ultima, grito = u ? GRITO(u) : null, reciente = !!(u && grito && t - u.t - u.dur < 1.3);
	return (
		<>
			<Rama x={X} y={36} w={794} h={1008} r={30} />
			{[0, 1].map((l) => <React.Fragment key={l}>
				<Txt x={X + 200 + l * 394} y={82} s={34} c="#fff" centro>{l ? 'MÁQUINA' : 'PIRATAS'}</Txt>
				{Array.from({length: 6}).map((_, i) => <Chip key={i} x={X + 36 + l * 394 + i * 56} y={122} s={54} c={i < marc[l] ? (l ? '#c23a4a' : ORO) : 'rgba(255,255,255,.22)'} st={{scale: i === marc[l] - 1 && acabo ? `${1 + Math.sin(Math.min(1, (t - fin.t - fin.dur - 0.5) * 2) * Math.PI) * 0.8}` : '1'}} />)}
			</React.Fragment>)}
			<div style={{position: 'absolute', left: X + 24, top: 198, width: 746, height: 5, background: ORO2}} />
			<Txt x={X + 397} y={216} s={30} c={ORO} centro>{etiqueta(r)}</Txt>
			<Txt x={X + 397} y={254} s={I.nombre.length > 14 ? 36 : 58} c="#fff" centro>{I.nombre}</Txt>
			{I.personajes.map((k, i) => <Pz key={k} k={k} x={X + 40 + i * (I.personajes.length > 3 ? 144 : I.personajes.length === 3 ? 190 : I.personajes.length === 2 ? 200 : 0)} y={330 + Math.sin(t * 2.4 + i * 1.9) * 7} s={I.personajes.length > 3 ? 142 : I.personajes.length === 3 ? 176 : I.personajes.length === 2 ? 206 : 228} />)}
			{I.personajes.length === 1 && <>
				<Txt x={X + 540} y={348} s={32} c="#fdeedd" f={FRE} centro>poderes usados</Txt>
				<Txt x={X + 540} y={384} s={130} c="#fff" centro st={{scale: `${reciente ? 1.3 : 1}`}}>{e.usos}</Txt>
				<Txt x={X + 540} y={524} s={26} c="#eaf6ff" f={FRE} w={500} centro max={420}>{I.corto}</Txt>
			</>}
			<Txt x={X + 36} y={610} s={26} c="#eaf6ff">DETECTOR DE PODER</Txt>
			<div style={{position: 'absolute', left: X + 36, top: 644, width: 722, height: 34, borderRadius: 17, background: '#13202c', border: '3px solid #2a2140', boxSizing: 'border-box'}}>
				<div style={{position: 'absolute', left: 3, top: 3, width: Math.min(716, reciente ? 716 : 60 + e.usos * 40), height: 28, borderRadius: 14, background: reciente ? ROJO : HIELO}} />
			</div>
			<Txt x={X + 36} y={694} s={26} c={reciente ? ROJO : '#eaf6ff'} f={FRE} w={700} max={700}>{reciente ? grito![0] : 'sin saltar ahora mismo'}</Txt>
			<Txt x={X + 36} y={770} s={30} c="#fff" f={FRE}>ventaja de material</Txt>
			<Txt x={X + 36} y={806} s={100} c={material > 0 ? '#8fe7b0' : material < 0 ? '#ff8a90' : '#fff'}>{material > 0 ? `+${material}` : material}</Txt>
			<Txt x={X + 36} y={928} s={24} c="#cfe9f2" f={FRE}>caídos del otro bando</Txt>
			{e.bajas.filter((k) => k === k.toLowerCase()).slice(-5).map((k, i) => <Pz key={i} k={dibujo(k)} x={X + 26 + i * 74} y={956} s={78} />)}
			<Txt x={X + 590} y={972} s={32} c="#fff" centro>JUGADA {Math.ceil(e.n / 2)}</Txt>
		</>
	);
};

export const Partida: React.FC<{r: number; t: number}> = ({r, t}) => {
	const e = estado(r, t);
	const g = PAR[r];
	const u = e.ultima;
	const finp = g.plies[g.plies.length - 1];
	const entrada = ESC.find((s) => s.tipo === 'juego' && s.ronda === r)!.at;
	const prox = g.plies.find((m) => m.t > t && especial(m));
	const aviso = prox && prox.t - t < 0.9 ? prox : null;
	const golpe = u && u.mate ? tiembla(t, u.t + u.dur, 30) : {x: 0, y: 0};
	const grito = u ? GRITO(u) : null;
	const gat = u ? u.t + u.dur : 0;
	const mat = t - finp.t - finp.dur;
	const giro = r === 6 ? actualDe(t, (l) => l.ronda === 6 && l.texto.includes('no es una dama')) : null;
	return (
		<AbsoluteFill style={{translate: `${golpe.x}px ${golpe.y}px`}}>
			<Cielo t={t} />
			<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, clipPath: `inset(${BY - 20}px ${1920 - (BX + 8 * C + 20)}px ${1080 - (BY + 8 * C + 20)}px ${BX - 20}px round 12px)`}}>
			<div style={zoom(t, cam(r))}>
				<Casillas x={BX} y={BY} c={C} />
				{'abcdefgh'.split('').map((f, i) => <Txt key={f} x={BX + i * C + 7} y={BY + 8 * C - 28} s={22} c={i % 2 ? '#bd3f45' : '#ffe9c2'} f={FRE}>{f}</Txt>)}
				{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <Txt key={n} x={BX + 8 * C - 20} y={BY + (8 - n) * C + 4} s={22} c={n % 2 ? '#bd3f45' : '#ffe9c2'} f={FRE}>{n}</Txt>)}
				{u && [u.de, u.a].map((q, i) => <div key={i} style={{position: 'absolute', left: xyq(q).x + 6, top: xyq(q).y + 6, width: C - 12, height: C - 12, border: `7px solid ${u.blanca ? ORO : '#38f2a0'}`, borderRadius: 14, boxSizing: 'border-box', background: 'rgba(255,240,150,.18)'}} />)}
				{aviso && [aviso.de, aviso.a].map((q, i) => <div key={i} style={{position: 'absolute', left: xyq(q).x, top: xyq(q).y, width: C, height: C, borderRadius: '50%', border: '8px solid #fff', boxSizing: 'border-box', scale: `${1.5 - ((t * 1.6 + i * 0.5) % 1) * 0.6}`, opacity: 0.85}} />)}
				{[...e.ps].sort((a, b) => a.vuela - b.vuela || a.y - b.y).map((p) => {
					if (p.fuera > 0.3) return null;
					const lado = C * 1.12;
					const rota = p.fuera >= 0 ? p.fuera / 0.3 : 0;
					const base = p.nacioEn >= 0 ? p.nacioEn + 0.08 : entrada + 0.1 + (7 - Math.floor((p.y - BY) / C)) * 0.04;
					const apar = pop(t, base);
					const perdedor = finp.blanca ? 'k' : 'K';
					const cae = p.tipo === perdedor && t > finp.t + finp.dur ? ramp(t, finp.t + finp.dur, finp.t + finp.dur + 0.6, 0, 92, dentro) : 0;
					return (
						<React.Fragment key={p.id}>
							{p.fuera < 0 && <div style={{position: 'absolute', left: p.x + 20, top: p.y + C - 18 + p.vuela * 30, width: C - 40, height: 15, borderRadius: '50%', background: '#000', opacity: 0.2 * (1 - rota)}} />}
							<Pz k={dibujo(p.tipo)} x={p.x + (C - lado) / 2} y={p.y + C - lado - 3} s={lado} st={{transformOrigin: '50% 90%', scale: `${apar * (1 - rota) * (1 + p.vuela * 0.12)}`, rotate: `${cae + rota * -70}deg`, opacity: 1 - rota * 0.5}} />
						</React.Fragment>
					);
				})}
				{u && <Efectos t={t} u={u} />}
			</div>
			</div>
			<Tablilla r={r} t={t} />
			{/* ironia dramatica (9-dic, "mira la competencia"): un instante antes de cada poder, la maquina solo ve una pieza normal */}
			{aviso && loQueVe(aviso) && <Losa t={t} at={aviso.t - 0.85} x={1357} y={aviso.a[1] > '5' ? 680 : 190} s={32} c="#cfd8e0">LA MÁQUINA VE {loQueVe(aviso)}</Losa>}
			{grito && u && t >= gat && t < gat + 1.4 && !u.mate && <Losa t={t} at={gat - 0.1} x={1357} y={u.a[1] > '5' ? 780 : 90} s={grito[0].length > 10 ? 54 : 110} c={grito[1]}>{grito[0]}</Losa>}
			{mat > 0.05 && mat < 2.6 && <>
				<Rama x={924} y={380} w={866} h={300} st={{scale: `${pop(t, finp.t + finp.dur + 0.05)}`, rotate: '-3deg'}}>
					<Txt x={433} y={76} s={94} c="#fff" centro>JAQUE MATE</Txt>
					<Txt x={433} y={196} s={38} c={ORO} f={FRE} centro>los piratas fantasma ganan la manga</Txt>
				</Rama>
				{Array.from({length: 24}).map((_, i) => <div key={i} style={{position: 'absolute', left: random('lx' + i) * 1800 + 60, top: ((mat * (0.3 + random('ly' + i) * 0.35) + random('lz' + i)) % 1) * 1150 - 70, width: 30 + random('lw' + i) * 20, height: 30 + random('lw' + i) * 20, borderRadius: '50%', background: i % 2 ? HIELO : BRONCE, border: '4px solid #2a2140', rotate: `${mat * 200 + i * 40}deg`}} />)}
			</>}
			{giro && t < giro.t + giro.f - giro.t + 0.2 && <>
				<AbsoluteFill style={{background: '#0a1420', opacity: ramp(t, giro.t, giro.t + 0.4, 0, 0.88)}} />
				<Pz k="wk" x={960 - 150} y={320} s={300} st={{filter: 'drop-shadow(0 0 40px #7fe0ff)', opacity: ramp(t, giro.t, giro.t + 0.4, 0, 1), scale: `${pop(t, giro.t)}`}} />
				{t >= giro.t + 0.6 && <Losa t={t} at={giro.t + 0.7} x={960} y={840} s={76} c={ROJO}>ES EL REY</Losa>}
			</>}
		</AbsoluteFill>
	);
};
export {ORDEN};
