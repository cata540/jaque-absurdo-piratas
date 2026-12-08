export const AYUDAS: Record<string, string> = {N: 'capitan', P: 'grumete', C: 'contramaestre', A: 'loro', T: 'cofre'};
export const ORDEN = [1, 2, 3, 4, 5, 6];
export type Info = {nombre: string; personajes: string[]; corto: string; marcador: [number, number]};
export const INFO: Record<number, Info> = {
	1: {nombre: 'CAPITAN ANCORA', personajes: ['capitan'], corto: 'Al comer echa el ancla: intocable salvo por un caballo, pero no vuelve a moverse', marcador: [1, 0]},
	2: {nombre: 'GRUMETE POLVORA', personajes: ['grumete'], corto: 'Al comer estalla y arrasa alrededor; luego queda aturdido un turno', marcador: [2, 0]},
	3: {nombre: 'CONTRAMAESTRE NUDOS', personajes: ['contramaestre'], corto: 'Ata con un cabo 3 turnos; solo un nudo activo a la vez', marcador: [3, 0]},
	4: {nombre: 'LORO AUGUR', personajes: ['loro'], corto: 'Salva una pieza en peligro una vez por partida; luego queda aturdido', marcador: [4, 0]},
	5: {nombre: 'EL COFRE', personajes: ['cofre'], corto: 'Revive hasta 2 piezas caídas; ese turno no ataca', marcador: [5, 0]},
	6: {nombre: 'EL ASALTO FINAL', personajes: ['capitan', 'grumete', 'contramaestre', 'loro', 'cofre'], corto: '', marcador: [6, 0]},
};
export const NOMBRE: Record<string, string> = {capitan: 'CAPITAN ANCORA', grumete: 'GRUMETE POLVORA', contramaestre: 'CONTRAMAESTRE NUDOS', loro: 'LORO AUGUR', cofre: 'EL COFRE'};
export const etiqueta = (r: number) => (r <= 5 ? ['PRIMER', 'SEGUNDO', 'TERCER', 'CUARTO', 'QUINTO'][r - 1] + ' PIRATA' : 'EL ASALTO FINAL');
export const previo = (r: number): [number, number] => { const i = ORDEN.indexOf(r); return i > 0 ? INFO[ORDEN[i - 1]].marcador : [0, 0]; };
