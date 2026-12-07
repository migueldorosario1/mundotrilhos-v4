/**
 * Normalização do campo `pais` dos sistemas em países reconhecidos (membros da ONU).
 *
 * O campo `pais` em sistemas.json é texto livre: traz combinações («Países Baixos e Alemanha»),
 * territórios («Porto Rico»), ilhas e regiões («Sicília», «Long Island (Nova York)») e variações
 * de grafia («Malawi»/«Maláui»). Contar valores distintos desse campo dava «464 países».
 *
 * Regras:
 *  - combinações são quebradas por «,», «/» e « e », preservando nomes compostos;
 *  - aliases são normalizados para um nome canônico;
 *  - ilhas e regiões subnacionais contam para o país-mãe (nunca como país à parte);
 *  - territórios dependentes, Taiwan, Cidade do Vaticano, Ordem Soberana e Militar de Malta,
 *    Saara Ocidental e Antártida NÃO contam como país (não são membros da ONU);
 *  - rótulos desconhecidos são ignorados na contagem (não inflam o número).
 */

export const PAISES_ONU: readonly string[] = [
	'Afeganistão', 'África do Sul', 'Albânia', 'Alemanha', 'Andorra', 'Angola', 'Antígua e Barbuda',
	'Arábia Saudita', 'Argélia', 'Argentina', 'Armênia', 'Austrália', 'Áustria', 'Azerbaijão',
	'Bahamas', 'Bahrein', 'Bangladesh', 'Barbados', 'Belarus', 'Bélgica', 'Belize', 'Benim', 'Bolívia',
	'Bósnia e Herzegovina', 'Botsuana', 'Brasil', 'Brunei', 'Bulgária', 'Burkina Faso', 'Burundi',
	'Butão', 'Cabo Verde', 'Camarões', 'Camboja', 'Canadá', 'Catar', 'Cazaquistão', 'Chade', 'Chile',
	'China', 'Chipre', 'Colômbia', 'Comores', 'Coreia do Norte', 'Coreia do Sul', 'Costa do Marfim',
	'Costa Rica', 'Croácia', 'Cuba', 'Dinamarca', 'Djibuti', 'Dominica', 'Egito', 'El Salvador',
	'Emirados Árabes Unidos', 'Equador', 'Eritreia', 'Eslováquia', 'Eslovênia', 'Espanha', 'Essuatíni',
	'Estados Federados da Micronésia', 'Estados Unidos', 'Estônia', 'Etiópia', 'Fiji', 'Filipinas',
	'Finlândia', 'França', 'Gabão', 'Gâmbia', 'Gana', 'Geórgia', 'Granada', 'Grécia', 'Guatemala',
	'Guiana', 'Guiné', 'Guiné Equatorial', 'Guiné-Bissau', 'Haiti', 'Honduras', 'Hungria', 'Iêmen',
	'Ilhas Marshall', 'Ilhas Salomão', 'Índia', 'Indonésia', 'Irã', 'Iraque', 'Irlanda', 'Islândia',
	'Israel', 'Itália', 'Jamaica', 'Japão', 'Jordânia', 'Kiribati', 'Kuwait', 'Laos', 'Lesoto',
	'Letônia', 'Líbano', 'Libéria', 'Líbia', 'Liechtenstein', 'Lituânia', 'Luxemburgo',
	'Macedônia do Norte', 'Madagascar', 'Malaui', 'Malásia', 'Maldivas', 'Mali', 'Malta', 'Marrocos',
	'Maurício', 'Mauritânia', 'México', 'Mianmar', 'Moçambique', 'Moldávia', 'Mônaco', 'Mongólia',
	'Montenegro', 'Namíbia', 'Nauru', 'Nepal', 'Nicarágua', 'Níger', 'Nigéria', 'Noruega',
	'Nova Zelândia', 'Omã', 'Países Baixos', 'Palau', 'Panamá', 'Papua-Nova Guiné', 'Paquistão',
	'Paraguai', 'Peru', 'Polônia', 'Portugal', 'Quênia', 'Quirguistão', 'Reino Unido',
	'República Centro-Africana', 'República Democrática do Congo', 'República do Congo',
	'República Dominicana', 'Romênia', 'Ruanda', 'Rússia', 'Samoa', 'San Marino', 'Santa Lúcia',
	'São Cristóvão e Névis', 'São Tomé e Príncipe', 'São Vicente e Granadinas', 'Seicheles', 'Senegal',
	'Serra Leoa', 'Sérvia', 'Singapura', 'Síria', 'Somália', 'Sri Lanka', 'Sudão', 'Sudão do Sul',
	'Suécia', 'Suíça', 'Suriname', 'Tailândia', 'Tajiquistão', 'Tanzânia', 'Tchéquia', 'Timor-Leste',
	'Togo', 'Tonga', 'Trinidad e Tobago', 'Tunísia', 'Turcomenistão', 'Turquia', 'Tuvalu', 'Ucrânia',
	'Uganda', 'Uruguai', 'Uzbequistão', 'Vanuatu', 'Venezuela', 'Vietnã', 'Zâmbia', 'Zimbábue',
];

