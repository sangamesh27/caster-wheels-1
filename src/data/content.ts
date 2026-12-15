/** Editorial content shared by the home page, /industries and /technical-guide. */
import type { MaterialKey } from '@/types/catalog';

export interface Industry {
  slug: string;
  name: string;
  short: string;
  conditions: string;
  recommend: string;
  materials: MaterialKey[];
  seriesKeys: string[];
  notes: string[];
}

export const industries: Industry[] = [
  {
    slug: 'pharma-cleanroom',
    name: 'Pharmaceutical & Cleanrooms',
    short: 'GMP trolleys, IPC bins, tray dryer and FBD trolleys on epoxy floors.',
    conditions: 'Epoxy / PU-coated floors, daily IPA and detergent wipe-down, particle-sensitive zones',
    recommend: 'SS304 fabricated brackets with PU or antistatic PU wheels; solid SS304 wheels for tray dryers',
    materials: ['pu', 'apu'],
    seriesKeys: ['ss304-fab-pu-plate', 'ss304-fab-pu-stud', 'ss304-apu', 'ss304-die-pressed-pu'],
    notes: [
      'AISI 304 brackets do not rust or shed coating flakes into product zones.',
      'Stud and pin mounts suit tubular SS trolley frames without welding a top plate.',
      'Specify antistatic PU where solvents are handled or ESD flooring is installed.',
    ],
  },
  {
    slug: 'food-dairy',
    name: 'Dairy & Food Processing',
    short: 'Crate dollies, cheese racks and processing trolleys in wet wash-down areas.',
    conditions: 'Wet floors, hot water and caustic CIP wash-down, kota stone and rough concrete',
    recommend: 'SS304 brackets with UHMW-PE wheels for wet and rough floors; PU on smooth epoxy',
    materials: ['uhmw', 'pu', 'nylon'],
    seriesKeys: ['ss304-uhmw', 'ss304-twin-uhmw', 'ss304-die-pressed-uhmw', 'ss304-die-pressed-nylon'],
    notes: [
      'UHMW-PE absorbs almost no moisture and rolls easily on uneven kota stone.',
      'Sealed 2RS bearings keep wash-down water out of the wheel bore.',
      'Total-lock swivel casters hold racks still during loading.',
    ],
  },
  {
    slug: 'automobile-aerospace',
    name: 'Automobile & Aerospace',
    short: 'Engine, gearbox and sub-assembly trolleys; AGV and line-side kitting carts.',
    conditions: 'Smooth epoxy or concrete shop floors, oil and coolant exposure, high cycle counts',
    recommend: 'Heavy duty and twin wheel PU casters; nylon where oil contact is constant',
    materials: ['pu', 'nylon'],
    seriesKeys: ['ss304-hd-pu', 'ss304-twin-pu', 'zinc-die-pressed-pu', 'powder-coated-pu'],
    notes: [
      'Twin wheel forks halve the floor contact pressure under heavy fixtures.',
      'Taper roller bearings carry the side loads from tight turning on assembly lines.',
    ],
  },
  {
    slug: 'textile',
    name: 'Textile Machinery',
    short: 'Doffing trolleys, beam carriers and creel carts in spinning and weaving mills.',
    conditions: 'Lint and fibre build-up, humid sheds, long push distances',
    recommend: 'PU or UHMW wheels with thread guards; zinc plated die-pressed brackets for dry sheds',
    materials: ['pu', 'uhmw', 'pp'],
    seriesKeys: ['zinc-die-pressed-pu', 'zinc-die-pressed-pp', 'ss304-uhmw'],
    notes: [
      'Low rolling resistance treads reduce operator fatigue over long mill aisles.',
      'Clean-rolling wheels avoid winding yarn and lint into the axle.',
    ],
  },
  {
    slug: 'chemical-oil-gas',
    name: 'Chemical & Oil/Gas',
    short: 'Drum trolleys, solvent carts and portable skids in hazardous and corrosive areas.',
    conditions: 'Acids, alkalis and solvents; static risk near flammable vapours',
    recommend: 'SS304 brackets with antistatic PU or nylon wheels',
    materials: ['apu', 'nylon', 'uhmw'],
    seriesKeys: ['ss304-apu', 'ss304-twin-apu', 'ss304-die-pressed-apu', 'ss304-die-pressed-nylon'],
    notes: [
      'Antistatic wheels bleed charge to the floor and reduce spark risk near solvents.',
      'Stainless brackets resist chemical splash that strips paint and zinc plating.',
    ],
  },
  {
    slug: 'hospital',
    name: 'Hospital Equipment',
    short: 'Beds, stretchers, medicine carts and diagnostic equipment.',
    conditions: 'Vinyl and tiled floors, quiet operation required, frequent disinfection',
    recommend: 'Blue rubber or PU wheels, total-lock swivel casters, stud mounts',
    materials: ['br', 'pu', 'pvc'],
    seriesKeys: ['zinc-die-pressed-br', 'ss304-fab-pu-stud', 'powder-coated-pvc'],
    notes: [
      'Soft blue rubber treads are quiet and do not mark vinyl floors.',
      'Total lock stops both wheel rotation and swivel for patient transfers.',
    ],
  },
  {
    slug: 'warehousing',
    name: 'Warehousing & Logistics',
    short: 'Platform trolleys, roll cages, picking carts and mobile racking.',
    conditions: 'Concrete and VDF floors, dock plates, high daily push distances',
    recommend: 'Zinc plated die-pressed PU or PP casters; heavy duty PU for platform trucks',
    materials: ['pu', 'pp'],
    seriesKeys: ['zinc-die-pressed-pu', 'zinc-die-pressed-pp', 'ss304-hd-pu'],
    notes: [
      'PU treads run over dock-plate joints with less shock than hard PP.',
      'A mix of two swivel and two fixed casters tracks straight on long aisles.',
    ],
  },
  {
    slug: 'transformers-solar',
    name: 'Transformers & Solar',
    short: 'Transformer bases, panel-handling trolleys and heavy equipment skids.',
    conditions: 'Very high point loads, outdoor yards and rough concrete',
    recommend: 'SS304 twin wheel PU or UHMW casters at the top of the load range',
    materials: ['pu', 'uhmw'],
    seriesKeys: ['ss304-twin-pu', 'ss304-twin-uhmw', 'ss304-hd-pu', 'phenolic'],
    notes: [
      'Twin wheel geometry spreads high static loads during storage.',
      'Specify static load capacity for equipment that is moved rarely and parked long.',
    ],
  },
];

