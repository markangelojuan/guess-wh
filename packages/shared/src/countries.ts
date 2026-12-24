type Row = [code: string, name: string, ...aliases: string[]]

export interface Country {
  code: string // ISO 3166-1 alpha-2 (lowercase), matches the flag-icons file names
  name: string // shown to the setter and at reveal: letters and spaces only
  aliases: string[] // other accepted answers (only compared after normalizing)
}

const ROWS: Row[] = [
  ['af', 'Afghanistan'], ['al', 'Albania'], ['dz', 'Algeria'], ['ad', 'Andorra'],
  ['ao', 'Angola'], ['ag', 'Antigua and Barbuda'], ['ar', 'Argentina'],
  ['am', 'Armenia'], ['au', 'Australia'], ['at', 'Austria'], ['az', 'Azerbaijan'],
  ['bs', 'Bahamas', 'The Bahamas'], ['bh', 'Bahrain'], ['bd', 'Bangladesh'],
  ['bb', 'Barbados'], ['by', 'Belarus'], ['be', 'Belgium'], ['bz', 'Belize'],
  ['bj', 'Benin'], ['bt', 'Bhutan'], ['bo', 'Bolivia'],
  ['ba', 'Bosnia and Herzegovina', 'Bosnia'], ['bw', 'Botswana'], ['br', 'Brazil'],
  ['bn', 'Brunei'], ['bg', 'Bulgaria'], ['bf', 'Burkina Faso'], ['bi', 'Burundi'],
  ['cv', 'Cape Verde', 'Cabo Verde'], ['kh', 'Cambodia'], ['cm', 'Cameroon'],
  ['ca', 'Canada'], ['cf', 'Central African Republic'], ['td', 'Chad'],
  ['cl', 'Chile'], ['cn', 'China'], ['co', 'Colombia'], ['km', 'Comoros'],
  ['cg', 'Republic of the Congo', 'Congo', 'Congo Brazzaville'],
  ['cd', 'Democratic Republic of the Congo', 'DR Congo', 'DRC', 'Congo', 'Congo Kinshasa'],
  ['cr', 'Costa Rica'], ['ci', 'Ivory Coast', "Côte d'Ivoire", 'Cote dIvoire'],
  ['hr', 'Croatia'], ['cu', 'Cuba'], ['cy', 'Cyprus'],
  ['cz', 'Czechia', 'Czech Republic'], ['dk', 'Denmark'], ['dj', 'Djibouti'],
  ['dm', 'Dominica'], ['do', 'Dominican Republic'], ['ec', 'Ecuador'],
  ['eg', 'Egypt'], ['sv', 'El Salvador'], ['gq', 'Equatorial Guinea'],
  ['er', 'Eritrea'], ['ee', 'Estonia'], ['sz', 'Eswatini', 'Swaziland'],
  ['et', 'Ethiopia'], ['fj', 'Fiji'], ['fi', 'Finland'], ['fr', 'France'],
  ['ga', 'Gabon'], ['gm', 'Gambia', 'The Gambia'], ['ge', 'Georgia'],
  ['de', 'Germany'], ['gh', 'Ghana'], ['gr', 'Greece'], ['gd', 'Grenada'],
  ['gt', 'Guatemala'], ['gn', 'Guinea'], ['gw', 'Guinea Bissau', 'Guinea-Bissau'],
  ['gy', 'Guyana'], ['ht', 'Haiti'], ['hn', 'Honduras'], ['hu', 'Hungary'],
  ['is', 'Iceland'], ['in', 'India'], ['id', 'Indonesia'], ['ir', 'Iran'],
  ['iq', 'Iraq'], ['ie', 'Ireland'], ['il', 'Israel'], ['it', 'Italy'],
  ['jm', 'Jamaica'], ['jp', 'Japan'], ['jo', 'Jordan'], ['kz', 'Kazakhstan'],
  ['ke', 'Kenya'], ['ki', 'Kiribati'], ['xk', 'Kosovo'], ['kw', 'Kuwait'],
  ['kg', 'Kyrgyzstan'], ['la', 'Laos'], ['lv', 'Latvia'], ['lb', 'Lebanon'],
  ['ls', 'Lesotho'], ['lr', 'Liberia'], ['ly', 'Libya'], ['li', 'Liechtenstein'],
  ['lt', 'Lithuania'], ['lu', 'Luxembourg'], ['mg', 'Madagascar'],
  ['mw', 'Malawi'], ['my', 'Malaysia'], ['mv', 'Maldives'], ['ml', 'Mali'],
  ['mt', 'Malta'], ['mh', 'Marshall Islands'], ['mr', 'Mauritania'],
  ['mu', 'Mauritius'], ['mx', 'Mexico'], ['fm', 'Micronesia'], ['md', 'Moldova'],
  ['mc', 'Monaco'], ['mn', 'Mongolia'], ['me', 'Montenegro'], ['ma', 'Morocco'],
  ['mz', 'Mozambique'], ['mm', 'Myanmar', 'Burma'], ['na', 'Namibia'],
  ['nr', 'Nauru'], ['np', 'Nepal'], ['nl', 'Netherlands', 'The Netherlands', 'Holland'],
  ['nz', 'New Zealand'], ['ni', 'Nicaragua'], ['ne', 'Niger'], ['ng', 'Nigeria'],
  ['kp', 'North Korea'], ['mk', 'North Macedonia', 'Macedonia'], ['no', 'Norway'],
  ['om', 'Oman'], ['pk', 'Pakistan'], ['pw', 'Palau'], ['ps', 'Palestine'],
  ['pa', 'Panama'], ['pg', 'Papua New Guinea'], ['py', 'Paraguay'], ['pe', 'Peru'],
  ['ph', 'Philippines'], ['pl', 'Poland'], ['pt', 'Portugal'], ['qa', 'Qatar'],
  ['ro', 'Romania'], ['ru', 'Russia', 'Russian Federation'], ['rw', 'Rwanda'],
  ['kn', 'Saint Kitts and Nevis', 'St Kitts and Nevis'],
  ['lc', 'Saint Lucia', 'St Lucia'],
  ['vc', 'Saint Vincent and the Grenadines', 'St Vincent and the Grenadines', 'St Vincent'],
  ['ws', 'Samoa'], ['sm', 'San Marino'],
  ['st', 'São Tomé and Príncipe', 'Sao Tome and Principe', 'Sao Tome'],
  ['sa', 'Saudi Arabia'], ['sn', 'Senegal'], ['rs', 'Serbia'], ['sc', 'Seychelles'],
  ['sl', 'Sierra Leone'], ['sg', 'Singapore'], ['sk', 'Slovakia'],
  ['si', 'Slovenia'], ['sb', 'Solomon Islands'], ['so', 'Somalia'],
  ['za', 'South Africa'], ['kr', 'South Korea'], ['ss', 'South Sudan'],
  ['es', 'Spain'], ['lk', 'Sri Lanka'], ['sd', 'Sudan'], ['sr', 'Suriname'],
  ['se', 'Sweden'], ['ch', 'Switzerland'], ['sy', 'Syria'], ['tw', 'Taiwan'],
  ['tj', 'Tajikistan'], ['tz', 'Tanzania'], ['th', 'Thailand'],
  ['tl', 'Timor Leste', 'East Timor', 'Timor-Leste'], ['tg', 'Togo'],
  ['to', 'Tonga'], ['tt', 'Trinidad and Tobago'], ['tn', 'Tunisia'],
  ['tr', 'Türkiye', 'Turkey'], ['tm', 'Turkmenistan'], ['tv', 'Tuvalu'],
  ['ug', 'Uganda'], ['ua', 'Ukraine'], ['ae', 'United Arab Emirates', 'UAE'],
  ['gb', 'United Kingdom', 'UK', 'Great Britain', 'Britain'],
  ['us', 'United States', 'USA', 'US', 'America', 'United States of America'],
  ['uy', 'Uruguay'], ['uz', 'Uzbekistan'], ['vu', 'Vanuatu'],
  ['va', 'Vatican City', 'Vatican', 'Holy See'], ['ve', 'Venezuela'],
  ['vn', 'Vietnam', 'Viet Nam'], ['ye', 'Yemen'], ['zm', 'Zambia'], ['zw', 'Zimbabwe'],
]

export const COUNTRIES: readonly Country[] = ROWS.map(([code, name, ...aliases]) => ({
  code,
  name,
  aliases,
}))

export const COUNTRY_BY_CODE: ReadonlyMap<string, Country> = new Map(
  COUNTRIES.map((c) => [c.code, c]),
)