const ONU = new Set(PAISES_ONU);

/** Variações de grafia → nome canônico (o canônico precisa estar em PAISES_ONU). */
const ALIASES: Record<string, string> = {
	'Eswatini': 'Essuatíni',
	'Malawi': 'Malaui',
	'Maláui': 'Malaui',
	'Cingapura': 'Singapura',
	'República Tcheca': 'Tchéquia',
	'RD Congo': 'República Democrática do Congo',
	'Micronésia': 'Estados Federados da Micronésia',
	'Tadjiquistão': 'Tajiquistão',
	'Seychelles': 'Seicheles',
	'EUA': 'Estados Unidos',
};

/**
 * Nomes (países ou territórios) que contêm « e » ou vírgula e não podem ser quebrados
 * ao separar combinações.
 */
const NOMES_COMPOSTOS: readonly string[] = [
	'Trinidad e Tobago', 'São Tomé e Príncipe', 'Bósnia e Herzegovina', 'Antígua e Barbuda',
	'São Cristóvão e Névis', 'São Vicente e Granadinas', 'Wallis e Futuna', 'Ilhas Turcas e Caicos',
	'Bonaire, Santo Eustáquio e Saba', 'Geórgia do Sul e Ilhas Sandwich do Sul', 'Akrotiri e Dhekelia',
	'São Pedro e Miquelão', 'Ilha Heard e Ilhas McDonald', 'Ilhas Ashmore e Cartier',
	'Ordem Soberana e Militar de Malta',
];

/**
 * Ilhas, arquipélagos e regiões que aparecem como «país» no campo, atribuídos ao país-mãe.
 * (Não inclui territórios dependentes, que ficam de fora da contagem de países.)
 */
