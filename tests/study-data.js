import { Q_L0 } from '../src/routes/com/data-l0.js';
import { Q_L1 } from '../src/routes/com/data-l1.js';
import { Q0 } from '../src/routes/cpmfinal/data0.js';
import { Q1 } from '../src/lib/study/cpm/data1.js';
import { Q2 } from '../src/lib/study/cpm/data2.js';

export const com = [...Q_L0, ...Q_L1];
export const cpm2 = [...Q1, ...Q2];
export const cpmfinal = [...Q0, ...Q1, ...Q2];
