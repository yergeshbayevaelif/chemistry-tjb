export type PageId =
  | 'home'
  | 'topic-rate'
  | 'topic-concentration'
  | 'topic-temperature'
  | 'lab'
  | 'quiz'
  | 'applications';

export const R_GAS_CONSTANT = 8.314; // J / (mol * K)
export const R_KJ = 0.008314; // kJ / (mol * K)

export const GENERATED_IMAGES = {
  rateReaction: '/src/assets/images/topic_rate_reaction_1797877389388.jpg',
  concentration: '/src/assets/images/topic_concentration_1797877390112.jpg',
  temperature: '/src/assets/images/topic_temperature_1797877389463.jpg',
  pressureCooker: '/src/assets/images/app_pressure_cooker_1797877389512.jpg',
  foodSpoilage: '/src/assets/images/app_food_spoilage_1797877389504.jpg',
  refrigeration: '/src/assets/images/app_refrigeration_1797877390624.jpg',
} as const;

export function celsiusToKelvin(tempC: number): number {
  return tempC + 273.15;
}

/**
 * Arrhenius equation: k = A * exp(-Ea / (R * T))
 * eaKj is in kJ/mol, tempC is in °C, preExpA is pre-exponential factor (s^-1 or M^-1 s^-1).
 */
export function arrheniusRateConstant(
  tempC: number,
  eaKj: number,
  preExpA: number = 1e6
): number {
  const T = Math.max(1, celsiusToKelvin(tempC));
  return preExpA * Math.exp(-(eaKj * 1000) / (R_GAS_CONSTANT * T));
}

/**
 * Van't Hoff rule: r(T2) / r(T1) = gamma ^ ((T2 - T1) / 10)
 */
export function vantHoffRatio(t1C: number, t2C: number, gamma: number): number {
  return Math.pow(gamma, (t2C - t1C) / 10);
}

/**
 * Abramowitz & Stegun 7.1.26 approximation for erfc(x), x >= 0.
 */
export function erfc(x: number): number {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const ans =
    t *
    Math.exp(
      -z * z -
        1.26551223 +
        t *
          (1.00002368 +
            t *
              (0.37409196 +
                t *
                  (0.09678418 +
                    t *
                      (-0.18628806 +
                        t *
                          (0.27886807 +
                            t *
                              (-1.13520398 +
                                t *
                                  (1.48851587 +
                                    t * (-0.82215223 + t * 0.17087277))))))))
    );
  return x >= 0 ? ans : 2 - ans;
}

/**
 * Maxwell-Boltzmann kinetic energy probability density f(E) in (kJ/mol)^-1.
 * f(E) = (2 / sqrt(pi)) * (1 / RT)^(3/2) * sqrt(E) * exp(-E / RT)
 */
export function maxwellBoltzmannPdf(energyKj: number, tempC: number): number {
  if (energyKj <= 0) return 0;
  const rt = R_KJ * Math.max(1, celsiusToKelvin(tempC));
  return (2 / Math.sqrt(Math.PI)) * Math.pow(1 / rt, 1.5) * Math.sqrt(energyKj) * Math.exp(-energyKj / rt);
}

/**
 * Exact fraction of molecules with kinetic energy E >= Ea using 3D Maxwell-Boltzmann distribution.
 */
export function fractionAboveEa(eaKj: number, tempC: number): number {
  const rt = R_KJ * Math.max(1, celsiusToKelvin(tempC));
  const x = Math.max(0, eaKj / rt);
  const sx = Math.sqrt(x);
  const frac = erfc(sx) + (2 / Math.sqrt(Math.PI)) * sx * Math.exp(-x);
  return Math.min(1, Math.max(0, frac));
}

/**
 * Combined realistic reaction rate calculator for the Virtual Lab and simulations.
 * Reference conditions: [A] = 1.0 M, [B] = 1.0 M, T = 25°C, Ea = 25 kJ/mol, Pressure = 1.0 atm.
 */