const SUBNACIONAIS: Record<string, string> = {
	// Brasil
	'Fernando de Noronha': 'Brasil',
	'Ilha de Fernando de Noronha (Pernambuco)': 'Brasil',
	'Ilha de Santa Catarina — Florianópolis (Santa Catarina)': 'Brasil',
	'Ilha do Governador (Rio de Janeiro)': 'Brasil',
	'Ilha de Marajó — Soure, Salvaterra e Breves (Pará)': 'Brasil',
	'Ilha de Mosqueiro, Outeiro e Cotijuba (Belém — PA)': 'Brasil',
	'Ilha de São Luís / Upaon-Açu — São Luís (Maranhão)': 'Brasil',
	'Ilha de São Vicente e Santos (São Paulo)': 'Brasil',
	'Ilha Comprida e Iguape / Cananeia (São Paulo)': 'Brasil',
	'Ilha Grande (Angra dos Reis — RJ)': 'Brasil',
	'Ilha de Alcântara e Baía de São Marcos (Maranhão)': 'Brasil',
	'Ilha de Guarujá / Santo Amaro e Vicente de Carvalho (São Paulo)': 'Brasil',
	'Ilha de Itamaracá e Ilha do Recife / Santo Antônio (Pernambuco)': 'Brasil',
	'Ilha de Itaparica e Ilha de Madre de Deus — BA': 'Brasil',
	'Ilha de Paquetá e Ilha Fiscal / Ilha das Cobras (Rio de Janeiro)': 'Brasil',
	'Ilha de São Francisco do Sul — Porto e Corredor Ferroviário (Santa Catarina)': 'Brasil',
	'Ilha de São Sebastião (Ilhabela) e Ilha Anchieta — SP': 'Brasil',
	'Ilha de Tinharé / Morro de São Paulo e Boipeba (Bahia)': 'Brasil',
	'Ilha de Vitória — Porto de Vitória e Corredores Insulares (Espírito Santo)': 'Brasil',
	'Ilha do Bananal — Santa Isabel do Morro e São Félix do Araguaia (Tocantins / Mato Grosso)': 'Brasil',
	'Ilha do Mel, Ilha das Peças e Superagui — PR': 'Brasil',
	'Trindade e Martim Vaz / São Pedro e São Paulo': 'Brasil',
	// Estados Unidos
	'Long Island (Nova York)': 'Estados Unidos',
	'Staten Island (Nova York)': 'Estados Unidos',
	'Ilha de Oahu (Havaí)': 'Estados Unidos',
	'Ilha de Maui (Havaí)': 'Estados Unidos',
	"Ilha de Martha's Vineyard, Nantucket e Aquidneck (Rhode Island)": 'Estados Unidos',
	'Florida Keys (Key West, Pigeon Key e Islamorada)': 'Estados Unidos',
	'Ilha de Galveston e Padre Island (Texas)': 'Estados Unidos',
	'Ilhas San Juan, Bainbridge e Whidbey (Puget Sound — Washington)': 'Estados Unidos',
	'Arquipélago Alexander e Alasca Insular': 'Estados Unidos',
	// Canadá
	'Ilha de Vancouver': 'Canadá',
	'Ilha Cape Breton (Nova Escócia)': 'Canadá',
	'Ilha de Montreal e Île Jésus (Laval)': 'Canadá',
	'Ilha de Baffin, Ilha Cornwallis e Ilha Manitoulin': 'Canadá',
	'Ilha do Príncipe Eduardo e Terra Nova': 'Canadá',
	'Ilha de Sable': 'Canadá',
	// Itália
	'Sicília': 'Itália',
	'Sardenha': 'Itália',
	'Ilha de Capri, Ischia e Procida': 'Itália',
	'Ilha de Elba e Ilhas Eólias (Lipari)': 'Itália',
	'Ilhas de Pantelleria e Lampedusa': 'Itália',
	// Grécia
	'Creta e Rodes': 'Grécia',
	'Ilhas Cíclades e Espórades (Serifos, Milos, Naxos e Siro)': 'Grécia',
	'Monte Atos': 'Grécia',
	// França (partes integrais)
	'Córsega': 'França',
	"Ilha de Noirmoutier e Île d'Yeu": 'França',
	'Ilha de Oléron e Ilha de Ré': 'França',
	'Ilhas de Hyères (Porquerolles), Belle-Île e Ouessant': 'França',
	'Monte Saint-Michel e Ilhas Chausey': 'França',
	// Reino Unido (ilhas integrais)
	'Ilha de Wight': 'Reino Unido',
	'Ilha de Skye, Ilha de Mull e Ilha de Arran': 'Reino Unido',
	'Ilhas Scilly, Lundy e Ilha de Bute (Rothesay)': 'Reino Unido',
	'Ilha de Anglesey e Órcades': 'Reino Unido',
	'Ilha de Portland, Ilha de Hayling e Ilha de Sheppey': 'Reino Unido',
	// Espanha
	'Ilhas Baleares (Maiorca)': 'Espanha',
	'Ilha de Ibiza e Formentera (Pitiusas)': 'Espanha',
	'Ilhas Canárias': 'Espanha',
	// Portugal
	'Arquipélago da Madeira': 'Portugal',
	'Arquipélago dos Açores': 'Portugal',
	// América do Sul
	'Ilha Grande de Chiloé': 'Chile',
	'Arquipélago de Juan Fernández': 'Chile',
	'Ilha de Páscoa (Rapa Nui)': 'Chile',
	'Terra do Fogo': 'Chile',
	'Ilhas Galápagos': 'Equador',
	'Ilha de Margarita, Coche e Cubagua (Venezuela)': 'Venezuela',
	'Ilhas de San Andrés, Providencia e Tierra Bomba (Colômbia)': 'Colômbia',
	// Oceania
	'Tasmânia': 'Austrália',
	'Ilha Rottnest e Ilha Phillip': 'Austrália',
	'Ilha Macquarie': 'Austrália',
	'Ilha Waiheke e Ilha Stewart (Rakiura)': 'Nova Zelândia',
	// Ásia
	'Ilha de Okinawa (Ryukyu)': 'Japão',
	'Ilha de Sado': 'Japão',
	'Ilha de Awaji e Shōdoshima': 'Japão',
	'Ilha de Yakushima e Tanegashima': 'Japão',
	'Ilhas de Tsushima, Iki e Goto': 'Japão',
	'Ilha de Jeju': 'Coreia do Sul',
	'Ilha de Sacalina (Sakhalin)': 'Rússia',
	'Ilha de Hainan': 'China',
	'Ilha de Sumatra': 'Indonésia',
	'Ilha de Sulawesi (Celebes)': 'Indonésia',
	'Ilha de Bornéu (Kalimantan) e Madura': 'Indonésia',
	'Ilha de Penang (Malásia)': 'Malásia',
	'Ilha de Penang e Langkawi': 'Malásia',
	'Ilha de Mactan (Cebu), Palawan e Boracay (Filipinas)': 'Filipinas',
	'Ilhas Visayas (Cebu, Negros e Panay)': 'Filipinas',
	'Ilha de Phu Quoc e Ilha de Cat Ba (Vietnã)': 'Vietnã',
	'Ilha de Phú Quốc': 'Vietnã',
	'Ilha de Phuket e Koh Samui (Tailândia)': 'Tailândia',
	'Ilha de Sentosa e Jurong Island (Singapura)': 'Singapura',
	'Arquipélago de Socotra': 'Iêmen',
	// Europa
	'Ilha de Bornholm': 'Dinamarca',
	'Ilha de Fiónia e Lolland-Falster': 'Dinamarca',
	'Ilha de Zelândia (Sjælland) e Amager — Copenhague': 'Dinamarca',
	'Ilha de Hisingen, Orust e Tjörn (Gotemburgo)': 'Suécia',
	'Ilha de Gotlândia e Öland': 'Suécia',
	'Ilhas de Rügen, Sylt, Borkum e Wangerooge': 'Alemanha',
	'Ilha de Heligolândia': 'Alemanha',
	'Ilha de Usedom e Ilha de Fehmarn': 'Alemanha',
	'Ilhas da Zelândia (Walcheren, Zuid-Beveland e Schouwen-Duiveland)': 'Países Baixos',
	'Ilhas Frísias Holandesas (Texel / Schiermonnikoog)': 'Países Baixos',
	'Pôlderes e Ilhas Portuárias do Escalda (Antuérpia e Zeebrugge)': 'Bélgica',
	'Ilhas Lofoten, Vesterålen e Tromsøya': 'Noruega',
	'Ilhas de Saaremaa e Hiiumaa': 'Estônia',
	'Ilhas Dálmatas e Brijuni (Brioni, Hvar e Korčula)': 'Croácia',
	'Ilha de Wolin e Świnoujście (Uznam)': 'Polônia',
	'Arquipélago de Turku e Ilha de Kotka (Mussalo)': 'Finlândia',
	'Ilhas de Aran, Achill e Valentia': 'Irlanda',
	// Américas Central/Norte
	'Ilha de Cozumel, Isla Mujeres e Ilha del Carmen': 'México',
	'Arquipélago de Bocas del Toro e Ilhas de Amador / Taboga (Panamá)': 'Panamá',
	'Ilha de Ometepe, Corn Islands e Isletas de Granada (Nicarágua)': 'Nicarágua',
	'Ilhas da Baía (Roatán, Utila e Guanaja) e Ilha de El Tigre / Amapala (Honduras)': 'Honduras',
	// África
	'Ilha de Pemba e Arquipélago de Mafia (Tanzânia)': 'Tanzânia',
	'Arquipélago de Lamu e Ilha de Mombaça (Quênia)': 'Quênia',
	'Arquipélago dos Bijagós e Ilha de Bolama (Guiné-Bissau)': 'Guiné-Bissau',
	'Ilha de Bioko — Malabo e Luba (Guiné Equatorial)': 'Guiné Equatorial',
	'Ilha de Djerba e Ilhas Kerkennah (Tunísia)': 'Tunísia',
};

