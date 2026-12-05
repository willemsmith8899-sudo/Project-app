import { ProjectRecord } from '../types/project';

export const STARTER_PROJECTS: ProjectRecord[] = [
  {
    id: 'proj-solar-thermal-collector',
    title: 'Closed-Loop Solar Thermal Water Pre-Heater',
    category: 'Thermal Engineering',
    summary:
      'A flat-plate copper-manifold solar collector that pre-heats domestic water using closed-loop propylene glycol circulation and a plate heat exchanger.',
    updatedAt: '2026-12-03',
    sourceLabel: 'Starter Example',
    execution: {
      overview:
        'Build an insulated glazed collector box with a serpentine copper absorber plate, mount it at latitude-matched tilt, and couple it to a differential pump controller.',
      materials: [
        '15 mm Type-L copper manifold tubing & 10 mm riser pipes',
        '0.5 mm blackened aluminum absorber sheet with selective matte coating',
        '4 mm low-iron tempered glass glazing & EPDM perimeter gasket',
        '50 mm foil-faced polyisocyanurate (PIR) foam insulation board',
        'Food-grade propylene glycol / distilled water 40:60 heat transfer fluid',
        '12 V brushless DC solar circulation pump & differential thermostat (2× PT1000 sensors)',
      ],
      steps: [
        {
          id: 'st-1',
          phase: 'Fabrication',
          title: 'Braze the copper header-riser harp',
          duration: '3 hours',
          details:
            'Space 8 parallel 10 mm copper risers at 100 mm centers between two 15 mm headers. Braze joints with silver-phosphorus alloy rather than soft lead-tin solder so joints survive stagnation temperatures above 160 °C.',
          completed: true,
        },
        {
          id: 'st-2',
          phase: 'Fabrication',
          title: 'Bond absorber fins and insulate enclosure',
          duration: '2.5 hours',
          details:
            'Mechanically clamp and apply high-temperature thermally conductive paste between the copper risers and blackened absorber plate. Line the aluminum frame with 50 mm PIR insulation and a radiant foil barrier.',
          completed: true,
        },
        {
          id: 'st-3',
          phase: 'Glazing & Sealing',
          title: 'Seal low-iron glass with weep vents',
          duration: '1.5 hours',
          details:
            'Seat the tempered glass onto UV-stable EPDM rubber gaskets. Drill two 4 mm downward-facing condensation weep holes at the bottom corners filled with breathable hydrophobic mesh.',
          completed: false,
        },
        {
          id: 'st-4',
          phase: 'Plumbing & Controls',
          title: 'Install expansion vessel, check valve, and PT1000 sensors',
          duration: '3 hours',
          details:
            'Mount an 8 L diaphragm expansion tank on the cold return leg, add a spring check valve to block nighttime thermosiphon reverse flow, and set the differential controller to start at ΔT ≥ 8 °C and stop at ΔT ≤ 2 °C.',
          completed: false,
        },
        {
          id: 'st-5',
          phase: 'Commissioning',
          title: 'Pressure-test and purge air pockets',
          duration: '1 hour',
          details:
            'Hydrostatically pressure-test the loop at 4 bar for 30 minutes before filling with glycol mix. Flush through an automatic micro-bubble air separator until pump cavitation noise disappears.',
          completed: false,
        },
      ],
    },
    risks: {
      overview:
        'Solar thermal loops experience extreme temperature swings—from sub-zero winter nights to 175 °C dry stagnation if power fails at solar noon.',
      items: [
        {
          id: 'rk-1',
          title: 'Stagnation Boiling & Soft-Solder Joint Failure',
          severity: 'High',
          whatGoesWrong:
            'If the circulation pump loses power or the storage tank reaches full temperature on a bright summer noon, stagnant fluid flashes to steam above 130 °C, driving pressure past relief limits and melting standard 60/40 or 95/5 soft solder.',
          earlyWarningSigns:
            'Pressure gauge climbing rapidly above 3.0 bar, rhythmic knocking in the upper header, or glycol smell near the pressure relief valve.',
          preventionAndFix:
            'Use high-temperature silver brazing on all collector internals, size the expansion vessel to absorb 100% of collector vapor volume, and configure controller "vacation cooling" to dump heat at night.',
        },
        {
          id: 'rk-2',
          title: 'Glycol Thermal Acidification',
          severity: 'Moderate',
          whatGoesWrong:
            'Repeated exposure above 150 °C oxidizes propylene glycol into organic acids that corrode copper walls and turn the fluid dark brown and sludgy.',
          earlyWarningSigns:
            'Fluid pH dropping below 7.0 on test strips, amber-to-black discoloration, or reduced heat transfer across the plate exchanger.',
          preventionAndFix:
            'Check fluid pH and freeze-point refractometer readings every 12 months; flush and replace glycol if pH falls under 7.2.',
        },
        {
          id: 'rk-3',
          title: 'Nocturnal Reverse Thermosiphoning',
          severity: 'Watch Out',
          whatGoesWrong:
            'At night, warm tank water rises naturally into the cold roof collector and radiates stored heat into the night sky.',
          earlyWarningSigns:
            'Collector outlet temperature reading higher than ambient air after midnight and tank losing >4 °C overnight without draw.',
          preventionAndFix:
            'Install a spring-loaded non-return check valve (not a gravity flapper alone) and include a 30 cm downward thermal trap loop leaving the tank.',
        },
      ],
    },
    science: {
      overview:
        'A flat-plate collector maximizes short-wave solar photon absorption while trapping long-wave infrared radiation via the greenhouse effect of low-iron glass.',
      principles: [
        {
          id: 'sp-1',
          title: 'Selective Surface Absorption & Spectral Trapping',
          explanation:
            'Sunlight arrives mostly in the 0.3–2.5 µm spectrum, which low-iron tempered glass transmits at >91%. The heated absorber emits thermal infrared around 8–12 µm; ordinary glass is opaque to these long wavelengths, trapping heat inside while PIR backing minimizes conductive loss.',
        },
        {
          id: 'sp-2',
          title: 'Forced Convection & Boundary Layer Scrubbing',
          explanation:
            'Maintaining turbulent-transition flow velocity in the risers thins the laminar thermal boundary layer against the copper wall, raising the convective heat transfer coefficient h and keeping the absorber plate cooler—which lowers radiative losses back through the glass.',
        },
      ],
      mechanismChain: [
        {
          id: 'mc-1',
          stage: 'Photon Capture',
          mechanism: 'Short-wave solar irradiance strikes matte selective absorber (α ≈ 0.95).',
          effect: 'Photon energy converts directly to lattice vibrational heat in the metal sheet.',
        },
        {
          id: 'mc-2',
          stage: 'Conduction & Convection',
          mechanism: 'Heat conducts laterally across the fin into copper risers and glycol fluid.',
          effect: 'Fluid enthalpy rises by ΔT = Q / (ṁ · c_p) along the collector length.',
        },
        {
          id: 'mc-3',
          stage: 'Counter-Flow Exchange',
          mechanism: 'Hot glycol passes opposite cold potable water across thin stainless plates.',
          effect: 'Maintains a steady temperature gradient across the entire plate length for >85% effectiveness.',
        },
      ],
      keyVariables: [
        {
          id: 'kv-1',
          symbol: 'η_c',
          name: 'Collector Thermal Efficiency',
          unit: '%',
          role: 'Ratio of useful heat delivered to the fluid versus total solar irradiance hitting the aperture area.',
        },
        {
          id: 'kv-2',
          symbol: 'ṁ · c_p',
          name: 'Thermal Capacitance Flow Rate',
          unit: 'W / K',
          role: 'Mass flow times specific heat (~3.7 kJ/kg·K for 40% glycol); sets how much ΔT develops per kilowatt absorbed.',
        },
        {
          id: 'kv-3',
          symbol: 'ΔT_on',
          name: 'Differential Activation Threshold',
          unit: '°C',
          role: 'Minimum sensor difference (8 °C) ensuring pump energy gain far exceeds electrical pumping power.',
        },
      ],
    },
  },
  {
    id: 'proj-esp32-hydroponics',
    title: 'Automated NFT Hydroponic Nutrient & pH Controller',
    category: 'Mechatronics & Biology',
    summary:
      'An ESP32-controlled Nutrient Film Technique (NFT) channel array that doses A/B mineral concentrates and pH-down acid using peristaltic pumps and closed-loop sensor polling.',
    updatedAt: '2026-12-01',
    sourceLabel: 'Starter Example',
    execution: {
      overview:
        'Assemble a 4-channel food-safe PVC gully rack, isolate EC and pH analog probes electrically, and run a time-windowed dosing state machine with hardware overflow cutoffs.',
      materials: [
        '4× 3 m food-grade uPVC rectangular NFT gullies (1:40 slope)',
        'ESP32-S3 microcontroller & galvanic isolation carrier boards for pH/EC probes',
        '3× 12 V stepper peristaltic dosing pumps (Nutrient A, Nutrient B, pH Down)',
        'Submersible 1200 L/h reservoir pump + dual air stones (4 L/min)',
        'DS18B20 waterproof temperature probe & optical float level switch',
      ],
      steps: [
        {
          id: 'hy-1',
          phase: 'Mechanical Rigging',
          title: 'Level rack with exact 2.5% gully slope',
          duration: '2 hours',
          details:
            'Shim frame feet so channels drop 2.5 cm per meter. Too flat causes root hypoxia pooling; too steep accelerates runoff past young root mats.',
          completed: true,
        },
        {
          id: 'hy-2',
          phase: 'Sensor Conditioning',
          title: 'Isolate EC and pH probes from ground loops',
          duration: '2 hours',
          details:
            'Power pH and EC amplifier boards through isolated DC-DC converters and I2C isolators. Unisolated submerged probes distort readings by 0.4–1.2 pH units whenever a pump switches on.',
          completed: true,
        },
        {
          id: 'hy-3',
          phase: 'Firmware Logic',
          title: 'Implement pulse-wait-mix dosing intervals',
          duration: '3 hours',
          details:
            'Dose at most 2 mL per pulse, wait 180 seconds for full reservoir mixing before re-sampling, and enforce a daily maximum chemical dose cap in firmware.',
          completed: false,
        },
      ],
    },
    risks: {
      overview:
        'Chemical dosing loops can ruin an entire crop in minutes if a sensor drifts or a relay latches closed; biological root diseases accelerate rapidly above 24 °C.',
      items: [
        {
          id: 'hr-1',
          title: 'Calcium-Sulfate Precipitation During Simultaneous A/B Dosing',
          severity: 'High',
          whatGoesWrong:
            'If concentrated Calcium Nitrate (Part A) and Magnesium Sulfate / Potassium Phosphate (Part B) mix at full strength inside a manifold or still corner, they instantly precipitate insoluble gypsum (CaSO₄), locking nutrients away from plants and clogging emitters.',
          earlyWarningSigns:
            'Milky white cloudiness around dosing tubes, gritty white crust on reservoir walls, and falling EC readings despite dosing.',
          preventionAndFix:
            'Space A and B injection points at opposite sides of the turbulence zone and enforce a minimum 60-second stagger in firmware.',
        },
        {
          id: 'hr-2',
          title: 'Dissolved Oxygen Crash & Pythium Root Rot',
          severity: 'High',
          whatGoesWrong:
            'Warm reservoir water (>24 °C) holds significantly less dissolved oxygen while plant root respiration increases, inviting opportunistic Pythium oomycetes.',
          earlyWarningSigns:
            'Slimy brown root tips, musty swamp odor, and midday leaf wilting despite wet channels.',
          preventionAndFix:
            'Insulate the reservoir, run continuous aeration, and keep water between 18–21 °C.',
        },
        {
          id: 'hr-3',
          title: 'Runaway Acid Dosing from Fouled pH Glass Bulb',
          severity: 'Moderate',
          whatGoesWrong:
            'Biofilm coating the pH glass junction slows response time, tricking a naive PID loop into dumping excess phosphoric acid.',
          earlyWarningSigns:
            'Controller dosing repeatedly without the pH readout budging for several cycles.',
          preventionAndFix:
            'Cap max daily acid volume, abort dosing if sensor delta stays flat after two pulses, and calibrate every 14 days in pH 4.01 / 7.00 buffers.',
        },
      ],
    },
    science: {
      overview:
        'Plant root membranes absorb dissolved mineral ions via active proton-coupled cotransport, which depends heavily on rhizosphere pH and dissolved oxygen availability.',
      principles: [
        {
          id: 'hp-1',
          title: 'Nutrient Bioavailability vs. pH Window (5.5 – 6.2)',
          explanation:
            'Above pH 6.5, iron, manganese, and phosphorus form insoluble hydroxides and phosphates that roots cannot cross. Below pH 5.0, H⁺ ions compete with Ca²⁺ and Mg²⁺ uptake and damage root hair membranes.',
        },
        {
          id: 'hp-2',
          title: 'Henry’s Law & Dissolved Oxygen Saturation',
          explanation:
            'Gas solubility in water falls inversely with temperature. At 18 °C water holds ~9.5 mg/L O₂, whereas at 28 °C saturation drops to ~7.8 mg/L while microbial oxygen demand doubles—making thermal control critical for aerobic respiration.',
        },
      ],
      mechanismChain: [
        {
          id: 'hm-1',
          stage: 'Ionization & Conductivity',
          mechanism: 'Dissolved NO₃⁻, K⁺, Ca²⁺, and H₂PO₄⁻ ions carry electrical charge across the EC probe plates.',
          effect: 'Microcontroller translates temperature-compensated conductance (mS/cm) into total dissolved nutrient strength.',
        },
        {
          id: 'hm-2',
          stage: 'Thin-Film Gas Exchange',
          mechanism: 'A 2 mm water sheet flows along the root mat bottom while upper roots stay exposed to humid air.',
          effect: 'Roots absorb water and ions from the film while pulling O₂ directly from the channel air space.',
        },
      ],
      keyVariables: [
        {
          id: 'hkv-1',
          symbol: 'EC',
          name: 'Electrical Conductivity',
          unit: 'mS / cm',
          role: 'Measures total ionic concentration of dissolved mineral salts (1.2–1.8 mS/cm for leafy greens).',
        },
        {
          id: 'hkv-2',
          symbol: 'pH',
          name: 'Hydrogen Ion Activity',
          unit: '−log[H⁺]',
          role: 'Governs chemical speciation and solubility of micronutrients; target 5.8 ± 0.2.',
        },
        {
          id: 'hkv-3',
          symbol: 'DO',
          name: 'Dissolved Oxygen',
          unit: 'mg / L',
          role: 'Drives root mitochondrial ATP production needed for active ion transport (>7.5 mg/L target).',
        },
      ],
    },
  },
];