export function computeReactionRate(params: {
  concA: number;
  concB: number;
  orderA?: number;
  orderB?: number;
  tempC: number;
  eaKj: number;
  pressureFactor?: number; // 1 = normal volume, >1 = compressed gas volume
}): {
  rate: number;
  relativeToStandard: number;
  boltzmannFactor: number;
  effectiveConcA: number;
  effectiveConcB: number;
  speedMultiplier: number;
} {
  const {
    concA,
    concB,
    orderA = 1,
    orderB = 1,
    tempC,
    eaKj,
    pressureFactor = 1,
  } = params;

  const effectiveConcA = concA * pressureFactor;
  const effectiveConcB = concB * pressureFactor;
  const T = Math.max(1, celsiusToKelvin(tempC));
  const Tref = celsiusToKelvin(25);

  const kNow = Math.exp(-(eaKj * 1000) / (R_GAS_CONSTANT * T));
  const kRef = Math.exp(-(eaKj * 1000) / (R_GAS_CONSTANT * Tref));

  const concTerm = Math.pow(effectiveConcA, orderA) * Math.pow(effectiveConcB, orderB);
  // Base rate scaled so standard 1M + 1M at 25°C = 1.00 mol/(L·s) relative units
  const relativeRate = (kNow / kRef) * concTerm;
  // Also factor sqrt(T/Tref) slightly as collision frequency term for physical fidelity
  const speedMultiplier = Math.sqrt(T / Tref);
  const boltzmannFactor = Math.exp(-(eaKj * 1000) / (R_GAS_CONSTANT * T));

  return {
    rate: relativeRate,
    relativeToStandard: relativeRate,
    boltzmannFactor,
    effectiveConcA,
    effectiveConcB,
    speedMultiplier,
  };
}

export function formatSci(num: number): string {
  if (!Number.isFinite(num) || num === 0) return '0';
  if (Math.abs(num) >= 0.01 && Math.abs(num) < 1000) {
    return num.toFixed(2);
  }
  const exp = Math.floor(Math.log10(Math.abs(num)));
  const mantissa = num / Math.pow(10, exp);
  return `${mantissa.toFixed(2)} × 10^${exp}`;
}

export interface TopicCardInfo {
  id: 'topic-rate' | 'topic-concentration' | 'topic-temperature';
  number: string;
  title: string;
  shortDesc: string;
  duration: string;
  formulaLabel: string;
  image: string;
  imageAlt: string;
}

export const CORE_TOPICS: TopicCardInfo[] = [
  {
    id: 'topic-rate',
    number: '01',
    title: 'Rate of Reaction',
    shortDesc:
      'Discover how colliding particles form products, what makes a collision successful, and how rate laws describe speed mathematically.',
    duration: '6 min lesson',
    formulaLabel: 'Rate = k[A]ᵃ[B]ᵇ',
    image: GENERATED_IMAGES.rateReaction,
    imageAlt: 'Two molecular spheres colliding inside a glass ring with a warm orange activation spark',
  },
  {
    id: 'topic-concentration',
    number: '02',
    title: 'Effect of Concentration',
    shortDesc:
      'Manipulate particle density and gas pressure to observe why crowded containers accelerate collision frequency and reaction rate.',
    duration: '7 min lesson',
    formulaLabel: 'Higher [A] → More Collisions',
    image: GENERATED_IMAGES.concentration,
    imageAlt: 'Side-by-side glass beakers comparing sparse and densely packed dark gray and orange molecules',
  },
  {
    id: 'topic-temperature',
    number: '03',
    title: 'Effect of Temperature',
    shortDesc:
      'Connect thermal energy to particle speed, activation energy barriers, the Arrhenius equation, and the Van’t Hoff rule.',
    duration: '9 min lesson',
    formulaLabel: 'k = A · e^(−Ea / RT)',
    image: GENERATED_IMAGES.temperature,
    imageAlt: 'Glass cylinder on a softly glowing orange ceramic heating disk with fast-moving molecules',
  },
];

export type QuizCategory =
  | 'All'
  | 'Rate Expressions'
  | 'Concentration'
  | 'Temperature & Ea'
  | 'Calculations'
  | 'Real-Life';