/** Bracket construction callouts used on the home page and /about. */
export const construction = [
  {
    title: 'Fabricated (welded) brackets',
    body: 'Thick AISI 304 plate, cut, formed and TIG welded. Twin ball raceways with a central kingpin, and a thrust bearing on heavy and twin series to carry axial load.',
    specs: ['AISI 304 plate', 'Thrust bearing (HD / twin)', 'TIG welded fork'],
  },
  {
    title: 'Die-pressed brackets',
    body: 'Press-formed in one stroke from SS304 or zinc-passivated mild steel. Hardened raceways and a riveted kingpin give consistent swivel action at lower cost.',
    specs: ['SS304 or zinc plated', 'Hardened raceways', 'Riveted kingpin'],
  },
  {
    title: 'Axle & wheel retention',
    body: 'Self-locking nylon-insert axle nuts on standard series. Heavy series use a castle nut with cotter pin, so swivel play can be re-adjusted in service rather than replaced.',
    specs: ['Nyloc axle nuts', 'Castle nut + cotter pin', 'Adjustable play'],
  },
  {
    title: 'Bearings',
    body: 'Sealed 2RS precision ball bearings for quiet rolling and wash-down resistance; taper roller bearings on heavy and twin wheels for combined radial and side loads.',
    specs: ['2RS sealed ball', 'Taper roller', 'Delrin bush (light duty)'],
  },
];
