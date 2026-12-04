(function registerSatelliteBuilder(global) {
  const STORAGE_KEY = 'idaii-satellite-probe-blueprints-v1';
  const STORAGE_VERSION = 4;
  const SIGMA = 5.670374419e-8;
  const STANDARD_GRAVITY = 9.80665;
  const SOLAR_DIRECTION = [0, 1, 0];
  const CANOPY_FABRIC_AREA_RATIO = 1.5;
  const CANOPY_OPENING_SHOCK_FACTOR = 1.5;
  const PARACHUTE_MATERIALS = [
    { id: 'NYLON_RIPSTOP', name: 'Nylon ripstop', workingStrengthKNm2: 18, massKgM2: 0.0417 },
    { id: 'DACRON', name: 'Dacron polyester', workingStrengthKNm2: 12, massKgM2: 0.06 },
    { id: 'ARAMID_REINFORCED', name: 'Aramid-reinforced fabric', workingStrengthKNm2: 45, massKgM2: 0.05 }
  ];
  const FUEL_TYPES = [
    { id: 'COLD_GAS', name: 'Cold gas (nitrogen)' },
    { id: 'MONOPROPELLANT', name: 'Hydrazine monopropellant' },
    { id: 'XENON', name: 'Xenon' },
    { id: 'METHALOX', name: 'Liquid methane / oxygen' }
  ];
  const TANK_CAPACITY_BY_FUEL = {
    COLD_GAS: 2,
    MONOPROPELLANT: 8,
    XENON: 4,
    METHALOX: 6
  };
  const PARTS = [
    { id: 'computer', name: 'Flight computer', group: 'COMPUTING', dimensions: [0.2, 0.16, 0.08], massKg: 0.9, powerW: 8, storageGb: 64, color: '#70d7ff' },
    { id: 'battery', name: 'Battery pack', group: 'POWER', dimensions: [0.24, 0.18, 0.1], massKg: 2.2, powerW: 0, batteryWh: 240, color: '#ffd166' },
    { id: 'solar-panel', name: 'Solar panel', group: 'POWER', dimensions: [0.9, 0.05, 0.48], massKg: 2.8, powerW: 0, generationAreaM2: 0.432, external: true, mount: 'top', color: '#327ac0' },
    { id: 'gyro', name: 'Gyroscope / IMU', group: 'NAVIGATION', dimensions: [0.12, 0.12, 0.08], massKg: 0.35, powerW: 2, color: '#d8a7ff' },
    { id: 'reaction-wheel', name: 'Reaction wheel', group: 'NAVIGATION', dimensions: [0.18, 0.18, 0.12], massKg: 1.4, powerW: 6, color: '#bb86fc' },
    { id: 'star-tracker', name: 'Star tracker', group: 'NAVIGATION', dimensions: [0.12, 0.12, 0.16], massKg: 0.55, powerW: 3, external: true, mount: 'top', color: '#f4a261' },
    { id: 'sun-sensor', name: 'Sun sensor', group: 'NAVIGATION', dimensions: [0.1, 0.1, 0.08], massKg: 0.18, powerW: 0.5, external: true, mount: 'top', color: '#ffe66d' },
    { id: 'gps', name: 'GNSS receiver', group: 'NAVIGATION', dimensions: [0.14, 0.12, 0.06], massKg: 0.3, powerW: 2.5, color: '#9bf6ff' },
    { id: 'antenna', name: 'Communications antenna', group: 'COMMUNICATIONS', dimensions: [0.28, 0.28, 0.06], massKg: 0.65, powerW: 4, external: true, mount: 'top', color: '#80ed99' },
    { id: 'camera', name: 'Optical camera', group: 'SCIENCE', dimensions: [0.18, 0.18, 0.24], massKg: 1.1, powerW: 5, external: true, mount: 'bottom', surveyMeasures: ['Surface imagery'], color: '#ff8fab' },
    { id: 'spectrometer', name: 'Spectrometer', group: 'SCIENCE', dimensions: [0.2, 0.16, 0.2], massKg: 1.6, powerW: 12, external: true, mount: 'bottom', surveyMeasures: ['Surface composition'], color: '#ff99c8' },
    { id: 'thermal-imager', name: 'Thermal infrared imager', group: 'SCIENCE', dimensions: [0.2, 0.18, 0.2], massKg: 1.2, powerW: 8, external: true, mount: 'bottom', surveyMeasures: ['Surface temperature'], color: '#ff6b35' },
    { id: 'radiation-detector', name: 'Radiation detector', group: 'SCIENCE', dimensions: [0.12, 0.12, 0.1], massKg: 0.35, powerW: 1.2, external: true, mount: 'top', surveyMeasures: ['Radiation environment'], color: '#b7efc5' },
    { id: 'laser-altimeter', name: 'Laser altimeter', group: 'SCIENCE', dimensions: [0.16, 0.16, 0.22], massKg: 1.4, powerW: 10, external: true, mount: 'bottom', surveyMeasures: ['Surface elevation / topography'], color: '#c77dff' },
    { id: 'temperature-sensor', name: 'Temperature sensor', group: 'SCIENCE', dimensions: [0.08, 0.08, 0.06], massKg: 0.08, powerW: 0.15, external: true, mount: 'top', color: '#ff6b6b' },
    { id: 'magnetometer', name: 'Magnetometer', group: 'SCIENCE', dimensions: [0.1, 0.1, 0.12], massKg: 0.22, powerW: 0.8, external: true, mount: 'top', surveyMeasures: ['Magnetic field'], color: '#caffbf' },
    { id: 'radiator', name: 'Thermal radiator', group: 'THERMAL', dimensions: [0.72, 0.04, 0.42], massKg: 1.8, powerW: 0, radiatorAreaM2: 0.6, external: true, mount: 'top', color: '#c0c0c0' },
    { id: 'propellant-tank', name: 'Universal propellant tank', group: 'PROPULSION', dimensions: [0.22, 0.22, 0.3], massKg: 1.7, powerW: 0, propellantCapacityKg: 8, fuelType: 'MONOPROPELLANT', fuelTank: true, color: '#c9a66b' },
    { id: 'cold-gas-thruster', name: 'Cold-gas thruster', group: 'PROPULSION', dimensions: [0.14, 0.14, 0.2], massKg: 0.55, powerW: 0.4, thrustN: 1.2, ispS: 65, fuelType: 'COLD_GAS', external: true, mount: 'any', color: '#f4a261' },
    { id: 'monoprop-thruster', name: 'Monopropellant thruster', group: 'PROPULSION', dimensions: [0.16, 0.16, 0.22], massKg: 0.8, powerW: 0.8, thrustN: 22, ispS: 220, fuelType: 'MONOPROPELLANT', external: true, mount: 'bottom', color: '#e76f51' },
    { id: 'biprop-engine', name: 'Methalox chemical engine', group: 'PROPULSION', dimensions: [0.28, 0.28, 0.42], massKg: 3.8, powerW: 4, thrustN: 120, ispS: 350, fuelType: 'METHALOX', external: true, mount: 'bottom', color: '#ff9f1c' },
    { id: 'ion-thruster', name: 'Xenon ion thruster', group: 'PROPULSION', dimensions: [0.22, 0.22, 0.28], massKg: 2.4, powerW: 450, thrustN: 0.08, ispS: 1600, fuelType: 'XENON', external: true, mount: 'bottom', color: '#56cfe1' },
    { id: 'structural-connector', name: 'Structural connector beam', group: 'STRUCTURE', dimensions: [0.4, 0.04, 0.04], massKg: 0.45, powerW: 0, connector: true, color: '#d9d9d9' },
    { id: 'payload-bracket', name: 'Payload mounting bracket', group: 'STRUCTURE', dimensions: [0.22, 0.22, 0.06], massKg: 0.32, powerW: 0, connector: true, color: '#aaaaaa' },
    { id: 'payload-fairing', name: 'Payload fairing', group: 'BODYWORK', dimensions: [0.82, 0.82, 0.34], massKg: 4.5, powerW: 0, external: true, mount: 'top', jettisonable: true, color: '#e0e0e0' },
    { id: 'fairing-separation-charge', name: 'Fairing separation system', group: 'BODYWORK', dimensions: [0.12, 0.12, 0.04], massKg: 0.24, powerW: 0, separationCharge: true, color: '#ffd166' },
    { id: 'ablative-heat-shield', name: 'Ablative heat shield', group: 'ENTRY & LANDING', dimensions: [1, 1, 0.2], massKg: 12, powerW: 0, external: true, mount: 'bottom', heatShieldAreaM2: 1, heatCapacityMJm2: 900, color: '#8d5524' },
    { id: 'parachute', name: 'Deployable parachute', group: 'ENTRY & LANDING', dimensions: [0.28, 0.28, 0.12], massKg: 2.4, powerW: 0, external: true, mount: 'top', dragAreaM2: 24, dragCoefficient: 1.5, maxDeploymentMs: 450, lineStrengthKN: 500, parachute: true, color: '#f7d6e0' },
    { id: 'landing-legs', name: 'Landing legs', group: 'ENTRY & LANDING', dimensions: [0.78, 0.78, 0.12], massKg: 2.6, powerW: 0, external: true, mount: 'bottom', impactLimitMs: 6, color: '#b8c0cc' },
    { id: 'landing-airbags', name: 'Landing airbags', group: 'ENTRY & LANDING', dimensions: [0.82, 0.82, 0.16], massKg: 3.2, powerW: 0, external: true, mount: 'bottom', impactLimitMs: 14, color: '#f1faee' }
  ];
  const PART_BY_ID = new Map(PARTS.map((part) => [part.id, part]));
  const DEFAULT_MISSION = {
    entryVelocityMs: 11000,
    upperAtmoDensityKgM3: 0.003,
    surfaceDensityKgM3: 1.225,
    surfaceGravityMs2: 9.81,
    entryDurationSec: 120,
    noseRadiusM: 0.5,
    testAirSpeedMs: 10,
    testAirDensityKgM3: 1.225,
    vehicleGLimit: 10
  };

  function makeId(prefix) {
    if (global.crypto && typeof global.crypto.randomUUID === 'function') {
      return `${prefix}-${global.crypto.randomUUID()}`;
    }
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function defaultDesign() {
    return {
      schemaVersion: STORAGE_VERSION,
      id: makeId('design'),
      name: 'Surveyor-01',
      kind: 'SATELLITE',
      hull: { x: 1.2, y: 0.8, z: 0.8 },
      stellarFluxWm2: 1361,
      propellantLoadKg: 0,
      mission: { ...DEFAULT_MISSION },
      placements: [],
      legacy: null,
      savedAt: null
    };
  }

  function normalizeDesign(item) {
    if (!item || typeof item !== 'object' || typeof item.name !== 'string') return null;
    const legacyValid = !item.legacy
      || (Number.isFinite(item.legacy.dryMassKg)
        && Number.isFinite(item.legacy.payloadMassKg)
        && Number.isFinite(item.legacy.generationW)
        && Number.isFinite(item.legacy.propellantKg));
    if ([STORAGE_VERSION, 3, 2].includes(item.schemaVersion)
      && item.hull && Array.isArray(item.placements)
      && legacyValid
      && [item.hull.x, item.hull.y, item.hull.z].every((value) => Number.isFinite(Number(value)) && Number(value) >= 0.2 && Number(value) <= 10)
      && Number.isFinite(Number(item.stellarFluxWm2))
      && Number(item.stellarFluxWm2) >= 0
      && (item.schemaVersion === 2 || Number.isFinite(Number(item.propellantLoadKg)) && Number(item.propellantLoadKg) >= 0)
      && item.placements.every((placement) => placement
        && typeof placement.id === 'string'
        && typeof placement.partId === 'string'
        && PART_BY_ID.has(placement.partId)
        && Number.isFinite(placement.x)
        && Number.isFinite(placement.y)
        && Number.isFinite(placement.z)
        && Number.isFinite(placement.yaw)
        && (placement.pitch === undefined || Number.isFinite(placement.pitch))
        && (placement.roll === undefined || Number.isFinite(placement.roll))
        && (placement.sizeScale === undefined || Number.isFinite(placement.sizeScale) && placement.sizeScale >= 0.5 && placement.sizeScale <= 3)
        && (placement.loadedKg === undefined || Number.isFinite(placement.loadedKg) && placement.loadedKg >= 0)
        && (!PART_BY_ID.get(placement.partId).parachute
          || (placement.canopyAreaM2 === undefined || Number.isFinite(placement.canopyAreaM2) && placement.canopyAreaM2 >= 1 && placement.canopyAreaM2 <= 1000)
          && (placement.parachuteMaterialId === undefined || PARACHUTE_MATERIALS.some((material) => material.id === placement.parachuteMaterialId))
          && (placement.lineStrengthKN === undefined || Number.isFinite(placement.lineStrengthKN) && placement.lineStrengthKN >= 1 && placement.lineStrengthKN <= 10000)
          && (placement.dragCoefficient === undefined || Number.isFinite(placement.dragCoefficient) && placement.dragCoefficient >= 0.1 && placement.dragCoefficient <= 3)
          && (placement.maxDeploymentSpeedMs === undefined || Number.isFinite(placement.maxDeploymentSpeedMs) && placement.maxDeploymentSpeedMs >= 1 && placement.maxDeploymentSpeedMs <= 30000))
        && (item.schemaVersion === 2 || !PART_BY_ID.get(placement.partId).fuelTank
          || (placement.loadedKg || 0) <= (TANK_CAPACITY_BY_FUEL[placement.fuelType] || TANK_CAPACITY_BY_FUEL[PART_BY_ID.get(placement.partId).fuelType] || 0))
        && (placement.parentId === undefined || typeof placement.parentId === 'string'))) {
      const mission = { ...DEFAULT_MISSION, ...(item.mission || {}) };
      if (!Object.values(mission).every((value) => Number.isFinite(Number(value)) && Number(value) >= 0)) return null;
      if (Number(mission.testAirSpeedMs) > 30000
        || Number(mission.testAirDensityKgM3) > 20
        || Number(mission.vehicleGLimit) < 0.1
        || Number(mission.vehicleGLimit) > 100) return null;
      const placements = [];
      let legacyFuelRemaining = item.schemaVersion === 2 ? Math.max(0, Number(item.propellantLoadKg) || 0) : 0;
      item.placements.forEach((placement) => {
        const part = PART_BY_ID.get(placement.partId);
        const fuelType = FUEL_TYPES.some((fuel) => fuel.id === placement.fuelType)
          ? placement.fuelType
          : part.fuelType || 'MONOPROPELLANT';
        const fuelCapacityKg = TANK_CAPACITY_BY_FUEL[fuelType] || 0;
        const migratedLoad = part.fuelTank && item.schemaVersion === 2
          ? Math.min(fuelCapacityKg, legacyFuelRemaining)
          : 0;
        if (part.fuelTank && item.schemaVersion === 2) legacyFuelRemaining -= migratedLoad;
        const loadedKg = part.fuelTank
          ? Number.isFinite(placement.loadedKg) ? placement.loadedKg : migratedLoad
          : 0;
        placements.push({
          ...placement,
          yaw: Number(placement.yaw) || 0,
          pitch: Number(placement.pitch) || 0,
          roll: Number(placement.roll) || 0,
          parentId: typeof placement.parentId === 'string' ? placement.parentId : 'hull',
          sizeScale: Number.isFinite(placement.sizeScale) ? Math.min(3, Math.max(0.5, placement.sizeScale)) : 1,
          ratedThrustN: Number.isFinite(placement.ratedThrustN) && placement.ratedThrustN > 0
            ? placement.ratedThrustN
            : part.thrustN,
          fuelType,
          loadedKg,
          ...(part.parachute ? {
            canopyAreaM2: Number.isFinite(placement.canopyAreaM2) ? placement.canopyAreaM2 : part.dragAreaM2,
            parachuteMaterialId: PARACHUTE_MATERIALS.some((material) => material.id === placement.parachuteMaterialId)
              ? placement.parachuteMaterialId
              : PARACHUTE_MATERIALS[0].id,
            lineStrengthKN: Number.isFinite(placement.lineStrengthKN) ? placement.lineStrengthKN : part.lineStrengthKN,
            dragCoefficient: Number.isFinite(placement.dragCoefficient) ? placement.dragCoefficient : part.dragCoefficient,
            maxDeploymentSpeedMs: Number.isFinite(placement.maxDeploymentSpeedMs) ? placement.maxDeploymentSpeedMs : part.maxDeploymentMs
          } : {})
        });
      });
      return {
        ...item,
        schemaVersion: STORAGE_VERSION,
        name: item.name.slice(0, 48),
        kind: item.kind === 'PROBE' ? 'PROBE' : 'SATELLITE',
        hull: {
          x: Number(item.hull.x),
          y: Number(item.hull.y),
          z: Number(item.hull.z)
        },
        stellarFluxWm2: Number(item.stellarFluxWm2),
        propellantLoadKg: 0,
        mission: Object.fromEntries(Object.entries(mission).map(([key, value]) => [key, Number(value)])),
        placements,
        legacy: item.legacy && typeof item.legacy === 'object' ? item.legacy : null
      };
    }

    // Keep older form-only blueprints editable as legacy design estimates.
    if (typeof item.id === 'string'
      && Number.isFinite(item.dryMassKg)
      && Number.isFinite(item.payloadMassKg)
      && Number.isFinite(item.powerW)
      && Number.isFinite(item.propellantKg)) {
      return {
        ...defaultDesign(),
        id: item.id,
        name: item.name.slice(0, 48),
        kind: item.kind === 'PROBE' ? 'PROBE' : 'SATELLITE',
        legacy: {
          dryMassKg: item.dryMassKg,
          payloadMassKg: item.payloadMassKg,
          generationW: item.powerW,
          propulsion: String(item.propulsion || 'NONE'),
          propellantKg: item.propellantKg,
          payload: typeof item.payload === 'string' ? item.payload : ''
        },
        savedAt: item.savedAt || null
      };
    }
    return null;
  }

  function mountSatelliteBuilder(containerEl) {
    if (!containerEl) return () => {};
    const doc = containerEl.ownerDocument;
    const style = doc.createElement('style');
    style.textContent = `
      .satellite-builder-root{height:100%;min-height:0;display:flex;flex-direction:column;gap:6px;overflow:hidden;padding:7px;color:#fff;background:#050505;font:11px 'Courier New',monospace;user-select:text;outline:none}
      .sb-top{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
      .sb-title{color:#5ce1e6;font-weight:bold}
      .sb-note{flex:1 1 280px;color:#b7c1cc;font-size:10px}
      .sb-input,.sb-select{min-width:0;padding:4px;border:1px solid #aaa;background:#000;color:#fff;font:inherit}
      .sb-name{width:150px}
      .sb-button{padding:4px 7px;border:1px solid #aaa;background:#000;color:#fff;font:inherit;cursor:pointer}
      .sb-button:hover:not(:disabled),.sb-button.active{background:#fff;color:#000}
      .sb-button:disabled{opacity:.5;cursor:not-allowed}
      .sb-main{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:7px;flex:1;min-height:0}
      .sb-view-wrap{display:flex;flex-direction:column;min-width:0;min-height:0;border:1px solid #5ce1e6;background:#020608}
      .sb-view-toolbar{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 6px;border-bottom:1px solid #34545a;color:#a8bec3;font-size:10px}
      .sb-view{display:block;width:100%;height:100%;min-height:180px;flex:1;touch-action:none;cursor:grab}
      .sb-view:active{cursor:grabbing}
      .sb-sidebar{display:flex;flex-direction:column;gap:6px;min-height:0;overflow:auto}
      .sb-panel{padding:6px;border:1px solid #555;background:#090909}
      .sb-panel-title{margin:0 0 5px;padding-bottom:3px;border-bottom:1px solid #555;color:#5ce1e6;font-weight:bold}
      .sb-library{display:grid;grid-template-columns:1fr 1fr;gap:4px}
      .sb-part{min-height:29px;text-align:left;font-size:9px}
      .sb-hull-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
      .sb-field{display:flex;flex-direction:column;gap:3px;min-width:0;color:#b7c1cc;font-size:9px}
      .sb-field input,.sb-field select{width:100%;box-sizing:border-box}
      .sb-mission-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-top:6px}
      .sb-inspector-note{margin-top:5px;color:#aab2bd;font-size:9px}
      .sb-component-link{stroke:#ffd166;stroke-width:1.2;stroke-dasharray:3 3;opacity:.65}
      .sb-inspector-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
      .sb-inspector-empty,.sb-muted{color:#aab2bd;font-size:10px;line-height:1.4}
      .sb-report{display:grid;gap:3px}
      .sb-report-row{display:flex;justify-content:space-between;gap:8px;font-size:10px}
      .sb-report-label{color:#aab2bd}
      .sb-report-value{text-align:right;overflow-wrap:anywhere}
      .sb-report-value.good{color:#4af626}
      .sb-report-value.warn{color:#ffd166}
      .sb-report-value.bad{color:#ff5555}
      .sb-test-button{width:100%;margin-bottom:5px;border-color:#5ce1e6;color:#5ce1e6}
      .sb-list{display:grid;gap:4px;max-height:180px;overflow:auto}
      .sb-list-row{display:flex;align-items:center;gap:4px;padding:4px;border:1px solid #383838}
      .sb-list-row.invalid{border-color:#ff5555;color:#ff5555}
      .sb-list-row.invalid .sb-list-name{color:#ff5555}
      .sb-list-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sb-small{padding:3px 5px;font-size:9px}
      .sb-status{min-height:14px;color:#4af626;overflow-wrap:anywhere}
      .sb-status.error{color:#ff5555}
      .sb-storage{display:grid;gap:4px}
      @media(max-width:720px){.sb-main{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(230px,1fr) minmax(0,1fr)}.sb-sidebar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:start}.sb-panel{min-width:0}.sb-storage-panel{grid-column:1/-1}}
      @media(max-width:460px){.sb-sidebar{grid-template-columns:1fr}.sb-storage-panel{grid-column:auto}.sb-name{flex:1}}
    `;

    const root = doc.createElement('div');
    root.className = 'satellite-builder-root';
    root.tabIndex = 0;
    const top = doc.createElement('div');
    top.className = 'sb-top';
    const title = doc.createElement('span');
    title.className = 'sb-title';
    title.textContent = 'SPACECRAFT SYSTEMS DESIGNER';
    const note = doc.createElement('span');
    note.className = 'sb-note';
    note.textContent = 'Drag empty space to orbit (drag direction follows the cursor). WASD moves selected hardware; Shift+W/S moves vertically.';
    const nameInput = doc.createElement('input');
    nameInput.className = 'sb-input sb-name';
    nameInput.maxLength = 48;
    nameInput.placeholder = 'Design name';
    nameInput.setAttribute('aria-label', 'Design name');
    const kindSelect = doc.createElement('select');
    kindSelect.className = 'sb-select';
    kindSelect.setAttribute('aria-label', 'Vehicle type');
    [['SATELLITE', 'SATELLITE'], ['PROBE', 'PROBE']].forEach(([value, label]) => {
      const option = doc.createElement('option');
      option.value = value;
      option.textContent = label;
      kindSelect.appendChild(option);
    });
    const saveButton = makeButton('SAVE DESIGN');
    const newButton = makeButton('NEW BLANK');
    const starterButton = makeButton('LOAD STARTER');
    const surveyPresetButton = makeButton('PLANET SURVEY SAT');
    top.append(title, note, nameInput, kindSelect, saveButton, newButton, starterButton, surveyPresetButton);

    const main = doc.createElement('div');
    main.className = 'sb-main';
    const viewWrap = doc.createElement('section');
    viewWrap.className = 'sb-view-wrap';
    const viewToolbar = doc.createElement('div');
    viewToolbar.className = 'sb-view-toolbar';
    const viewHint = doc.createElement('span');
    viewHint.textContent = '3D ASSEMBLY // DRAG EMPTY SPACE TO ORBIT • WASD MOVE • SHIFT+W/S VERTICAL';
    const resetViewButton = makeButton('RESET VIEW');
    resetViewButton.classList.add('sb-small');
    viewToolbar.append(viewHint, resetViewButton);
    const canvas = doc.createElement('canvas');
    canvas.className = 'sb-view';
    canvas.setAttribute('aria-label', 'Interactive 3D spacecraft assembly view');
    canvas.setAttribute('role', 'img');
    viewWrap.append(viewToolbar, canvas);

    const sidebar = doc.createElement('aside');
    sidebar.className = 'sb-sidebar';
    const libraryPanel = makePanel('COMPONENT LIBRARY');
    libraryPanel.classList.add('sb-library-panel');
    const library = doc.createElement('div');
    library.className = 'sb-library';
    const inspectorPanel = makePanel('SELECTED COMPONENT');
    inspectorPanel.classList.add('sb-inspector-panel');
    const inspector = doc.createElement('div');
    const engineeringPanel = makePanel('LIVE ENGINEERING ESTIMATES');
    engineeringPanel.classList.add('sb-engineering-panel');
    const atmosphereTestButton = makeButton('RUN AIRSPEED / G-LOAD TEST');
    atmosphereTestButton.classList.add('sb-test-button');
    const engineering = doc.createElement('div');
    engineering.className = 'sb-report';
    const hullPanel = makePanel('HULL & ENTRY ENVIRONMENT');
    hullPanel.classList.add('sb-hull-panel');
    const hullGrid = doc.createElement('div');
    hullGrid.className = 'sb-hull-grid';
    const missionGrid = doc.createElement('div');
    missionGrid.className = 'sb-mission-grid';
    const storagePanel = makePanel('SAVED DESIGNS');
    storagePanel.classList.add('sb-storage-panel');
    const storageArea = doc.createElement('div');
    storageArea.className = 'sb-storage';
    const savedList = doc.createElement('div');
    savedList.className = 'sb-list';
    storageArea.appendChild(savedList);
    libraryPanel.appendChild(library);
    inspectorPanel.appendChild(inspector);
    engineeringPanel.append(atmosphereTestButton, engineering);
    hullPanel.append(hullGrid, missionGrid);
    storagePanel.appendChild(storageArea);
    sidebar.append(libraryPanel, inspectorPanel, engineeringPanel, hullPanel, storagePanel);
    main.append(viewWrap, sidebar);
    const status = doc.createElement('div');
    status.className = 'sb-status';
    status.setAttribute('role', 'status');
    root.append(top, main, status);
    containerEl.append(style, root);

    function makeButton(text) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'sb-button';
      button.textContent = text;
      return button;
    }

    function makePanel(panelTitle) {
      const panel = doc.createElement('section');
      panel.className = 'sb-panel';
      const heading = doc.createElement('h3');
      heading.className = 'sb-panel-title';
      heading.textContent = panelTitle;
      panel.appendChild(heading);
      return panel;
    }

    function makeField(parent, labelText, value, step, min, max, onChange) {
      const label = doc.createElement('label');
      label.className = 'sb-field';
      const caption = doc.createElement('span');
      caption.textContent = labelText;
      const input = doc.createElement('input');
      input.className = 'sb-input';
      input.type = 'number';
      input.step = String(step);
      input.min = String(min);
      input.max = String(max);
      input.value = String(value);
      input._lastValidValue = input.value;
      input.addEventListener('change', () => {
        const parsed = Number(input.value);
        if (input.value.trim() === '' || !Number.isFinite(parsed) || parsed < min || parsed > max) {
          input.value = input._lastValidValue;
          setStatus(`${labelText}: enter a value from ${min} to ${max}.`, true);
          return;
        }
        input._lastValidValue = input.value;
        onChange(parsed);
      });
      label.append(caption, input);
      parent.appendChild(label);
      return input;
    }

    function makeSelectField(parent, labelText, value, choices, onChange) {
      const label = doc.createElement('label');
      label.className = 'sb-field';
      const caption = doc.createElement('span');
      caption.textContent = labelText;
      const select = doc.createElement('select');
      select.className = 'sb-select';
      choices.forEach(([optionValue, optionLabel]) => {
        const option = doc.createElement('option');
        option.value = optionValue;
        option.textContent = optionLabel;
        select.appendChild(option);
      });
      select.value = value;
      select.addEventListener('change', () => onChange(select.value));
      label.append(caption, select);
      parent.appendChild(label);
      return select;
    }

    const state = {
      design: defaultDesign(),
      selectedId: null,
      cameraYaw: 0.72,
      cameraElevation: 0.52,
      cameraZoom: 1,
      storageError: null,
    };
    const hullInputs = {};
    ['x', 'y', 'z'].forEach((axis) => {
      hullInputs[axis] = makeField(hullGrid, `HULL ${axis.toUpperCase()} (m)`, state.design.hull[axis], 0.1, 0.2, 10, (value) => {
        state.design.hull[axis] = value;
        refresh();
        warnInvalidPlacement();
      });
    });
    const fluxInput = makeField(hullGrid, 'STELLAR FLUX (W/m²)', state.design.stellarFluxWm2, 1, 0, 1e7, (value) => {
      state.design.stellarFluxWm2 = value;
      refreshEngineering();
    });
    const missionInputs = {};
    [
      ['entryVelocityMs', 'ENTRY SPEED (m/s)', 100, 0, 30000],
      ['upperAtmoDensityKgM3', 'ENTRY DENSITY (kg/m³)', 0.001, 0, 10],
      ['surfaceDensityKgM3', 'SURFACE DENSITY (kg/m³)', 0.01, 0, 20],
      ['surfaceGravityMs2', 'SURFACE GRAVITY (m/s²)', 0.1, 0.1, 100],
      ['entryDurationSec', 'ENTRY DURATION (s)', 1, 1, 3600],
      ['noseRadiusM', 'NOSE RADIUS (m)', 0.05, 0.05, 10],
      ['testAirSpeedMs', 'AIR TEST SPEED (m/s)', 1, 0, 30000],
      ['testAirDensityKgM3', 'AIR TEST DENSITY (kg/m³)', 0.001, 0, 20],
      ['vehicleGLimit', 'VEHICLE LIMIT (g)', 0.1, 0.1, 100]
    ].forEach(([key, label, step, min, max]) => {
      missionInputs[key] = makeField(missionGrid, label, state.design.mission[key], step, min, max, (value) => {
        state.design.mission[key] = value;
        refreshEngineering();
      });
    });
    let activeDrag = null;
    let resizeObserver = null;
    let animationFrame = 0;
    let savedDesigns = [];

    function setStatus(message, isError = false) {
      status.textContent = message;
      status.classList.toggle('error', isError);
      status.setAttribute('role', isError ? 'alert' : 'status');
    }

    atmosphereTestButton.addEventListener('click', () => {
      const test = currentEngineering();
      const result = test.atmosphericTestPass ? 'PASS' : 'FAIL';
      setStatus(`AIR / G-LOAD TEST ${result}: ${formatNumber(state.design.mission.testAirSpeedMs)} m/s; ${formatNumber(test.atmosphericTestGLoad)} g vs ${formatNumber(state.design.mission.vehicleGLimit)} g limit.`, !test.atmosphericTestPass);
    });

    function partFor(placement) {
      return PART_BY_ID.get(placement.partId) || null;
    }

    function parachuteMaterial(placement) {
      return PARACHUTE_MATERIALS.find((material) => material.id === placement.parachuteMaterialId)
        || PARACHUTE_MATERIALS[0];
    }

    function componentSizeScale(placement, part) {
      if (part.thrustN) return placement.sizeScale || 1;
      if (part.parachute) return Math.cbrt((placement.canopyAreaM2 || part.dragAreaM2) / part.dragAreaM2);
      return 1;
    }

    function partMass(placement, part) {
      if (part.parachute) {
        const lineRatingRatio = (placement.lineStrengthKN || part.lineStrengthKN) / part.lineStrengthKN;
        return 0.4 + 0.5 * lineRatingRatio + (placement.canopyAreaM2 || part.dragAreaM2)
          * CANOPY_FABRIC_AREA_RATIO * parachuteMaterial(placement).massKgM2;
      }
      return part.massKg * (part.thrustN ? (placement.sizeScale || 1) ** 3 : 1);
    }

    function partPower(placement, part) {
      return part.powerW * (part.thrustN ? (placement.sizeScale || 1) ** 2 : 1);
    }

    function partThrust(placement, part) {
      return Number.isFinite(placement.ratedThrustN) && part.thrustN
        ? placement.ratedThrustN
        : part.thrustN || 0;
    }

    function tankCapacity(fuelType) {
      return TANK_CAPACITY_BY_FUEL[fuelType] || 0;
    }

    function rotationMatrix(placement) {
      const cy = Math.cos(placement.yaw || 0);
      const sy = Math.sin(placement.yaw || 0);
      const cp = Math.cos(placement.pitch || 0);
      const sp = Math.sin(placement.pitch || 0);
      const cr = Math.cos(placement.roll || 0);
      const sr = Math.sin(placement.roll || 0);
      return [
        [cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr],
        [sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr],
        [-sp, cp * sr, cp * cr]
      ];
    }

    function partDimensions(placement) {
      const part = partFor(placement);
      if (!part) return [0.2, 0.2, 0.2];
      const sizeScale = componentSizeScale(placement, part);
      const rotation = rotationMatrix(placement);
      return [0, 1, 2].map((axis) => rotation[axis].reduce(
        (total, factor, dimension) => total + Math.abs(factor) * part.dimensions[dimension] * sizeScale,
        0
      ));
    }

    function rayIntersectsBox(origin, direction, center, dimensions, rotation) {
      const offset = [origin.x - center.x, origin.y - center.y, origin.z - center.z];
      const localOrigin = [0, 1, 2].map((axis) => rotation.reduce(
        (total, row, worldAxis) => total + row[axis] * offset[worldAxis],
        0
      ));
      const localDirection = [0, 1, 2].map((axis) => rotation.reduce(
        (total, row, worldAxis) => total + row[axis] * direction[worldAxis],
        0
      ));
      let near = 0;
      let far = Infinity;
      for (let axis = 0; axis < 3; axis += 1) {
        const halfSize = dimensions[axis] / 2;
        if (Math.abs(localDirection[axis]) < 1e-9) {
          if (localOrigin[axis] < -halfSize || localOrigin[axis] > halfSize) return false;
          continue;
        }
        let first = (-halfSize - localOrigin[axis]) / localDirection[axis];
        let last = (halfSize - localOrigin[axis]) / localDirection[axis];
        if (first > last) [first, last] = [last, first];
        near = Math.max(near, first);
        far = Math.min(far, last);
        if (far < near) return false;
      }
      return far > 1e-4;
    }

    function illuminatedPanelArea(placement, placements, hull) {
      const part = partFor(placement);
      if (!part || !part.generationAreaM2) return 0;
      const rotation = rotationMatrix(placement);
      const normal = rotation.map((row) => row[1]);
      const incidence = normal.reduce((total, component, axis) => total + component * SOLAR_DIRECTION[axis], 0);
      if (incidence <= 0) return 0;

      const dimensions = part.dimensions.map((dimension) => dimension * componentSizeScale(placement, part));
      const samplesPerAxis = 7;
      let unshadowedSamples = 0;
      for (let row = 0; row < samplesPerAxis; row += 1) {
        for (let column = 0; column < samplesPerAxis; column += 1) {
          const localPoint = [
            ((column + 0.5) / samplesPerAxis - 0.5) * dimensions[0],
            dimensions[1] / 2 + 1e-5,
            ((row + 0.5) / samplesPerAxis - 0.5) * dimensions[2]
          ];
          const origin = {
            x: placement.x + rotation[0].reduce((total, factor, axis) => total + factor * localPoint[axis], 0),
            y: placement.y + rotation[1].reduce((total, factor, axis) => total + factor * localPoint[axis], 0),
            z: placement.z + rotation[2].reduce((total, factor, axis) => total + factor * localPoint[axis], 0)
          };
          const blockedByHull = rayIntersectsBox(
            origin, SOLAR_DIRECTION, { x: 0, y: 0, z: 0 },
            [hull.x, hull.y, hull.z], [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
          );
          const blockedByPart = !blockedByHull && placements.some((other) => {
            if (other.id === placement.id) return false;
            const otherPart = partFor(other);
            return otherPart && rayIntersectsBox(
              origin, SOLAR_DIRECTION, other, partDimensions(other), rotationMatrix(other)
            );
          });
          if (!blockedByHull && !blockedByPart) unshadowedSamples += 1;
        }
      }
      return part.generationAreaM2 * incidence * unshadowedSamples / (samplesPerAxis ** 2);
    }

    function overlap(a, b) {
      const da = partDimensions(a);
      const db = partDimensions(b);
      return Math.abs(a.x - b.x) < (da[0] + db[0]) / 2 - 0.002
        && Math.abs(a.y - b.y) < (da[1] + db[1]) / 2 - 0.002
        && Math.abs(a.z - b.z) < (da[2] + db[2]) / 2 - 0.002;
    }

    function isWithinHull(placement) {
      const dims = partDimensions(placement);
      const hull = state.design.hull;
      return Math.abs(placement.x) + dims[0] / 2 <= hull.x / 2 + 1e-6
        && Math.abs(placement.y) + dims[1] / 2 <= hull.y / 2 + 1e-6
        && Math.abs(placement.z) + dims[2] / 2 <= hull.z / 2 + 1e-6;
    }

    function overlapsHull(placement) {
      const dims = partDimensions(placement);
      const hull = state.design.hull;
      return Math.abs(placement.x) < (dims[0] + hull.x) / 2 - 0.002
        && Math.abs(placement.y) < (dims[1] + hull.y) / 2 - 0.002
        && Math.abs(placement.z) < (dims[2] + hull.z) / 2 - 0.002;
    }

    function placementIsValid(candidate) {
      const part = partFor(candidate);
      if (!part) return false;
      if (!part.external && !isWithinHull(candidate)) return false;
      if (part.external && overlapsHull(candidate)) return false;
      return !state.design.placements.some((other) => {
        if (other.id === candidate.id) return false;
        const otherPart = partFor(other);
        return otherPart && overlap(candidate, other);
      });
    }

    function disconnectedPlacements() {
      const placements = new Map(state.design.placements.map((placement) => [placement.id, placement]));
      return state.design.placements.filter((placement) => {
        const visited = new Set([placement.id]);
        let parentId = placement.parentId;
        while (parentId !== 'hull') {
          if (!parentId || parentId === 'none' || visited.has(parentId) || !placements.has(parentId)) return true;
          visited.add(parentId);
          parentId = placements.get(parentId).parentId;
        }
        return false;
      });
    }

    function findPlacement(part) {
      const step = part.external ? 0.1 : 0.05;
      const hull = state.design.hull;
      const candidates = [];
      const tryCandidate = (x, y, z, axis = 'z', sign = 1) => {
        const candidate = { id: '', partId: part.id, x, y, z, yaw: 0, pitch: 0, roll: 0, parentId: 'hull', sizeScale: 1 };
        if (axis === 'x') candidate.pitch = sign * Math.PI / 2;
        else if (axis === 'y') candidate.roll = -sign * Math.PI / 2;
        else if (sign < 0) candidate.pitch = Math.PI;
        if (placementIsValid(candidate)) candidates.push(candidate);
      };
      if (!part.external) {
        const dims = part.dimensions;
        const limits = [
          Math.max(0, (hull.x - dims[0]) / 2),
          Math.max(0, (hull.y - dims[1]) / 2),
          Math.max(0, (hull.z - dims[2]) / 2)
        ];
        for (let z = -limits[2]; z <= limits[2] + 1e-6; z += step) {
          for (let y = -limits[1]; y <= limits[1] + 1e-6; y += step) {
            for (let x = -limits[0]; x <= limits[0] + 1e-6; x += step) {
              tryCandidate(x, y, z);
            }
          }

        }
      } else {
        const addFaceGrid = (axis, sign) => {
          const limits = { x: hull.x / 2 + 0.8, y: hull.y / 2 + 0.8, z: hull.z / 2 + 0.8 };
          const fixedAxis = axis;
          const axisIndex = { x: 0, y: 1, z: 2 }[fixedAxis];
          const fixed = sign * (hull[fixedAxis] / 2 + part.dimensions[axisIndex] / 2 + 0.03);
          const [firstAxis, secondAxis] = ['x', 'y', 'z'].filter((item) => item !== fixedAxis);
          const firstLimit = limits[firstAxis];
          const secondLimit = limits[secondAxis];
          for (let first = -firstLimit; first <= firstLimit + 1e-6; first += step) {
            for (let second = -secondLimit; second <= secondLimit + 1e-6; second += step) {
              const position = { x: 0, y: 0, z: 0 };
              position[fixedAxis] = fixed;
              position[firstAxis] = first;
              position[secondAxis] = second;
              tryCandidate(position.x, position.y, position.z, axis, sign);
            }
          }
        };
        if (part.mount === 'top' || part.mount === 'any') addFaceGrid('z', 1);
        if (part.mount === 'bottom' || part.mount === 'any') addFaceGrid('z', -1);
        if (part.mount === 'any') {
          addFaceGrid('x', 1);
          addFaceGrid('x', -1);
          addFaceGrid('y', 1);
          addFaceGrid('y', -1);
        }
      }
      candidates.sort((a, b) => {
        const da = Math.hypot(a.x, a.y, a.z);
        const db = Math.hypot(b.x, b.y, b.z);
        if (part.external && part.mount === 'top') return b.z - a.z || da - db;
        if (part.external && part.mount === 'bottom') return a.z - b.z || da - db;
        return da - db;
      });
      return candidates[0] || null;
    }

    function drawConnections(view) {
      const { ctx } = view;
      const placements = new Map(state.design.placements.map((placement) => [placement.id, placement]));
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      state.design.placements.forEach((placement) => {
        const parent = placement.parentId === 'hull' ? { x: 0, y: 0, z: 0 } : placements.get(placement.parentId);
        if (!parent || placement.parentId === 'none') return;
        const start = project(parent.x, parent.y, parent.z, view);
        const end = project(placement.x, placement.y, placement.z, view);
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      });
      ctx.setLineDash([]);
    }

    function defaultPlacement(part) {
      const placement = {
        id: '',
        partId: part.id,
        x: 0,
        y: 0,
        z: 0,
        yaw: 0,
        pitch: 0,
        roll: 0,
        parentId: 'hull',
        sizeScale: 1
      };
      if (part.external) {
        const direction = part.mount === 'bottom' ? -1 : 1;
        if (direction < 0) placement.pitch = Math.PI;
        placement.z = direction * (state.design.hull.z / 2 + partDimensions(placement)[2] / 2 + 0.03);
      }
      return placement;
    }

    function createPartPlacement(part, location, loadedKg = 0) {
      return {
        ...location,
        id: makeId('part'),
        sizeScale: 1,
        ratedThrustN: part.thrustN,
        fuelType: part.fuelType || (part.fuelTank ? 'MONOPROPELLANT' : ''),
        loadedKg,
        ...(part.parachute ? {
          canopyAreaM2: part.dragAreaM2,
          parachuteMaterialId: PARACHUTE_MATERIALS[0].id,
          lineStrengthKN: part.lineStrengthKN,
          dragCoefficient: part.dragCoefficient,
          maxDeploymentSpeedMs: part.maxDeploymentMs
        } : {})
      };
    }

    function addPart(part) {
      const placement = createPartPlacement(part, findPlacement(part) || defaultPlacement(part));
      state.design.placements.push(placement);
      state.selectedId = placement.id;
      refresh();
      root.focus();
      if (!placementIsValid(placement)) setStatus(`${part.name} placed in an invalid position. It is shown in red; move it to clear the overlap or hull boundary.`, true);
      else setStatus(`${part.name} placed. Adjust its coordinates in the component inspector.`);
    }

    function updatePlacement(placement, changes) {
      const part = partFor(placement);
      Object.assign(placement, changes);
      if (changes.canopyAreaM2 !== undefined && part && part.parachute) {
        const direction = part.mount === 'bottom' ? -1 : 1;
        placement.z = direction * (state.design.hull.z / 2 + partDimensions(placement)[2] / 2 + 0.03);
      }
      refresh();
      warnInvalidPlacement();
      return placementIsValid(placement);
    }

    function currentEngineering() {
      const placements = state.design.placements;
      const parts = placements.map((placement) => ({ placement, part: partFor(placement) })).filter((item) => item.part);
      const sum = (key) => parts.reduce((total, item) => total + (Number(item.part[key]) || 0), 0);
      const hull = state.design.hull;
      const hullSurfaceM2 = 2 * (hull.x * hull.y + hull.x * hull.z + hull.y * hull.z);
      const hullMassKg = 2.5 + hullSurfaceM2 * 4.5;
      const equipmentMassKg = parts.reduce((total, item) => total + partMass(item.placement, item.part), 0);
      const internalVolumeM3 = parts.reduce((total, { placement, part }) => (
        total + (part.external ? 0 : partDimensions(placement).reduce((volume, dimension) => volume * dimension, 1))
      ), 0);
      const hullVolumeM3 = hull.x * hull.y * hull.z;
      const legacy = state.design.legacy;
      const legacyDryMassKg = legacy ? Math.max(0, legacy.dryMassKg - hullMassKg - equipmentMassKg) : 0;
      const legacyPayloadKg = legacy ? legacy.payloadMassKg : 0;
      const dryMassKg = hullMassKg + equipmentMassKg + legacyDryMassKg;
      const payloadMassKg = legacyPayloadKg;
      const fuelStocks = Object.fromEntries(FUEL_TYPES.map((fuel) => [fuel.id, { capacityKg: 0, loadedKg: 0 }]));
      parts.filter(({ part }) => part.fuelTank).forEach(({ placement }) => {
        const fuelType = placement.fuelType || 'MONOPROPELLANT';
        const stock = fuelStocks[fuelType];
        if (!stock) return;
        const capacityKg = tankCapacity(fuelType);
        stock.capacityKg += capacityKg;
        stock.loadedKg += Math.min(capacityKg, Math.max(0, Number(placement.loadedKg) || 0));
      });
      if (legacy && legacy.propellantKg > 0) {
        const legacyFuelType = legacy.propulsion.includes('COLD_GAS')
          ? 'COLD_GAS'
          : legacy.propulsion.includes('ELECTRIC') ? 'XENON' : 'MONOPROPELLANT';
        fuelStocks[legacyFuelType].loadedKg += legacy.propellantKg;
      }
      const tankCapacityKg = Object.values(fuelStocks).reduce((total, stock) => total + stock.capacityKg, 0);
      const loadedPropellantKg = Object.values(fuelStocks).reduce((total, stock) => total + stock.loadedKg, 0);
      const propellantKg = loadedPropellantKg;
      const wetMassKg = dryMassKg + payloadMassKg + propellantKg;
      const centerOfMass = ['x', 'y', 'z'].map((axis) => {
        const firstMoment = parts.reduce((total, { placement, part }) => total + partMass(placement, part) * placement[axis], 0);
        return dryMassKg > 0 ? firstMoment / dryMassKg : 0;
      });
      const hullInertia = [
        hullMassKg * (hull.y ** 2 + hull.z ** 2) / 12,
        hullMassKg * (hull.x ** 2 + hull.z ** 2) / 12,
        hullMassKg * (hull.x ** 2 + hull.y ** 2) / 12
      ];
      const momentsOfInertia = parts.reduce((inertia, { placement, part }) => {
        const [dx, dy, dz] = partDimensions(placement);
        const massKg = partMass(placement, part);
        inertia[0] += massKg * ((dy ** 2 + dz ** 2) / 12 + placement.y ** 2 + placement.z ** 2);
        inertia[1] += massKg * ((dx ** 2 + dz ** 2) / 12 + placement.x ** 2 + placement.z ** 2);
        inertia[2] += massKg * ((dx ** 2 + dy ** 2) / 12 + placement.x ** 2 + placement.y ** 2);
        return inertia;
      }, hullInertia);
      const componentLoadW = parts.reduce((total, item) => total + partPower(item.placement, item.part), 0);
      const legacyGenerationW = legacy ? legacy.generationW : 0;
      const panelAreaM2 = sum('generationAreaM2');
      const illuminatedPanelAreaM2 = parts.reduce((total, { placement, part }) => (
        total + (part.generationAreaM2 ? illuminatedPanelArea(placement, placements, hull) : 0)
      ), 0);
      const generatedPowerW = legacyGenerationW + illuminatedPanelAreaM2 * state.design.stellarFluxWm2 * 0.28 * 0.78;
      const batteryWh = sum('batteryWh');
      const powerMarginW = generatedPowerW - componentLoadW;
      const batteryRuntimeHours = powerMarginW < 0 && batteryWh > 0
        ? batteryWh / Math.abs(powerMarginW)
        : 0;
      const solarInterceptM2 = hull.x * hull.y * 0.8;
      const solarPanelHeatW = illuminatedPanelAreaM2 * state.design.stellarFluxWm2 * 0.12;
      const absorbedHeatW = state.design.stellarFluxWm2 * solarInterceptM2 * 0.65 + solarPanelHeatW;
      const wasteHeatW = componentLoadW * 0.85;
      const radiatorAreaM2 = Math.max(hullSurfaceM2 * 0.55, sum('radiatorAreaM2'));
      const effectiveEmissivity = 0.82;
      const equilibriumK = radiatorAreaM2 > 0
        ? Math.max(3, Math.pow(Math.max(0, (absorbedHeatW + wasteHeatW) / (effectiveEmissivity * SIGMA * radiatorAreaM2)), 0.25))
        : 0;
      const engines = parts.filter(({ part }) => Number.isFinite(part.thrustN));
      const activeEngines = engines.filter(({ placement, part }) => (
        (fuelStocks[placement.fuelType || part.fuelType] || {}).loadedKg > 0
      ));
      const totalThrustN = activeEngines.reduce((total, { placement, part }) => total + partThrust(placement, part), 0);
      const propulsionPowerW = activeEngines.reduce((total, { placement, part }) => total + partPower(placement, part), 0);
      const thrustVectorN = [0, 0, 0];
      const torqueVectorNm = [0, 0, 0];
      activeEngines.forEach(({ placement, part }) => {
        const rotation = rotationMatrix(placement);
        const thrustN = partThrust(placement, part);
        const force = rotation.map((row) => -row[2] * thrustN);
        force.forEach((value, axis) => { thrustVectorN[axis] += value; });
        const relative = [
          placement.x - centerOfMass[0],
          placement.y - centerOfMass[1],
          placement.z - centerOfMass[2]
        ];
        torqueVectorNm[0] += relative[1] * force[2] - relative[2] * force[1];
        torqueVectorNm[1] += relative[2] * force[0] - relative[0] * force[2];
        torqueVectorNm[2] += relative[0] * force[1] - relative[1] * force[0];
      });
      const combinedThrustN = Math.hypot(...thrustVectorN);
      const torqueNm = Math.hypot(...torqueVectorNm);
      const accelerationMs2 = wetMassKg > 0 ? combinedThrustN / wetMassKg : 0;
      let massBeforeBurnKg = wetMassKg;
      let deltaVKms = 0;
      FUEL_TYPES.forEach((fuel) => {
        const stock = fuelStocks[fuel.id];
        const compatible = engines.filter(({ placement, part }) => (placement.fuelType || part.fuelType) === fuel.id);
        const fuelMassKg = stock.loadedKg;
        if (!fuelMassKg || !compatible.length) return;
        const compatibleThrust = compatible.reduce((total, { placement, part }) => total + partThrust(placement, part), 0);
        if (!compatibleThrust) return;
        const weightedIsp = compatible.reduce((total, { placement, part }) => (
          total + part.ispS * partThrust(placement, part)
        ), 0) / compatibleThrust;
        const massAfterBurnKg = Math.max(dryMassKg + payloadMassKg, massBeforeBurnKg - fuelMassKg);
        deltaVKms += weightedIsp * STANDARD_GRAVITY * Math.log(massBeforeBurnKg / massAfterBurnKg) / 1000;
        massBeforeBurnKg = massAfterBurnKg;
      });
      const entry = state.design.mission;
      const forebodyAreaM2 = hull.x * hull.y;
      const heatShieldAreaM2 = parts.reduce((total, { placement, part }) => (
        total + (part.heatShieldAreaM2 || 0) * Math.abs(rotationMatrix(placement)[2][2])
      ), 0);
      const heatCapacityMJ = parts.reduce((total, { placement, part }) => (
        total + (part.heatShieldAreaM2 || 0) * Math.abs(rotationMatrix(placement)[2][2]) * (part.heatCapacityMJm2 || 0)
      ), 0);
      const peakHeatFluxWm2 = entry.upperAtmoDensityKgM3 > 0
        ? 1.83e-4 * Math.sqrt(entry.upperAtmoDensityKgM3 / entry.noseRadiusM) * entry.entryVelocityMs ** 3
        : 0;
      const entryHeatLoadMJm2 = peakHeatFluxWm2 * entry.entryDurationSec * 0.2 / 1e6;
      const requiredHeatCapacityMJ = entryHeatLoadMJm2 * forebodyAreaM2;
      const needsHeatShield = entry.upperAtmoDensityKgM3 > 0 && entry.entryVelocityMs > 2500;
      const heatProtectionReady = !needsHeatShield
        || (heatShieldAreaM2 >= forebodyAreaM2 * 0.95 && heatCapacityMJ >= requiredHeatCapacityMJ);
      const fairingCount = parts.filter(({ part }) => part.jettisonable).length;
      const parachutes = parts.filter(({ part }) => part.parachute);
      const parachuteData = parachutes.map(({ placement, part }) => ({
        placement,
        part,
        areaM2: placement.canopyAreaM2 || part.dragAreaM2,
        dragCoefficient: placement.dragCoefficient || part.dragCoefficient || 1.5,
        maxDeploymentSpeedMs: placement.maxDeploymentSpeedMs || part.maxDeploymentMs,
        material: parachuteMaterial(placement)
      }));
      const dragAreaM2 = parachuteData.reduce((total, chute) => total + chute.areaM2, 0);
      const dragCoefficient = dragAreaM2
        ? parachuteData.reduce((total, chute) => total + chute.areaM2 * chute.dragCoefficient, 0) / dragAreaM2
        : 1;
      const fairingCanSeparate = fairingCount === 0 || parts.some(({ part }) => part.separationCharge);
      const atmosphereDensity = entry.surfaceDensityKgM3;
      const retroDeltaVMs = deltaVKms * 1000;
      const testDynamicPressurePa = 0.5 * entry.testAirDensityKgM3 * entry.testAirSpeedMs ** 2;
      const testCanopyLoads = parachuteData.map((chute) => {
        const dragLoadKN = testDynamicPressurePa * chute.dragCoefficient * chute.areaM2
          * CANOPY_OPENING_SHOCK_FACTOR / 1000;
        const fabricCapacityKN = chute.material.workingStrengthKNm2 * chute.areaM2 * CANOPY_FABRIC_AREA_RATIO;
        const lineCapacityKN = chute.placement.lineStrengthKN || chute.part.lineStrengthKN;
        return {
          dragLoadKN,
          fabricCapacityKN,
          lineCapacityKN,
          deploymentWithinLimit: entry.testAirSpeedMs <= chute.maxDeploymentSpeedMs,
          passes: dragLoadKN <= fabricCapacityKN
            && dragLoadKN <= lineCapacityKN
            && entry.testAirSpeedMs <= chute.maxDeploymentSpeedMs
        };
      });
      const testCanopyLoadKN = testCanopyLoads.reduce((total, chute) => total + chute.dragLoadKN, 0);
      const testFabricCapacityKN = testCanopyLoads.reduce((total, chute) => total + chute.fabricCapacityKN, 0);
      const testLineCapacityKN = testCanopyLoads.reduce((total, chute) => total + chute.lineCapacityKN, 0);
      const canopyFailureCount = testCanopyLoads.filter((chute) => !chute.passes).length;
      const testBodyDragN = testDynamicPressurePa * 0.8 * forebodyAreaM2;
      const atmosphericTestGLoad = (testBodyDragN + testCanopyLoadKN * 1000) / (wetMassKg * STANDARD_GRAVITY);
      const canopyTestPass = canopyFailureCount === 0;
      const gLoadTestPass = atmosphericTestGLoad <= entry.vehicleGLimit;
      const atmosphericTestPass = canopyTestPass && gLoadTestPass;
      const dragTerminalMs = atmosphereDensity > 0
        ? Math.sqrt(2 * wetMassKg * entry.surfaceGravityMs2 / (atmosphereDensity * dragCoefficient * (dragAreaM2 || forebodyAreaM2)))
        : entry.entryVelocityMs;
      const bodyTerminalMs = atmosphereDensity > 0
        ? Math.sqrt(2 * wetMassKg * entry.surfaceGravityMs2 / (atmosphereDensity * forebodyAreaM2))
        : entry.entryVelocityMs;
      const parachuteCanDeploy = dragAreaM2 > 0
        && fairingCanSeparate
        && entry.upperAtmoDensityKgM3 > 0
        && bodyTerminalMs <= Math.min(...parachuteData.map((chute) => chute.maxDeploymentSpeedMs || 0));
      const landingSpeedMs = Math.max(0, (parachuteCanDeploy ? dragTerminalMs : entry.entryVelocityMs) - retroDeltaVMs);
      const impactLimitMs = Math.max(0, ...parts.map(({ part }) => part.impactLimitMs || 0));
      const atmosphericDeceleration = atmosphereDensity > 0 && bodyTerminalMs < entry.entryVelocityMs;
      const decelerationReady = (parachuteCanDeploy && atmosphericDeceleration)
        || retroDeltaVMs >= Math.max(0, entry.entryVelocityMs - impactLimitMs);
      const landingReady = impactLimitMs > 0 && landingSpeedMs <= impactLimitMs;
      const entryReady = heatProtectionReady && decelerationReady && landingReady;
      const storageGb = sum('storageGb');
      const hasComputer = parts.some(({ part }) => part.id === 'computer');
      const hasGyro = parts.some(({ part }) => part.id === 'gyro');
      const hasStarTracker = parts.some(({ part }) => part.id === 'star-tracker');
      const hasGps = parts.some(({ part }) => part.id === 'gps');
      const hasSunSensor = parts.some(({ part }) => part.id === 'sun-sensor');
      const navSensors = [hasGyro, hasStarTracker, hasGps, hasSunSensor].filter(Boolean).length;
      const navigation = !hasComputer || navSensors === 0
        ? 'NO ONBOARD NAVIGATION'
        : hasGyro && (hasStarTracker || hasGps)
          ? 'INERTIAL + ABSOLUTE REFERENCE'
          : 'PARTIAL / SENSOR-LIMITED';
      const commsCount = parts.filter(({ part }) => part.id === 'antenna').length;
      const surveyMeasurements = [...new Set(parts.flatMap(({ part }) => part.surveyMeasures || []))];
      const connectedParts = disconnectedPlacements();
      const fuelMismatches = engines.filter(({ placement, part }) => {
        const fuelType = placement.fuelType || part.fuelType;
        return !fuelStocks[fuelType] || fuelStocks[fuelType].loadedKg === 0;
      }).length;
      const attitude = parts.some(({ part }) => part.id === 'reaction-wheel')
        ? 'REACTION-WHEEL CONTROL'
        : activeEngines.length > 0
          ? 'THRUSTER-ONLY CONTROL'
          : 'NO ACTIVE ATTITUDE ACTUATOR';
      const collisions = placements.filter((placement) => !placementIsValid(placement)).length;
      return {
        hullMassKg, equipmentMassKg, dryMassKg, payloadMassKg, propellantKg, wetMassKg,
        componentLoadW, generatedPowerW, powerMarginW, batteryWh, absorbedHeatW, wasteHeatW,
        radiatorAreaM2, equilibriumK, totalThrustN, combinedThrustN, thrustVectorN, torqueNm,
        propulsionPowerW, accelerationMs2, deltaVKms, illuminatedPanelAreaM2,
        storageGb, hasComputer, navigation, commsCount, surveyMeasurements, attitude, collisions, panelAreaM2,
        tankCapacityKg, loadedPropellantKg, batteryRuntimeHours, fuelStocks, fuelMismatches,
        internalVolumeM3, hullVolumeM3, centerOfMass, momentsOfInertia,
        heatShieldAreaM2, heatCapacityMJ, peakHeatFluxWm2, entryHeatLoadMJm2,
        requiredHeatCapacityMJ, needsHeatShield, heatProtectionReady, dragAreaM2,
        dragTerminalMs, parachuteCanDeploy, landingSpeedMs, impactLimitMs,
        decelerationReady, landingReady, entryReady, fairingCount, fairingCanSeparate,
        testDynamicPressureKPa: testDynamicPressurePa / 1000,
        testCanopyLoadKN, testFabricCapacityKN, testLineCapacityKN,
        canopyFailureCount, atmosphericTestGLoad, atmosphericTestPass, canopyTestPass, gLoadTestPass,
        disconnectedCount: connectedParts.length
      };
    }

    function formatNumber(value, digits = 1) {
      return Number.isFinite(value) ? value.toLocaleString(undefined, { maximumFractionDigits: digits }) : 'N/A';
    }

    function reportRow(label, value, tone = '') {
      const row = doc.createElement('div');
      row.className = 'sb-report-row';
      const key = doc.createElement('span');
      key.className = 'sb-report-label';
      key.textContent = label;
      const result = doc.createElement('span');
      result.className = `sb-report-value${tone ? ` ${tone}` : ''}`;
      result.textContent = value;
      row.append(key, result);
      engineering.appendChild(row);
    }

    function refreshEngineering() {
      const data = currentEngineering();
      engineering.textContent = '';
      reportRow('Hull structural mass', `${formatNumber(data.hullMassKg)} kg`);
      reportRow('Dry / wet mass', `${formatNumber(data.dryMassKg + data.payloadMassKg)} / ${formatNumber(data.wetMassKg)} kg`);
      reportRow('Hull volume occupied', `${formatNumber(data.internalVolumeM3, 3)} / ${formatNumber(data.hullVolumeM3, 3)} m³`);
      reportRow('Center of mass (X/Y/Z)', `${data.centerOfMass.map((value) => `${formatNumber(value, 3)} m`).join(' / ')}`);
      reportRow('Rotational inertia (X/Y/Z)', `${data.momentsOfInertia.map((value) => `${formatNumber(value, 2)} kg·m²`).join(' / ')}`);
      const fuelSummary = FUEL_TYPES
        .filter((fuel) => data.fuelStocks[fuel.id].capacityKg || data.fuelStocks[fuel.id].loadedKg)
        .map((fuel) => `${fuel.name}: ${formatNumber(data.fuelStocks[fuel.id].loadedKg)} / ${formatNumber(data.fuelStocks[fuel.id].capacityKg)} kg`)
        .join(' | ') || 'No fuel tanks installed';
      reportRow('Fuel by type (loaded / capacity)', fuelSummary, data.fuelMismatches ? 'warn' : '');
      reportRow('Air-speed test setpoint', `${formatNumber(state.design.mission.testAirSpeedMs)} m/s @ ${formatNumber(state.design.mission.testAirDensityKgM3, 3)} kg/m³; q = ${formatNumber(data.testDynamicPressureKPa, 2)} kPa`);
      reportRow('Canopy opening / fabric capacity', data.dragAreaM2
        ? `${formatNumber(data.testCanopyLoadKN, 1)} / ${formatNumber(data.testFabricCapacityKN, 1)} kN fabric; ${formatNumber(data.testLineCapacityKN, 1)} kN lines; ${data.canopyFailureCount} failed`
        : 'No canopy installed; airframe drag only',
      data.canopyTestPass ? (data.dragAreaM2 ? 'good' : 'warn') : 'bad');
      reportRow('Vehicle G-load / limit', `${formatNumber(data.atmosphericTestGLoad, 2)} / ${formatNumber(state.design.mission.vehicleGLimit, 1)} g`, data.gLoadTestPass ? 'good' : 'bad');
      reportRow('Air-speed / G-load test', data.atmosphericTestPass ? 'PASS' : 'FAIL — reduce speed/load or strengthen the system', data.atmosphericTestPass ? 'good' : 'bad');
      reportRow('Solar generation / load', `${formatNumber(data.generatedPowerW)} / ${formatNumber(data.componentLoadW)} W`, data.powerMarginW >= 0 ? 'good' : 'warn');
      reportRow('Solar array illuminated / installed (+Y sunlight)', `${formatNumber(data.illuminatedPanelAreaM2, 3)} / ${formatNumber(data.panelAreaM2, 3)} m²`);
      reportRow('Power margin / battery', `${formatNumber(data.powerMarginW)} W / ${formatNumber(data.batteryWh)} Wh`, data.powerMarginW >= 0 ? 'good' : 'warn');
      reportRow('Battery-only runtime', data.batteryWh ? (data.powerMarginW < 0 ? `~${formatNumber(data.batteryRuntimeHours)} h at this deficit` : 'Not discharging') : 'No battery installed', data.powerMarginW < 0 && data.batteryWh ? 'warn' : '');
      reportRow('Estimated skin temperature', `${formatNumber(data.equilibriumK, 0)} K (${formatNumber(data.equilibriumK - 273.15, 0)} °C)`, data.equilibriumK >= 220 && data.equilibriumK <= 350 ? 'good' : 'warn');
      reportRow('Thermal balance', `${formatNumber(data.absorbedHeatW + data.wasteHeatW)} W in / ${formatNumber(data.radiatorAreaM2)} m² radiating`);
      reportRow('Navigation', data.navigation, data.navigation === 'INERTIAL + ABSOLUTE REFERENCE' ? 'good' : 'warn');
      reportRow('Communications antennae', `${data.commsCount} installed`, data.commsCount ? 'good' : 'warn');
      reportRow('Planet survey instruments', data.surveyMeasurements.join(', ') || 'No remote survey sensors installed', data.surveyMeasurements.length ? 'good' : 'warn');
      reportRow('Attitude control', data.attitude, data.attitude === 'NO ACTIVE ATTITUDE ACTUATOR' ? 'warn' : 'good');
      reportRow('Installed / combined thrust', `${formatNumber(data.totalThrustN)} / ${formatNumber(data.combinedThrustN)} N`, data.combinedThrustN ? 'good' : 'warn');
      reportRow('Body thrust vector (X/Y/Z)', `${data.thrustVectorN.map((value) => `${formatNumber(value, 2)} N`).join(' / ')}`);
      reportRow('Acceleration / thrust torque', `${formatNumber(data.accelerationMs2, 3)} m/s² / ${formatNumber(data.torqueNm, 2)} N·m`);
      reportRow('Propulsion electrical load', `${formatNumber(data.propulsionPowerW)} W`);
      reportRow('Ideal total Δv', `${formatNumber(data.deltaVKms, 3)} km/s (rocket equation)`);
      reportRow('Entry peak heat flux', `${formatNumber(data.peakHeatFluxWm2 / 1e6, 2)} MW/m²`);
      reportRow('Heat shield capacity / required', `${formatNumber(data.heatCapacityMJ)} / ${formatNumber(data.requiredHeatCapacityMJ)} MJ; ${formatNumber(data.heatShieldAreaM2, 2)} / ${formatNumber(state.design.hull.x * state.design.hull.y, 2)} m² coverage`, data.heatProtectionReady ? 'good' : 'bad');
      reportRow('Surface descent / safe impact', `${formatNumber(data.landingSpeedMs, 1)} / ${formatNumber(data.impactLimitMs, 1)} m/s`, data.landingReady ? 'good' : 'bad');
      reportRow('Parachute / fairing separation', data.parachuteCanDeploy ? 'DEPLOYMENT PATH AVAILABLE' : data.fairingCount && !data.fairingCanSeparate ? 'BLOCKED — ADD SEPARATION SYSTEM' : data.dragAreaM2 ? 'CANNOT DEPLOY AT ENTRY CONDITIONS' : 'NO PARACHUTE INSTALLED', data.parachuteCanDeploy ? 'good' : 'warn');
      reportRow('Entry and landing assessment', data.entryReady ? 'READY WITH CURRENT ESTIMATES' : 'NOT READY — ADD TPS, DECELERATION, AND LANDING HARDWARE', data.entryReady ? 'good' : 'bad');
      reportRow('Payload fairings', `${data.fairingCount} installed; fairings are not heat shields`);
      reportRow('Onboard storage', `${formatNumber(data.storageGb)} GB`);
      reportRow('Mechanical connections', `${state.design.placements.length - data.disconnectedCount} connected / ${data.disconnectedCount} disconnected`, data.disconnectedCount ? 'bad' : 'good');
      reportRow('Placement errors', String(data.collisions), data.collisions ? 'bad' : 'good');
      const disclaimer = doc.createElement('div');
      disclaimer.className = 'sb-muted';
      disclaimer.textContent = `Air test uses dynamic pressure with a ${CANOPY_OPENING_SHOCK_FACTOR}× opening-load factor; fabric ratings include simplified seam efficiency. Hull mass, entry heating, parachute inflation, and G-loads are screening estimates, not a structural qualification or trajectory analysis. Fairings do not replace heat shields.`;
      engineering.appendChild(disclaimer);
    }

    function refreshInspector() {
      inspector.textContent = '';
      const placement = state.design.placements.find((item) => item.id === state.selectedId);
      if (!placement) {
        const empty = doc.createElement('div');
        empty.className = 'sb-inspector-empty';
        empty.textContent = 'Select hardware in the 3D view or assembly list. XYZ are metres; yaw, pitch, and roll are degrees.';
        inspector.appendChild(empty);
        return;
      }
      const part = partFor(placement);
      if (!part) return;
      const caption = doc.createElement('div');
      caption.className = 'sb-muted';
      const instanceScale = componentSizeScale(placement, part);
      caption.textContent = `${part.name} // ${part.dimensions.map((value) => `${formatNumber(value * instanceScale, 2)} m`).join(' × ')} // ${formatNumber(partMass(placement, part), 2)} kg${part.thrustN ? ` // ${formatNumber(partThrust(placement, part), 2)} N / ${formatNumber(part.ispS)} s` : ''}`;
      inspector.appendChild(caption);
      const fields = doc.createElement('div');
      fields.className = 'sb-inspector-grid';
      ['x', 'y', 'z'].forEach((axis) => {
        makeField(fields, `${axis.toUpperCase()} (m)`, placement[axis], 0.05, -20, 20, (value) => {
          updatePlacement(placement, { [axis]: value });
        });
      });
      ['yaw', 'pitch', 'roll'].forEach((axis) => {
        makeField(fields, `${axis.toUpperCase()} (deg)`, placement[axis] * 180 / Math.PI, 5, -360, 360, (value) => {
          updatePlacement(placement, { [axis]: value * Math.PI / 180 });
        });
      });
      inspector.appendChild(fields);
      const connectionPanel = doc.createElement('div');
      connectionPanel.className = 'sb-inspector-grid';
      const mountOptions = [['hull', 'HULL / PRIMARY BUS'], ['none', 'UNATTACHED']];
      state.design.placements.forEach((other) => {
        if (other.id === placement.id) return;
        const otherPart = partFor(other);
        mountOptions.push([other.id, otherPart ? otherPart.name : 'Component']);
      });
      makeSelectField(connectionPanel, 'MECHANICAL MOUNT', placement.parentId || 'hull', mountOptions, (parentId) => {
        placement.parentId = parentId;
        refreshEngineering();
        draw();
        setStatus(disconnectedPlacements().length ? 'CONNECTION WARNING: assembly contains disconnected or cyclic components.' : 'Mechanical mount connection updated.', disconnectedPlacements().length > 0);
      });
      inspector.appendChild(connectionPanel);
      if (part.fuelTank) {
        const fuelOptions = FUEL_TYPES.map((fuel) => [fuel.id, fuel.name]);
        makeSelectField(connectionPanel, 'TANK FUEL TYPE', placement.fuelType || 'MONOPROPELLANT', fuelOptions, (fuelType) => {
          placement.fuelType = fuelType;
          placement.loadedKg = Math.min(placement.loadedKg || 0, tankCapacity(fuelType));
          refresh();
        });
        makeField(connectionPanel, `FUEL LOAD (kg; max ${tankCapacity(placement.fuelType)} kg)`, placement.loadedKg || 0, 0.1, 0, tankCapacity(placement.fuelType), (value) => {
          placement.loadedKg = value;
          refreshEngineering();
        });
      }
      if (part.thrustN) {
        makeField(connectionPanel, 'ENGINE SIZE SCALE', placement.sizeScale || 1, 0.1, 0.5, 3, (value) => {
          updatePlacement(placement, { sizeScale: value });
        });
        makeField(connectionPanel, 'RATED THRUST (N)', partThrust(placement, part), Math.max(0.01, part.thrustN / 100), Math.max(0.001, part.thrustN * 0.1), part.thrustN * 10, (value) => {
          updatePlacement(placement, { ratedThrustN: value });
        });
        const fuelNote = doc.createElement('div');
        fuelNote.className = 'sb-inspector-note';
        fuelNote.textContent = `Fuel: ${FUEL_TYPES.find((fuel) => fuel.id === (placement.fuelType || part.fuelType))?.name || 'compatible propellant'}. Size changes mass, envelope, and power; adjust rated thrust separately.`;
        connectionPanel.appendChild(fuelNote);
      }
      if (part.parachute) {
        makeField(connectionPanel, 'CANOPY PROJECTED AREA (m²)', placement.canopyAreaM2, 1, 1, 1000, (value) => {
          updatePlacement(placement, { canopyAreaM2: value });
        });
        makeSelectField(connectionPanel, 'CANOPY MATERIAL', placement.parachuteMaterialId, PARACHUTE_MATERIALS.map((material) => [
          material.id,
          `${material.name} (${material.workingStrengthKNm2} kN/m², ${material.massKgM2} kg/m²)`
        ]), (parachuteMaterialId) => {
          placement.parachuteMaterialId = parachuteMaterialId;
          refresh();
        });
        makeField(connectionPanel, 'SUSPENSION LINE RATING (kN)', placement.lineStrengthKN, 10, 1, 10000, (value) => {
          placement.lineStrengthKN = value;
          refreshEngineering();
        });
        makeField(connectionPanel, 'DRAG COEFFICIENT', placement.dragCoefficient, 0.05, 0.1, 3, (value) => {
          placement.dragCoefficient = value;
          refreshEngineering();
        });
        makeField(connectionPanel, 'MAX DEPLOYMENT SPEED (m/s)', placement.maxDeploymentSpeedMs, 5, 1, 30000, (value) => {
          placement.maxDeploymentSpeedMs = value;
          refreshEngineering();
        });
        const materialNote = doc.createElement('div');
        materialNote.className = 'sb-inspector-note';
        materialNote.textContent = `Fabric adds mass and rated load capacity. Area sets drag; material and line ratings are checked against the selected airspeed.`;
        connectionPanel.appendChild(materialNote);
      }
      const buttons = doc.createElement('div');
      buttons.className = 'sb-top';
      buttons.style.marginTop = '5px';
      const centerButton = makeButton('CENTER');
      centerButton.classList.add('sb-small');
      centerButton.addEventListener('click', () => {
        updatePlacement(placement, {
          x: 0,
          y: 0,
          z: part.external
            ? (part.mount === 'bottom' ? -1 : 1) * (state.design.hull.z / 2 + partDimensions(placement)[2] / 2 + 0.03)
            : 0
        });
      });
      const removeButton = makeButton('REMOVE');
      removeButton.classList.add('sb-small');
      removeButton.addEventListener('click', () => {
        state.design.placements = state.design.placements.filter((item) => item.id !== placement.id);
        state.selectedId = null;
        refresh();
        setStatus(`${part.name} removed.`);
      });
      buttons.append(centerButton, removeButton);
      inspector.appendChild(buttons);
    }

    function refreshPartsList() {
      const existing = root.querySelector('.sb-components-panel');
      if (existing) existing.remove();
      const panel = makePanel(`ASSEMBLY (${state.design.placements.length} COMPONENTS)`);
      panel.classList.add('sb-components-panel');
      const list = doc.createElement('div');
      list.className = 'sb-list';
      state.design.placements.forEach((placement) => {
        const part = partFor(placement);
        const row = doc.createElement('div');
        row.className = 'sb-list-row';
        if (!placementIsValid(placement)) row.classList.add('invalid');
        const select = makeButton(part ? part.name : 'Unknown part');
        select.classList.add('sb-small', 'sb-list-name');
        if (placement.id === state.selectedId) select.classList.add('active');
        select.addEventListener('click', () => {
          state.selectedId = placement.id;
          refreshInspector();
          draw();
          root.focus();
        });
        const remove = makeButton('×');
        remove.classList.add('sb-small');
        remove.setAttribute('aria-label', `Remove ${part ? part.name : 'component'}`);
        remove.addEventListener('click', () => {
          state.design.placements = state.design.placements.filter((item) => item.id !== placement.id);
          if (state.selectedId === placement.id) state.selectedId = null;
          refresh();
          setStatus(`${part ? part.name : 'Component'} removed.`);
        });
        row.append(select, remove);
        list.appendChild(row);
      });
      if (!state.design.placements.length) {
        const empty = doc.createElement('div');
        empty.className = 'sb-muted';
        empty.textContent = 'No components placed. Add hardware from the library.';
        list.appendChild(empty);
      }
      panel.appendChild(list);
      const index = sidebar.querySelector('.sb-engineering-panel');
      sidebar.insertBefore(panel, index || null);
    }

    function refreshSavedList() {
      savedList.textContent = '';
      if (!savedDesigns.length) {
        const empty = doc.createElement('div');
        empty.className = 'sb-muted';
        empty.textContent = 'No saved designs in this browser.';
        savedList.appendChild(empty);
        return;
      }
      savedDesigns.forEach((design) => {
        const row = doc.createElement('div');
        row.className = 'sb-list-row';
        const load = makeButton(`${design.name} // ${design.kind}`);
        load.classList.add('sb-small', 'sb-list-name');
        load.addEventListener('click', () => loadDesign(design));
        const remove = makeButton('×');
        remove.classList.add('sb-small');
        remove.setAttribute('aria-label', `Delete ${design.name}`);
        remove.addEventListener('click', () => {
          if (!global.confirm(`Delete design "${design.name}"?`)) return;
          const next = savedDesigns.filter((item) => item.id !== design.id);
          if (persist(next)) setStatus(`Deleted ${design.name}.`);
        });
        row.append(load, remove);
        savedList.appendChild(row);
      });
    }

    function refresh() {
      nameInput.value = state.design.name;
      kindSelect.value = state.design.kind;
      Object.keys(hullInputs).forEach((axis) => {
        hullInputs[axis].value = String(state.design.hull[axis]);
        hullInputs[axis]._lastValidValue = hullInputs[axis].value;
      });
      fluxInput.value = String(state.design.stellarFluxWm2);
      fluxInput._lastValidValue = fluxInput.value;
      Object.keys(missionInputs).forEach((key) => {
        missionInputs[key].value = String(state.design.mission[key]);
        missionInputs[key]._lastValidValue = missionInputs[key].value;
      });
      refreshInspector();
      refreshEngineering();
      refreshPartsList();
      draw();
    }

    function warnInvalidPlacement() {
      const data = currentEngineering();
      const disconnected = disconnectedPlacements().length;
      if (data.collisions) setStatus(`${data.collisions} component placement error(s): resolve overlaps or move internal parts inside the hull.`, true);
      else if (disconnected) setStatus(`${disconnected} component(s) are disconnected from the assembly.`, true);
      else setStatus('Geometry updated.');
    }

    function renderLibrary() {
      let activeGroup = '';
      PARTS.forEach((part) => {
        if (part.group !== activeGroup) {
          activeGroup = part.group;
          const separator = doc.createElement('div');
          separator.className = 'sb-muted';
          separator.style.gridColumn = '1 / -1';
          separator.style.marginTop = '4px';
          separator.textContent = activeGroup;
          library.appendChild(separator);
        }
        const button = makeButton(`+ ${part.name}`);
        button.classList.add('sb-part');
        const fuelDetail = part.fuelType ? `; fuel ${FUEL_TYPES.find((fuel) => fuel.id === part.fuelType)?.name}` : '';
        const engineDetail = part.thrustN ? `; ${part.thrustN} N; Isp ${part.ispS} s` : '';
        const thermalDetail = part.heatCapacityMJm2 ? `; shield ${part.heatCapacityMJm2} MJ/m²` : '';
        const parachuteDetail = part.parachute
          ? `; ${part.dragAreaM2} m² default area; ${part.lineStrengthKN} kN lines; ${part.maxDeploymentMs} m/s deployment limit`
          : '';
        button.title = `${part.dimensions.join(' × ')} m; ${part.massKg} kg${engineDetail}${fuelDetail}${thermalDetail}${parachuteDetail}`;
        button.addEventListener('click', () => addPart(part));
        library.appendChild(button);
      });
    }

    function getViewport() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.max(1, global.devicePixelRatio || 1);
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const extents = [state.design.hull.x, state.design.hull.y, state.design.hull.z];
      state.design.placements.forEach((placement) => {
        const dims = partDimensions(placement);
        extents.push(Math.abs(placement.x) * 2 + dims[0], Math.abs(placement.y) * 2 + dims[1], Math.abs(placement.z) * 2 + dims[2]);
      });
      const span = Math.max(...extents, 1);
      const scale = Math.min(width, height) * 0.65 / span * state.cameraZoom;
      return { ctx, width, height, centerX: width / 2, centerY: height / 2 + 8, scale };
    }

    function project(x, y, z, view) {
      const yaw = state.cameraYaw;
      const elevation = state.cameraElevation;
      const rotatedX = x * Math.cos(yaw) - y * Math.sin(yaw);
      const rotatedY = x * Math.sin(yaw) + y * Math.cos(yaw);
      return {
        x: view.centerX + rotatedX * view.scale,
        y: view.centerY - (rotatedY * Math.cos(elevation) + z * Math.sin(elevation)) * view.scale,
        depth: rotatedY * Math.sin(elevation) - z * Math.cos(elevation)
      };
    }

    function cubeVertices(placement, part) {
      const sizeScale = componentSizeScale(placement, part);
      const [dx, dy, dz] = part.dimensions.map((dimension) => dimension * sizeScale);
      const rotation = rotationMatrix(placement);
      return [
        [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
      ].map(([sx, sy, sz]) => {
        const local = [sx * dx / 2, sy * dy / 2, sz * dz / 2];
        return {
          x: placement.x + rotation[0].reduce((total, factor, axis) => total + factor * local[axis], 0),
          y: placement.y + rotation[1].reduce((total, factor, axis) => total + factor * local[axis], 0),
          z: placement.z + rotation[2].reduce((total, factor, axis) => total + factor * local[axis], 0)
        };
      });
    }

    function drawCube(ctx, placement, part, view, hull = false) {
      const invalid = !hull && !placementIsValid(placement);
      const vertices = cubeVertices(placement, part).map((vertex) => project(vertex.x, vertex.y, vertex.z, view));
      const faces = [
        [0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1],
        [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]
      ];
      const orderedFaces = faces.map((face, index) => ({
        face,
        index,
        depth: face.reduce((total, vertexIndex) => total + vertices[vertexIndex].depth, 0) / 4
      })).sort((a, b) => b.depth - a.depth);
      orderedFaces.forEach(({ face, index }) => {
        ctx.beginPath();
        face.forEach((vertexIndex, pointIndex) => {
          const vertex = vertices[vertexIndex];
          if (pointIndex === 0) ctx.moveTo(vertex.x, vertex.y);
          else ctx.lineTo(vertex.x, vertex.y);
        });
        ctx.closePath();
        if (hull) {
          ctx.fillStyle = 'rgba(92,225,230,0.035)';
          ctx.strokeStyle = 'rgba(92,225,230,0.55)';
          ctx.setLineDash([4, 4]);
        } else {
          const shade = [0.62, 1, 0.78, 0.52, 0.72, 0.6][index];
          ctx.fillStyle = invalid ? `rgba(255,45,45,${shade})` : colorWithAlpha(part.color, shade);
          ctx.strokeStyle = invalid ? '#ff3333' : placement.id === state.selectedId ? '#ffffff' : '#101820';
          ctx.setLineDash(placement.id === state.selectedId ? [3, 2] : []);
        }
        ctx.lineWidth = placement.id === state.selectedId ? 1.6 : 1;
        ctx.fill();
        ctx.stroke();
      });
      ctx.setLineDash([]);
      if (!hull) {
        const center = project(placement.x, placement.y, placement.z, view);
        ctx.font = '9px Courier New, monospace';
        ctx.fillStyle = invalid ? '#ff5555' : '#fff';
        ctx.textAlign = 'center';
        ctx.fillText(part.name, center.x, center.y - view.scale * part.dimensions[2] * 0.65 - 4);
      }
      return vertices;
    }

    function colorWithAlpha(color, alpha) {
      const match = /^#([0-9a-f]{6})$/i.exec(color);
      if (!match) return `rgba(150,190,210,${alpha})`;
      const value = Number.parseInt(match[1], 16);
      return `rgba(${(value >> 16) & 255},${(value >> 8) & 255},${value & 255},${alpha})`;
    }

    function draw() {
      const view = getViewport();
      if (!view) return;
      const { ctx, width, height } = view;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#020608';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(100,160,170,0.12)';
      ctx.lineWidth = 1;
      for (let index = -4; index <= 4; index += 1) {
        const a = project(index * 0.5, -2, -state.design.hull.z / 2 - 0.04, view);
        const b = project(index * 0.5, 2, -state.design.hull.z / 2 - 0.04, view);
        const c = project(-2, index * 0.5, -state.design.hull.z / 2 - 0.04, view);
        const d = project(2, index * 0.5, -state.design.hull.z / 2 - 0.04, view);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y);
        ctx.stroke();
      }
      drawConnections(view);
      const hullPlacement = { x: 0, y: 0, z: 0, yaw: 0, id: 'hull' };
      const hullPart = { dimensions: [state.design.hull.x, state.design.hull.y, state.design.hull.z], color: '#5ce1e6' };
      drawCube(ctx, hullPlacement, hullPart, view, true);
      const drawables = state.design.placements.map((placement) => {
        const part = partFor(placement);
        return part ? { placement, part, depth: project(placement.x, placement.y, placement.z, view).depth } : null;
      }).filter(Boolean).sort((a, b) => b.depth - a.depth);
      drawables.forEach(({ placement, part }) => drawCube(ctx, placement, part, view));
      ctx.textAlign = 'left';
      ctx.font = '10px Courier New, monospace';
      ctx.fillStyle = '#7f9da3';
      ctx.fillText(`HULL ${state.design.hull.x.toFixed(1)} × ${state.design.hull.y.toFixed(1)} × ${state.design.hull.z.toFixed(1)} m`, 8, height - 8);
      ctx.fillText(`FLUX ${formatNumber(state.design.stellarFluxWm2)} W/m²`, 8, 15);
    }

    function canvasPoint(event) {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }

    function hitTest(point) {
      const view = getViewport();
      if (!view) return null;
      let best = null;
      let bestDistance = 18;
      state.design.placements.forEach((placement) => {
        const part = partFor(placement);
        if (!part) return;
        const center = project(placement.x, placement.y, placement.z, view);
        const distance = Math.hypot(point.x - center.x, point.y - center.y);
        const tiedWithBest = Math.abs(distance - bestDistance) < 1e-6;
        if (distance < bestDistance || (tiedWithBest && placement.id === state.selectedId && best && best.id !== state.selectedId)) {
          best = placement;
          bestDistance = distance;
        }
      });
      return best;
    }

    function moveSelectedToPoint(placement, point) {
      const view = getViewport();
      if (!view) return;
      const screenX = (point.x - view.centerX) / view.scale;
      const screenY = -(point.y - view.centerY) / view.scale;
      const cosine = Math.cos(state.cameraYaw);
      const sine = Math.sin(state.cameraYaw);
      const elevationCosine = Math.max(0.1, Math.cos(state.cameraElevation));
      const rotatedY = (screenY - placement.z * Math.sin(state.cameraElevation)) / elevationCosine;
      placement.x = Math.round((screenX * cosine + rotatedY * sine) * 20) / 20;
      placement.y = Math.round((-screenX * sine + rotatedY * cosine) * 20) / 20;
      draw();
    }

    canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      root.focus();
      canvas.setPointerCapture(event.pointerId);
      const point = canvasPoint(event);
      const hit = hitTest(point);
      if (hit) {
        state.selectedId = hit.id;
        activeDrag = { pointerId: event.pointerId, last: point, placementId: hit.id, moved: false };
        refreshInspector();
        refreshPartsList();
      } else {
        activeDrag = { pointerId: event.pointerId, last: point, placementId: null, moved: false };
      }
      draw();
    });
    canvas.addEventListener('pointermove', (event) => {
      if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
      const point = canvasPoint(event);
      const dx = point.x - activeDrag.last.x;
      const dy = point.y - activeDrag.last.y;
      if (activeDrag.placementId) {
        activeDrag.moved = activeDrag.moved || Math.abs(dx) + Math.abs(dy) > 1;
        const placement = state.design.placements.find((item) => item.id === activeDrag.placementId);
        if (placement) moveSelectedToPoint(placement, point);
      } else {
        state.cameraYaw -= dx * 0.008;
        state.cameraElevation = Math.max(-1.25, Math.min(1.25, state.cameraElevation - dy * 0.006));
        draw();
      }
      activeDrag.last = point;
    });
    const endPointer = (event) => {
      if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
      const movedPlacement = Boolean(activeDrag.placementId && activeDrag.moved);
      activeDrag = null;
      if (movedPlacement) {
        refresh();
        warnInvalidPlacement();
      }
    };
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      state.cameraZoom = Math.max(0.5, Math.min(2.5, state.cameraZoom * (event.deltaY < 0 ? 1.1 : 0.9)));
      draw();
    }, { passive: false });
    root.addEventListener('keydown', (event) => {
      const targetTag = event.target && event.target.tagName;
      if (targetTag && ['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes(targetTag)) return;
      const key = String(event.key || '').toLowerCase();
      const placement = state.design.placements.find((item) => item.id === state.selectedId);
      if (!placement || !['w', 'a', 's', 'd'].includes(key) || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      const step = event.shiftKey ? 0.25 : 0.05;
      const changes = {};
      if (event.shiftKey && key === 'w') changes.z = placement.z + step;
      else if (event.shiftKey && key === 's') changes.z = placement.z - step;
      else if (key === 'w') changes.y = placement.y + step;
      else if (key === 's') changes.y = placement.y - step;
      else if (key === 'a') changes.x = placement.x - step;
      else if (key === 'd') changes.x = placement.x + step;
      updatePlacement(placement, changes);
    });
    resetViewButton.addEventListener('click', () => {
      state.cameraYaw = 0.72;
      state.cameraElevation = 0.52;
      state.cameraZoom = 1;
      draw();
    });

    function clearDesign() {
      state.design = defaultDesign();
      state.selectedId = null;
      refresh();
    }

    function loadStarter() {
      state.design = defaultDesign();
      state.design.name = 'Surveyor-01';
      [
        'computer', 'battery', 'gyro', 'reaction-wheel', 'star-tracker',
        'gps', 'antenna', 'camera', 'temperature-sensor', 'solar-panel',
        'solar-panel', 'propellant-tank', 'monoprop-thruster', 'monoprop-thruster'
      ].forEach((id) => {
        const part = PART_BY_ID.get(id);
        if (!part) return;
        const location = findPlacement(part) || defaultPlacement(part);
        state.design.placements.push(createPartPlacement(part, location, part.fuelTank ? 4 : 0));
      });
      state.design.propellantLoadKg = 0;
      state.selectedId = state.design.placements[0] ? state.design.placements[0].id : null;
      refresh();
      if (currentEngineering().collisions) warnInvalidPlacement();
      else setStatus('Starter layout loaded. Reposition components and adjust the hull to tune the design.');
    }

    function loadPlanetSurveyPreset() {
      state.design = defaultDesign();
      state.design.name = 'Orbital Planet Surveyor';
      state.design.kind = 'SATELLITE';
      state.design.hull = { x: 0.7, y: 0.6, z: 0.5 };
      [
        'computer', 'battery', 'battery', 'gyro', 'reaction-wheel', 'star-tracker',
        'camera', 'spectrometer', 'thermal-imager', 'magnetometer',
        'radiation-detector', 'laser-altimeter', 'antenna',
        'solar-panel', 'solar-panel', 'solar-panel', 'propellant-tank',
        'monoprop-thruster', 'monoprop-thruster'
      ].forEach((id) => {
        const part = PART_BY_ID.get(id);
        if (!part) return;
        const location = findPlacement(part) || defaultPlacement(part);
        state.design.placements.push(createPartPlacement(part, location, part.fuelTank ? 4 : 0));
      });
      state.selectedId = state.design.placements[0] ? state.design.placements[0].id : null;
      refresh();
      if (currentEngineering().collisions) warnInvalidPlacement();
      else setStatus('Planet-survey satellite preset loaded with orbital imaging, composition, temperature, magnetic-field, radiation, and elevation instruments.');
    }

    function loadDesign(design) {
      state.design = JSON.parse(JSON.stringify(design));
      state.selectedId = null;
      refresh();
      const migration = design.legacy ? ' Legacy estimates from this older blueprint are retained until replaced with physical hardware.' : '';
      setStatus(`Loaded ${design.name}.${migration}`);
    }

    function persist(nextDesigns) {
      if (state.storageError) {
        setStatus('SAVE DISABLED: blueprint storage could not be read. Reopen this program after resolving browser storage.', true);
        return false;
      }
      try {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDesigns));
      } catch (error) {
        state.storageError = error;
        saveButton.disabled = true;
        setStatus(`SAVE FAILED: ${error.message || 'Could not write saved designs.'}`, true);
        return false;
      }
      savedDesigns = nextDesigns;
      refreshSavedList();
      return true;
    }

    function saveDesign() {
      state.design.name = nameInput.value.trim();
      state.design.kind = kindSelect.value;
      if (!state.design.name) {
        setStatus('BUILD ERROR: enter a design name.', true);
        nameInput.focus();
        return;
      }
      if (state.design.placements.some((placement) => !PART_BY_ID.has(placement.partId))) {
        setStatus('BUILD ERROR: design contains an unknown component.', true);
        return;
      }
      const engineeringState = currentEngineering();
      const disconnected = disconnectedPlacements().length;
      if (engineeringState.collisions || disconnected) {
        setStatus(`BUILD BLOCKED: resolve ${engineeringState.collisions} overlap/hull error(s) and ${disconnected} disconnected component(s) before saving.`, true);
        return;
      }
      state.design.savedAt = new Date().toISOString();
      const snapshot = JSON.parse(JSON.stringify(state.design));
      const existingIndex = savedDesigns.findIndex((item) => item.id === snapshot.id);
      const next = existingIndex >= 0
        ? savedDesigns.map((item) => item.id === snapshot.id ? snapshot : item)
        : [snapshot, ...savedDesigns];
      if (persist(next)) setStatus(`Saved ${snapshot.name}.`);
    }

    saveButton.addEventListener('click', saveDesign);
    newButton.addEventListener('click', () => {
      clearDesign();
      setStatus('Blank design ready.');
      nameInput.focus();
    });
    starterButton.addEventListener('click', loadStarter);
    surveyPresetButton.addEventListener('click', loadPlanetSurveyPreset);
    nameInput.addEventListener('input', () => { state.design.name = nameInput.value; });
    kindSelect.addEventListener('change', () => { state.design.kind = kindSelect.value; });
    renderLibrary();

    try {
      const stored = global.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (!Array.isArray(parsed)) throw new Error('Saved design data must be an array.');
        const normalized = parsed.map(normalizeDesign);
        if (normalized.some((item) => !item)) throw new Error('One or more saved designs are invalid.');
        savedDesigns = normalized;
      }
    } catch (error) {
      state.storageError = error;
      saveButton.disabled = true;
      setStatus(`STORAGE ERROR: ${error.message || 'Could not load saved designs.'}`, true);
    }
    refresh();
    refreshSavedList();
    if (!state.storageError) setStatus('Ready. Add parts, set fuel and mechanical mounts, then review the entry-survival estimate before saving.');

    if (typeof global.ResizeObserver === 'function') {
      resizeObserver = new global.ResizeObserver(() => draw());
      resizeObserver.observe(viewWrap);
    } else {
      global.addEventListener('resize', draw);
    }
    animationFrame = global.requestAnimationFrame(() => draw());

    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      else global.removeEventListener('resize', draw);
      if (animationFrame) global.cancelAnimationFrame(animationFrame);
      if (root.parentNode) root.parentNode.removeChild(root);
      if (style.parentNode) style.parentNode.removeChild(style);
    };
  }

  global.IDAIIProgramModules = global.IDAIIProgramModules || {};
  global.IDAIIProgramModules.satelliteBuilder = mountSatelliteBuilder;
})(window);
