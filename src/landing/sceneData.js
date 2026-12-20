// Boxes are in the 2576 x 1438 space of the source render. `lift` is how far a piece drifts (px) as the hero scrolls away;
// (dx, dy) is where it flies in from.
const box = (x0, y0, x1, y1) => ({ left: (x0 / 2576) * 100, top: (y0 / 1438) * 100, width: ((x1 - x0) / 2576) * 100 });

export const pieces = [
  { id: 'servers-tl', ...box(690, 190, 1175, 710), lift: 70, dx: -160, dy: -60, d: 0.15 },
  { id: 'equip-tr', ...box(1405, 300, 2010, 710), lift: 90, dx: 180, dy: -80, d: 0.25 },
  { id: 'device-tl', ...box(525, 420, 730, 610), lift: 40, dx: -200, dy: 0, d: 0.3 },
  { id: 'cube-top', ...box(1140, 100, 1450, 420), lift: 150, dx: 0, dy: -220, d: 0.45, bob: true },
  { id: 'cube-left', ...box(375, 575, 690, 900), lift: 110, dx: -260, dy: 40, d: 0.55, bob: true },
  { id: 'cube-right', ...box(1895, 575, 2205, 900), lift: 110, dx: 260, dy: 40, d: 0.6, bob: true },
  { id: 'servers-bl', ...box(665, 730, 1155, 1170), lift: 30, dx: -160, dy: 140, d: 0.35 },
  { id: 'servers-br', ...box(1445, 690, 1915, 1170), lift: 30, dx: 160, dy: 140, d: 0.4 },
  { id: 'chip', ...box(1055, 475, 1525, 930), lift: 60, dx: 0, dy: -120, d: 0.0 },
  { id: 'chip-sm-a', ...box(1580, 680, 1710, 790), lift: 130, dx: 80, dy: -140, d: 0.7 },
  { id: 'chip-sm-b', ...box(1295, 915, 1435, 1030), lift: 130, dx: -80, dy: 140, d: 0.75 },
  { id: 'cube-bottom', ...box(1135, 1005, 1445, 1315), lift: 10, dx: 0, dy: 220, d: 0.65, bob: true },
  { id: 'device-br', ...box(1605, 990, 2105, 1245), lift: 0, dx: 220, dy: 120, d: 0.5 },
];
export const cables = ['M1290 700 L1290 400', 'M1290 760 L1290 1040', 'M1190 700 L560 740', 'M1390 760 L2040 760'];
