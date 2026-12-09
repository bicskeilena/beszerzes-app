// Minta beszerzési lista egy gyártó cég számára: [megnevezés, mennyiség, állapot, felelős]
const R = 'rendelni kell'
const M = 'megrendelve'
const E = 'megérkezett'

export const SAMPLE_ITEMS = [
  // Nyersanyagok
  ['S235 acéllemez 2 mm (1250×2500)', 40, R, 'Kovács Péter'],
  ['Alumínium profil 40×40 (6 m)', 120, M, 'Kovács Péter'],
  ['Rozsdamentes cső Ø32 (6 m)', 60, E, 'Kovács Péter'],
  ['ABS granulátum (25 kg zsák)', 80, M, 'Nagy Anna'],
  ['Polipropilén granulátum (25 kg zsák)', 100, R, 'Nagy Anna'],
  ['Rézhuzal 1,5 mm² (100 m tekercs)', 35, E, 'Szabó Gábor'],
  // Alkatrészek
  ['Csapágy 6204-2RS', 500, M, 'Szabó Gábor'],
  ['Szervomotor 750 W', 12, R, 'Szabó Gábor'],
  ['Pneumatikus henger Ø40×100', 24, E, 'Tóth Zoltán'],
  ['Induktív szenzor M12 PNP', 60, M, 'Tóth Zoltán'],
  ['PLC modul (digitális I/O, 16 csatorna)', 8, R, 'Tóth Zoltán'],
  ['Frekvenciaváltó 2,2 kW', 6, M, 'Szabó Gábor'],
  // Kötőelemek
  ['Imbuszcsavar M8×30 (A2)', 5000, E, 'Horváth Kata'],
  ['Hatlapfejű csavar M10×40 (8.8)', 3000, M, 'Horváth Kata'],
  ['Anyák M8 (doboz, 1000 db)', 10, R, 'Horváth Kata'],
  ['Alátét M10 (doboz, 2000 db)', 6, E, 'Horváth Kata'],
  ['Popszegecs Ø4,8×12', 8000, R, 'Horváth Kata'],
  // Szerszámok
  ['Keményfém ujjmaró Ø12 Z4', 30, M, 'Tóth Zoltán'],
  ['Fúrószár készlet HSS (1–13 mm)', 10, R, 'Tóth Zoltán'],
  ['Menetfúró M8', 20, E, 'Tóth Zoltán'],
  ['Vágólapka CNMG 120408', 200, M, 'Kovács Péter'],
  ['Tolómérce digitális 150 mm', 6, R, 'Nagy Anna'],
  // Fogyóanyagok
  ['Hűtő-kenő emulzió (200 l hordó)', 4, M, 'Kovács Péter'],
  ['Hegesztőhuzal 1,0 mm (15 kg)', 25, E, 'Szabó Gábor'],
  ['Védőgáz Ar/CO₂ palack (50 l)', 6, R, 'Szabó Gábor'],
  ['Csiszolókorong Ø125 P80', 400, E, 'Horváth Kata'],
  ['Ipari tisztítókendő (doboz)', 20, R, 'Horváth Kata'],
  // Védőfelszerelés
  ['Védőkesztyű vágásálló (L)', 120, M, 'Nagy Anna'],
  ['Védőszemüveg', 60, E, 'Nagy Anna'],
  ['Füldugó (doboz, 200 pár)', 8, R, 'Nagy Anna'],
  ['Hegesztőpajzs automata', 5, R, 'Nagy Anna'],
  // Csomagolás
  ['Hullámkarton doboz 400×300×200', 1500, M, 'Horváth Kata'],
  ['Fóliatekercs sztreccs (6 db/karton)', 30, E, 'Horváth Kata'],
  ['EUR raklap', 80, R, 'Tóth Zoltán'],
  ['Buborékfólia (100 m)', 15, M, 'Horváth Kata'],
]