function limpar(s: string): string {
	return s.normalize('NFC').replace(/\s+/g, ' ').trim();
}

function paisCanonico(nome: string): string | null {
	const n = limpar(nome);
	const c = ALIASES[n] ?? n;
	return ONU.has(c) ? c : null;
}

/**
 * Devolve os países (membros da ONU, nome canônico) que um valor de `pais` representa.
 * Território, entidade não-ONU ou rótulo desconhecido → lista vazia.
 */
export function paisesOnuDe(pais: string | undefined | null): string[] {
	if (!pais) return [];
	const rotulo = limpar(pais);
	if (!rotulo) return [];

	// 1) rótulo inteiro conhecido
	const direto = paisCanonico(rotulo);
	if (direto) return [direto];
	const sub = SUBNACIONAIS[rotulo];
	if (sub) return [sub];

	// 2) combinação: tira parênteses (aposto/explicação), protege nomes compostos e quebra
	let texto = rotulo.replace(/\([^)]*\)/g, ' ');
	const guarda: string[] = [];
	for (const nome of [...NOMES_COMPOSTOS, ...PAISES_ONU, ...Object.keys(ALIASES)].sort(
		(a, b) => b.length - a.length
	)) {
		if (/ e |,/.test(nome) && texto.includes(nome)) {
			texto = texto.split(nome).join(`\u0000${guarda.length}\u0000`);
			guarda.push(nome);
		}
	}
	const atomos = texto
		.split(/\s*[,/;]\s*|\s+e\s+/)
		.map((p) => p.replace(/\u0000(\d+)\u0000/g, (_, i) => guarda[Number(i)]))
		.map(limpar)
		.filter(Boolean);

	const achados = new Set<string>();
	for (const a of atomos) {
		const p = paisCanonico(a) ?? SUBNACIONAIS[a];
		if (p) achados.add(p);
	}

	return [...achados];
}

/** Países únicos (membros da ONU) presentes numa lista de sistemas. */
export function paisesOnuUnicos(sistemas: ReadonlyArray<{ pais?: string | null }>): string[] {
	const todos = new Set<string>();
	for (const s of sistemas) {
		for (const p of paisesOnuDe(s.pais ?? 'Brasil')) todos.add(p);
	}
	return [...todos].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

export function contarPaisesOnu(sistemas: ReadonlyArray<{ pais?: string | null }>): number {
	return paisesOnuUnicos(sistemas).length;
}
