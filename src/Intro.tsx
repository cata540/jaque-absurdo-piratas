import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Carambano, Cielo, Escarcha, HIELO, LIN, Losa, ORO, Pz, Txt, camara, dentro, ramp} from './Comun';

const CUATRO = ['duende', 'reno', 'angel', 'papanoel'];

/** gancho, parte 1: se desembalan los cuatro personajes y se insinua, sin ensenarla, la quinta pieza bajo el musgo */
const Revelacion: React.FC<{t: number; L: number[]}> = ({t, L}) => {
	const a = L[0] ?? 0, tease = L[1] ?? a + 6;
	return (
		<AbsoluteFill>
			<Cielo t={t} />
			<div style={camara(t, [[0, 960, 540, 1.25], [a + 0.6, 960, 540, 1.08], [tease, 960, 540, 1], [tease + 2, 960, 560, 1.05]])}>
				<Losa t={t} at={a + 0.2} x={960} y={90} s={62} c="#fff">MIS PIEZAS SON PIRATAS FANTASMA</Losa>
				{t >= a + 0.5 && CUATRO.map((k, i) => { const at = a + 0.6 + i * 0.4; const x = 280 + i * 420; return (
					<React.Fragment key={k}>
						{t >= at && <Pz k={k} x={x} y={560 - ramp(t, at, at + 0.4, 500, 0, dentro)} s={330} />}
						{t >= at + 0.35 && <Escarcha t={t} at={at + 0.35} x={x + 160} y={740} col="#eafcff" />}
					</React.Fragment>
				); })}
				{t >= tease && <>
					<AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(10,20,32,0) 55%, rgba(10,20,32,.92) 100%)', opacity: ramp(t, tease, tease + 0.5, 0, 1)}} />
					<div style={{position: 'absolute', left: 760, top: 900, width: 400, height: 90, borderRadius: 45, background: `rgba(127,224,255,.22)`, filter: 'blur(6px)', translate: `${Math.sin(t * 1.4) * 60}px 0`}} />
					<Carambano x={960 + Math.sin(t * 1.4) * 60} y={930} s={60} giro={t * 20} />
					<Losa t={t} at={tease + 0.4} x={960} y={1000} s={42} c={HIELO}>ALGO SE MUEVE BAJO EL MUSGO</Losa>
				</>}
			</div>
		</AbsoluteFill>
	);
};

/** gancho, parte 2: el precio de cada poder, y la pregunta del video */
const Precio: React.FC<{t: number; L: number[]}> = ({t, L}) => {
	const a = L[2] ?? 0, preg = L[3] ?? a + 10;
	const precios: [string, string][] = [['RACHA QUE OBLIGA A SEGUIR COMIENDO', '#ff6a3a'], ['UN RAPTO QUE PUEDE COSTAR DOS VIDAS', '#b98bff'], ['UN HALO DONADO PARA SIEMPRE', HIELO], ['UN MARTILLO QUE DUERME AL GOLPEAR', '#c9a24a']];
	return (
		<AbsoluteFill>
			<Cielo t={t} />
			<Txt x={960} y={80} s={56} centro borde={12}>CADA PODER TIENE UN PRECIO</Txt>
			{precios.map(([p, c], i) => { const at = a + 0.3 + i * 0.6; return t >= at ? <Txt key={p} x={960} y={230 + i * 110} s={42} c={c} centro borde={9} st={{opacity: ramp(t, at, at + 0.3, 0, 1)}}>{p}</Txt> : null; })}
			{t >= preg - 0.15 && <Losa t={t} at={preg} x={960} y={790} s={52} c="#fff">¿GANAN MÁS DE LO QUE CUESTAN?</Losa>}
		</AbsoluteFill>
	);
};

export const Intro: React.FC<{t: number}> = ({t}) => {
	const L = LIN.filter((l) => l.ronda === 0).map((l) => l.t - 0.15);
	const corte = L[2];
	return (
		<AbsoluteFill>
			{corte === undefined || t < corte ? <Revelacion t={t} L={L} /> : <Precio t={t} L={L} />}
			{corte !== undefined && <AbsoluteFill style={{background: '#4a3420', opacity: t >= corte ? ramp(t, corte, corte + 0.2, 0.85, 0) : 0}} />}
		</AbsoluteFill>
	);
};