export type QuizQuestionType = 'multiple-choice' | 'true-false' | 'calculation';

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  category: Exclude<QuizCategory, 'All'>;
  prompt: string;
  equation?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    type: 'multiple-choice',
    category: 'Rate Expressions',
    prompt: 'For the elementary reaction below, which rate expression correctly describes how reaction speed depends on reactant concentrations?',
    equation: '2NO(g) + O₂(g) → 2NO₂(g)',
    options: [
      'Rate = k[NO]²[O₂]',
      'Rate = k[NO][O₂]²',
      'Rate = k[NO₂]² / [NO]',
      'Rate = k[2NO][O₂]',
    ],
    correctIndex: 0,
    explanation:
      'For an elementary reaction aA + bB → cC, the reaction orders match the stoichiometric coefficients. NO has coefficient 2 and O₂ has coefficient 1, giving Rate = k[NO]²[O₂].',
  },
  {
    id: 'q2',
    type: 'true-false',
    category: 'Rate Expressions',
    prompt: 'Pure solids and pure liquids are generally excluded from the concentration-based rate expression.',
    equation: 'CaCO₃(s) + 2HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g)',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. The molar concentration of a pure solid or pure liquid remains essentially constant during a reaction, so it is absorbed into the rate constant k rather than written in brackets.',
  },
  {
    id: 'q3',
    type: 'multiple-choice',
    category: 'Concentration',
    prompt: 'According to collision theory, why does doubling the concentration of reactant A typically increase the reaction rate?',
    options: [
      'It increases the number of particles per unit volume, raising collision frequency.',
      'It lowers the activation energy of the reaction.',
      'It increases the average kinetic energy of every individual molecule.',
      'It changes the chemical formula of the products.',
    ],
    correctIndex: 0,
    explanation:
      'Higher concentration packs more reactant particles into the same volume. Particles move at the same average speed, but collide more frequently per second, causing more successful collisions.',
  },
  {
    id: 'q4',
    type: 'calculation',
    category: 'Calculations',
    prompt: 'Given the rate law Rate = k[A][B]², what happens to the reaction rate if you triple [A] while keeping [B] and temperature constant?',
    equation: 'Rate = k[A][B]²',
    options: [
      'It increases by a factor of 3.',
      'It increases by a factor of 6.',
      'It increases by a factor of 9.',
      'It stays the same.',
    ],
    correctIndex: 0,
    explanation:
      'Because the reaction is first order in A (exponent 1), multiplying [A] by 3 multiplies the rate by 3¹ = 3.',
  },
  {
    id: 'q5',
    type: 'calculation',
    category: 'Calculations',
    prompt: 'For the same rate law Rate = k[A][B]², what happens if you double [B] while keeping [A] constant?',
    equation: 'Rate = k[A][B]²',
    options: [
      'It increases by a factor of 2.',
      'It increases by a factor of 4.',
      'It increases by a factor of 8.',
      'It decreases by half.',
    ],
    correctIndex: 1,
    explanation:
      'Because the reaction is second order in B (exponent 2), doubling [B] multiplies the reaction rate by 2² = 4.',
  },
  {
    id: 'q6',
    type: 'multiple-choice',
    category: 'Concentration',
    prompt: 'How does compressing a reacting mixture of gases into a smaller container (increasing pressure) affect the reaction rate?',
    options: [
      'It slows the reaction down because molecules have less room to accelerate.',
      'It speeds up the reaction because gas concentration increases and collisions become more frequent.',
      'It has no effect because pressure never influences gas kinetics.',
      'It permanently raises the activation energy barrier.',
    ],
    correctIndex: 1,
    explanation:
      'Increasing pressure by reducing volume packs the same number of gas molecules into a smaller space. This effectively increases their concentration (mol/L), leading to more frequent collisions.',
  },
  {
    id: 'q7',
    type: 'multiple-choice',
    category: 'Temperature & Ea',
    prompt: 'What is the primary reason that increasing temperature accelerates chemical reactions so dramatically?',
    options: [
      'A much larger fraction of particles have kinetic energy equal to or greater than the activation energy (Ea).',
      'Particles become physically larger and therefore overlap more easily.',
      'The universal gas constant R increases proportionally with temperature.',
      'Product molecules disappear faster to make space.',
    ],
    correctIndex: 0,
    explanation:
      'While higher temperature slightly raises collision frequency, its dominant effect is shifting the kinetic energy distribution upward so exponentially more collisions exceed the activation energy threshold Ea.',
  },
  {
    id: 'q8',
    type: 'true-false',
    category: 'Temperature & Ea',
    prompt: 'Every collision between two reactant particles produces a chemical product.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. A collision is only successful if particles collide with both sufficient kinetic energy (at least Ea) and proper spatial orientation.',
  },
  {
    id: 'q9',
    type: 'multiple-choice',
    category: 'Temperature & Ea',
    prompt: 'In the Arrhenius equation below, what must the unit of temperature T always be?',
    equation: 'k = A · e^(−Ea / RT)',
    options: [
      'Kelvin (K)',
      'Degrees Celsius (°C)',
      'Degrees Fahrenheit (°F)',
      'Any unit works if R is 8.314',
    ],
    correctIndex: 0,
    explanation:
      'The Arrhenius equation requires absolute temperature in Kelvin (T = °C + 273.15) so that thermal energy RT is properly proportional to molecular kinetic energy.',
  },
  {
    id: 'q10',
    type: 'calculation',
    category: 'Calculations',
    prompt: 'Using the Van’t Hoff rule with temperature coefficient γ = 2, how many times faster is a reaction at 50°C compared to 20°C?',
    equation: 'r(T₂) / r(T₁) = γ^((T₂ − T₁) / 10)',
    options: [
      '6 times faster',
      '8 times faster',
      '3 times faster',
      '4 times faster',
    ],
    correctIndex: 1,
    explanation:
      'The temperature difference is T₂ − T₁ = 50 − 20 = 30°C, which is 3 increments of 10°C. Therefore r(T₂)/r(T₁) = 2^(30/10) = 2³ = 8 times faster.',
  },
  {
    id: 'q11',
    type: 'calculation',
    category: 'Calculations',
    prompt: 'A reaction has a Van’t Hoff coefficient γ = 3. If the temperature rises from 15°C to 35°C, by what factor does the rate increase?',
    equation: 'r(35°C) / r(15°C) = 3^((35 − 15) / 10)',
    options: [
      '3 times',
      '6 times',
      '9 times',
      '27 times',
    ],
    correctIndex: 2,
    explanation:
      '35 − 15 = 20°C, giving an exponent of 20 / 10 = 2. Thus the reaction rate increases by 3² = 9 times.',
  },
  {
    id: 'q12',
    type: 'multiple-choice',
    category: 'Real-Life',
    prompt: 'Why does food stay fresh much longer inside a refrigerator (4°C) than on a warm kitchen counter (24°C)?',
    options: [
      'Lower temperature lowers molecular kinetic energy, slowing down spoilage and oxidation reactions.',
      'Cold air removes all oxygen molecules from inside the refrigerator.',
      'Refrigeration increases reactant concentration inside food.',
      'Food cannot react with enzymes below 20°C under any circumstances.',
    ],
    correctIndex: 0,
    explanation:
      'Cooling reduces particle kinetic energy, so far fewer collisions between food molecules, oxygen, and spoilage enzymes surpass the activation energy barrier—slowing degradation by roughly 4 to 16 times across a 20°C drop.',
  },
];

