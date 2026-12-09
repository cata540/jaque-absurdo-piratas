import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cielo, Chispero, Escarcha, HIELO, LIN, Losa, ORO, Pz, Txt, camara, densifica, dentro, pop, ramp} from './Comun';

const CINCO = ['capitan', 'grumete', 'contramaestre', 'loro', 'cofre'] as const;

/** gancho, parte 1: ancla, polvora y el cofre-que-es-el-rey, tal cual los cuenta el guion linea a linea (no un
 * reparto generico de "4 personajes" copiado de otra tanda — aqui solo se narran estos 3 antes del titulo). */
const Revelacion: React.FC<{t: number; L: number[]}> = ({t, L}) => {
	const a0 = L[0] ?? 0, a1 = L[1] ?? a0 + 6, a2 = L[2] ?? a1 + 9, titulo = L[3] ?? a2 + 11;
	return (
		<AbsoluteFill>
			<Cielo t={t} />
			<div style={camara(t, densifica([[0, 960, 540, 1.25], [a0 + 0.3, 1200, 620, 1.5], [a1 - 0.3, 1200, 620, 1.5], [a1 + 0.3, 720, 620, 1.5], [a2 - 0.3, 720, 620, 1.5], [a2 + 0.3, 960, 540, 1.1], [titulo, 960, 520, 1.02]]))}>
				{t >= a0 && <>
					<Pz k="capitan" x={1050} y={420 - ramp(t, a0, a0 + 0.35, 260, 0, dentro)} s={340} st={{opacity: t < a1 - 0.3 ? 1 : ramp(t, a1 - 0.3, a1, 1, 0, dentro)}} />
					{t >= a0 + 0.5 && t < a1 && <Losa t={t} at={a0 + 0.5} x={1200} y={760} s={44} c={ORO}>ECHA EL ANCLA: SOLO UN CABALLO LA COME</Losa>}
				</>}
				{t >= a1 && <>
					<Pz k="grumete" x={570} y={420 - ramp(t, a1, a1 + 0.35, 260, 0, dentro)} s={320} st={{opacity: t < a2 - 0.3 ? 1 : ramp(t, a2 - 0.3, a2, 1, 0, dentro)}} />
					{t >= a1 + 0.5 && t < a2 && <Losa t={t} at={a1 + 0.5} x={720} y={760} s={44} c="#ff7a3a">UN PEÓN CON PÓLVORA ESCONDIDA</Losa>}
					{t >= a1 + 0.9 && t < a2 && <Chispero t={t} at={a1 + 0.9} x={570} y={500} />}
				</>}
				{t >= a2 && <>
					<Pz k="cofre" x={810} y={360 - ramp(t, a2, a2 + 0.35, 260, 0, dentro)} s={360} st={{opacity: t < titulo - 0.3 ? 1 : ramp(t, titulo - 0.3, titulo, 1, 0, dentro)}} />
					{t >= a2 + 0.5 && t < titulo && <Losa t={t} at={a2 + 0.5} x={960} y={780} s={44} c={HIELO}>ESA DAMA ES EL REY, DISFRAZADO</Losa>}
				</>}
				{t >= titulo && <>
					<Losa t={t} at={titulo + 0.1} x={960} y={90} s={62} c="#fff">MIS PIEZAS SON PIRATAS FANTASMA</Losa>
					{CINCO.map((k, i) => { const at = titulo + 0.5 + i * 0.22; const x = 220 + i * 320; return (
						<React.Fragment key={k}>
							{t >= at && <Pz k={k} x={x} y={620 - ramp(t, at, at + 0.35, 260, 0, dentro)} s={270} st={{scale: `${pop(t, at)}`}} />}
							{t >= at + 0.3 && <Escarcha t={t} at={at + 0.3} x={x + 140} y={820} col="#eafcff" />}
						</React.Fragment>
					); })}
				</>}
			</div>
		</AbsoluteFill>
	);
};

/** gancho, parte 2: el precio real de los 5 poderes (sacado de INFO[r].corto en datos.ts, no inventado ni copiado
 * de otra tanda) y la pregunta del video. */
const PRECIOS: [string, string][] = [
	['CAPITÁN: NO VUELVE A MOVERSE NUNCA MÁS', '#ff9a3a'],
	['GRUMETE: LUEGO QUEDA ATURDIDO UN TURNO', '#ff6a3a'],
	['CONTRAMAESTRE: SOLO UN NUDO ACTIVO A LA VEZ', '#7effc0'],
	['LORO: TAMBIÉN QUEDA ATURDIDO AL SALVAR', HIELO],
	['EL COFRE: ESE TURNO NO ATACA A NADIE', '#b98bff'],
];
const Precio: React.FC<{t: number; L: number[]; hasta: number}> = ({t, L, hasta}) => {
	const a = L[3] ?? 0, maquina = L[4] ?? a + 9, preg = L[6] ?? a + 20;
	return (
		<AbsoluteFill>
			<Cielo t={t} />
			{/** la camara sigue viva durante todo el bloque (de lo contrario queda congelada ~35s hasta la pregunta final) */}
			<div style={camara(t, densifica([[a, 960, 540, 1.05], [a + 3, 960, 540, 1], [maquina, 960, 580, 1.08], [Math.max(maquina + 2, hasta - 2), 960, 560, 1.03]]))}>
				<Txt x={960} y={70} s={54} centro borde={12}>CADA PODER TIENE UN PRECIO</Txt>
				{PRECIOS.map(([p, c], i) => { const at = a + 0.3 + i * 0.6; return t >= at ? <Txt key={p} x={960} y={200 + i * 95} s={34} c={c} centro borde={8} max={1500} st={{opacity: ramp(t, at, at + 0.3, 0, 1)}}>{p}</Txt> : null; })}
				{t >= maquina && t < preg - 0.3 && <Losa t={t} at={maquina} x={960} y={880} s={38} c="#fff">LA MÁQUINA NO SABE NADA DE TODO ESTO</Losa>}
				{t >= preg - 0.15 && <Losa t={t} at={preg} x={960} y={790} s={48} c="#fff">¿GANAN MÁS DE LO QUE CUESTAN?</Losa>}
			</div>
		</AbsoluteFill>
	);
};

export const Intro: React.FC<{t: number; hasta: number}> = ({t, hasta}) => {
	const L = LIN.filter((l) => l.ronda === 0).map((l) => l.t - 0.15);
	/** "corte" tiene que ir DESPUES de "titulo" (L[3]), no igual: si no, el reparto de los 5 piratas que empieza
	 * justo en "titulo" nunca llega a pintarse, porque Intro ya ha cambiado a Precio en ese mismo instante. */
	const corte = L[3] !== undefined ? L[3] + 2.2 : undefined;
	return (
		<AbsoluteFill>
			{corte === undefined || t < corte ? <Revelacion t={t} L={L} /> : <Precio t={t} L={L} hasta={hasta} />}
			{corte !== undefined && <AbsoluteFill style={{background: '#4a3420', opacity: t >= corte ? ramp(t, corte, corte + 0.2, 0.85, 0) : 0}} />}
		</AbsoluteFill>
	);
};