export interface ApplicationExample {
  id: string;
  title: string;
  factorLabel: string;
  summary: string;
  chemistryDetail: string;
  exampleFormula: string;
  metricNote: string;
  image?: string;
  imageAlt?: string;
  labPreset: {
    concA: number;
    concB: number;
    tempC: number;
    eaKj: number;
    pressureFactor: number;
  };
  comparePreset: {
    concA: number;
    concB: number;
    tempC: number;
    eaKj: number;
    pressureFactor: number;
  };
}

export const REAL_LIFE_APPLICATIONS: ApplicationExample[] = [
  {
    id: 'pressure-cooker',
    title: 'Why food cooks faster in a pressure cooker',
    factorLabel: 'Temperature & Pressure',
    summary:
      'Sealing the pot traps steam, raising both internal pressure and the boiling point of water from 100°C to around 120°C.',
    chemistryDetail:
      'At 120°C instead of 100°C, water and food molecules carry much higher kinetic energy. Using the Van’t Hoff rule (γ ≈ 2), a 20°C increase accelerates protein denaturation and starch gelatinization roughly 4 times faster.',
    exampleFormula: 'r(120°C) / r(100°C) ≈ 2² = 4× faster',
    metricNote: 'Boiling point rises from 100°C to ~120°C at 2 atm',
    image: GENERATED_IMAGES.pressureCooker,
    imageAlt: 'Cutaway illustration of a stainless steel pressure cooker containing dense heated steam particles',
    labPreset: { concA: 1.0, concB: 1.0, tempC: 100, eaKj: 28, pressureFactor: 1.0 },
    comparePreset: { concA: 1.0, concB: 1.0, tempC: 120, eaKj: 28, pressureFactor: 1.8 },
  },
  {
    id: 'food-spoilage',
    title: 'Why food spoils faster at higher temperatures',
    factorLabel: 'Temperature & Activation Energy',
    summary:
      'Warm kitchens give oxygen and spoilage enzymes enough thermal energy to rapidly break down carbohydrates, fats, and proteins.',
    chemistryDetail:
      'Oxidation and enzymatic browning require crossing an activation energy barrier. At 30°C compared to 10°C, exponentially more molecules possess energy E ≥ Ea, turning crisp fruit brown and souring milk much sooner.',
    exampleFormula: 'Higher T → Greater fraction with E ≥ Ea',
    metricNote: 'Warm room (30°C) spoils food 4–8× faster than cool pantry (10°C)',
    image: GENERATED_IMAGES.foodSpoilage,
    imageAlt: 'Halved apples on a white ceramic plate under warm amber sunlight with molecular oxygen rings',
    labPreset: { concA: 1.0, concB: 1.0, tempC: 10, eaKj: 30, pressureFactor: 1.0 },
    comparePreset: { concA: 1.0, concB: 1.0, tempC: 30, eaKj: 30, pressureFactor: 1.0 },
  },
  {
    id: 'concentration-everyday',
    title: 'Why higher concentration speeds everyday reactions',
    factorLabel: 'Concentration & Collision Frequency',
    summary:
      'Stronger cleaning solutions (like 6% vs. 2% vinegar) dissolve limescale faster because more acid ions strike the mineral surface every second.',
    chemistryDetail:
      'In CaCO₃(s) + 2CH₃COOH(aq), tripling the concentration of dissolved acetic acid triples the collision frequency against the solid scale. Because CaCO₃ is a pure solid, only the aqueous acid concentration enters the rate law.',
    exampleFormula: 'Rate = k[CH₃COOH]ⁿ (pure solid omitted)',
    metricNote: '3× acid concentration → 3× more collisions per second',
    labPreset: { concA: 0.6, concB: 1.0, tempC: 25, eaKj: 25, pressureFactor: 1.0 },
    comparePreset: { concA: 1.8, concB: 1.0, tempC: 25, eaKj: 25, pressureFactor: 1.0 },
  },
  {
    id: 'refrigeration',
    title: 'Why refrigeration slows chemical processes',
    factorLabel: 'Low Temperature Kinetics',
    summary:
      'Chilling food to 4°C removes kinetic energy from molecules, sharply reducing both collision speed and successful reaction frequency.',
    chemistryDetail:
      'Even though oxygen and food molecules remain inside the jar, far fewer collisions cross Ea. Moving from a 24°C counter down to a 4°C fridge drops the rate of typical spoilage reactions by roughly 4 to 9 times.',
    exampleFormula: 'r(4°C) / r(24°C) ≈ 2⁻² = 0.25× (4× slower)',
    metricNote: 'Fridge shelf life extends ~4× versus room temperature',
    image: GENERATED_IMAGES.refrigeration,
    imageAlt: 'Clear glass jar of fresh berries and greens on a cool frosted shelf surrounded by slow calm molecules',
    labPreset: { concA: 1.0, concB: 1.0, tempC: 24, eaKj: 30, pressureFactor: 1.0 },
    comparePreset: { concA: 1.0, concB: 1.0, tempC: 4, eaKj: 30, pressureFactor: 1.0 },
  },
];
