(function registerSatelliteBuilder(global) {
  const MATERIALS = {
    aluminum: { name: 'Aluminum 6061-T6', density: 2700 },
    titanium: { name: 'Titanium alloy', density: 4430 },
    carbon: { name: 'Carbon-fiber composite', density: 1600 },
    steel: { name: 'Stainless steel', density: 8000 }
  };
  const FINISHES = {
    white: { name: 'Thermal white', reflectivity: 0.88, use: 'Rejects solar heat; keeps the bus cool.', color: '#dce4e8' },
    black: { name: 'Optical black', reflectivity: 0.05, use: 'Suppresses stray light around optical instruments.', color: '#252a30' },
    gold: { name: 'Gold thermal film', reflectivity: 0.62, use: 'Thermal insulation for exposed spacecraft surfaces.', color: '#bc9144' },
    aluminum: { name: 'Polished aluminum', reflectivity: 0.86, use: 'High solar reflectance and low heat absorption.', color: '#aeb8bf' },
    ceramic: { name: 'Ceramic coating', reflectivity: 0.35, use: 'Durable protective finish for harsh environments.', color: '#8a7770' }
  };

  function mountSatelliteBuilder(containerEl) {
    if (!containerEl) return () => {};

    const root = document.createElement('div');
    root.className = 'satellite-builder-root';
    root.innerHTML = `
      <style>
        .satellite-builder-root{height:100%;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(230px,30%);overflow:hidden;background:#050505;color:#fff;font:11px 'Courier New',monospace;user-select:text}
        .sb-stage{position:relative;min-width:0;min-height:0;display:flex;flex-direction:column;border-right:1px solid #fff}
        .sb-stage-head,.sb-sidebar-head{height:32px;min-height:32px;display:flex;align-items:center;justify-content:space-between;padding:0 9px;border-bottom:1px solid #fff;letter-spacing:.5px}
        .sb-stage-title{font-weight:bold}
        .sb-view-hint{color:#999;font-size:9px}
        .sb-viewport{position:relative;flex:1;min-height:0;background:#05070a}
        .sb-canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
        .sb-canvas:active{cursor:grabbing}
        .sb-empty{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;color:#aab2b8;pointer-events:none;line-height:1.7}
        .sb-status{height:27px;min-height:27px;border-top:1px solid #555;padding:6px 9px;color:#c7c7c7;font-size:10px;display:flex;justify-content:space-between;gap:8px}
        .sb-sidebar{min-height:0;display:flex;flex-direction:column;background:#080808}
        .sb-sidebar-head{font-weight:bold}
        .sb-sidebar-content{min-height:0;overflow:auto;padding:9px;display:flex;flex-direction:column;gap:10px}
        .sb-section{border:1px solid #666;padding:8px;display:flex;flex-direction:column;gap:8px}
        .sb-section-title{color:#ddd;font-weight:bold;font-size:10px;letter-spacing:.5px;border-bottom:1px solid #444;padding-bottom:5px}
        .sb-intro{color:#aaa;line-height:1.5;font-size:10px}
        .sb-field{display:flex;flex-direction:column;gap:3px}
        .sb-field label{color:#c6c6c6;font-size:10px}
        .sb-field select,.sb-field input[type=number]{width:100%;height:25px;padding:3px 6px;border:1px solid #aaa;background:#050505;color:#fff;font:11px 'Courier New',monospace}
        .sb-dimensions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
        .sb-dimensions .sb-field label{text-align:center}
        .sb-unit{color:#999;font-size:9px}
        .sb-slider-row{display:flex;align-items:center;gap:7px}
        .sb-slider-row input{min-width:0;flex:1;accent-color:#fff}
        .sb-reflectance{min-width:35px;text-align:right;color:#fff}
        .sb-help{color:#999;font-size:9px;line-height:1.45}
        .sb-actions{display:flex;gap:6px}
        .sb-button{min-height:28px;padding:5px 8px;border:1px solid #fff;background:#050505;color:#fff;font:10px 'Courier New',monospace;cursor:pointer}
        .sb-button:hover:not(:disabled){background:#fff;color:#000}
        .sb-button:disabled{opacity:.55;cursor:default}
        .sb-button-primary{background:#fff;color:#000;font-weight:bold}
        .sb-button-danger{border-color:#b66;color:#ffaaaa}
        .sb-button-danger:hover:not(:disabled){background:#b66;color:#000}
        .sb-metrics{display:grid;grid-template-columns:1fr auto;gap:5px;color:#aaa;font-size:10px}
        .sb-metrics strong{color:#fff;font-weight:normal;text-align:right}
        .sb-readonly{border-top:1px solid #444;padding-top:7px;color:#777;font-size:9px}
        .sb-sidebar fieldset{border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;min-width:0}
        .sb-sidebar fieldset:disabled{opacity:.48}
        @media(max-width:560px){.satellite-builder-root{grid-template-columns:minmax(0,1fr) 220px}.sb-view-hint{display:none}}
      </style>
      <section class="sb-stage" aria-label="3D spacecraft workspace">
        <div class="sb-stage-head"><span class="sb-stage-title">3D BUILD SPACE</span><span class="sb-view-hint">DRAG: ORBIT &nbsp; WHEEL: ZOOM</span></div>
        <div class="sb-viewport">
          <canvas class="sb-canvas" aria-label="Interactive 3D spacecraft viewport"></canvas>
          <div class="sb-empty">No chassis in the build space.<br>Use <strong>&nbsp;ADD CHASSIS&nbsp;</strong> to begin.</div>
        </div>
        <div class="sb-status"><span class="sb-scene-state">EMPTY BUILD</span><span class="sb-camera-state">ORBIT VIEW</span></div>
      </section>
      <aside class="sb-sidebar" aria-label="Chassis settings">
        <div class="sb-sidebar-head">CHASSIS</div>
        <div class="sb-sidebar-content">
          <section class="sb-section">
            <div class="sb-section-title">BUILD</div>
            <p class="sb-intro">Create a spacecraft chassis, then adjust its overall form and surface properties.</p>
            <div class="sb-actions">
              <button type="button" class="sb-button sb-button-primary sb-add">+ ADD CHASSIS</button>
              <button type="button" class="sb-button sb-button-danger sb-remove" disabled>REMOVE</button>
            </div>
          </section>
          <fieldset class="sb-options" disabled>
            <section class="sb-section">
              <div class="sb-section-title">SHAPE &amp; SIZE</div>
              <div class="sb-field">
                <label for="sb-shape">Chassis shape</label>
                <select id="sb-shape" data-property="shape">
                  <option value="box">Cuboid</option>
                  <option value="cylinder">Cylinder</option>
                  <option value="sphere">Ellipsoid</option>
                </select>
              </div>
              <div class="sb-field">
                <label>Overall dimensions <span class="sb-unit">(metres)</span></label>
                <div class="sb-dimensions">
                  <div class="sb-field"><label for="sb-width">X / width</label><input id="sb-width" data-property="x" type="number" min="0.1" max="10" step="0.05" value="1.2"></div>
                  <div class="sb-field"><label for="sb-height">Y / height</label><input id="sb-height" data-property="y" type="number" min="0.1" max="10" step="0.05" value="0.8"></div>
                  <div class="sb-field"><label for="sb-depth">Z / depth</label><input id="sb-depth" data-property="z" type="number" min="0.1" max="10" step="0.05" value="0.8"></div>
                </div>
                <span class="sb-help">Cylinder uses X/Z for its radii; ellipsoid uses all three axes.</span>
              </div>
              <div class="sb-field">
                <label for="sb-thickness">Wall thickness <span class="sb-unit">(mm)</span></label>
                <input id="sb-thickness" data-property="thicknessMm" type="number" min="0.5" max="25" step="0.5" value="2">
              </div>
            </section>
            <section class="sb-section">
              <div class="sb-section-title">CHASSIS MATERIAL</div>
              <div class="sb-field">
                <label for="sb-material">Base material</label>
                <select id="sb-material" data-property="material">
                  <option value="aluminum">Aluminum 6061-T6</option>
                  <option value="titanium">Titanium alloy</option>
                  <option value="carbon">Carbon-fiber composite</option>
                  <option value="steel">Stainless steel</option>
                </select>
              </div>
              <span class="sb-help sb-material-help"></span>
            </section>
            <section class="sb-section">
              <div class="sb-section-title">PAINT &amp; REFLECTIVITY</div>
              <div class="sb-field">
                <label for="sb-finish">Surface finish</label>
                <select id="sb-finish" data-property="finish">
                  <option value="white">Thermal white</option>
                  <option value="black">Optical black</option>
                  <option value="gold">Gold thermal film</option>
                  <option value="aluminum">Polished aluminum</option>
                  <option value="ceramic">Ceramic coating</option>
                </select>
              </div>
              <div class="sb-field">
                <label for="sb-reflectivity">Solar reflectivity</label>
                <div class="sb-slider-row">
                  <input id="sb-reflectivity" data-property="reflectivity" type="range" min="0" max="1" step="0.01" value="0.88">
                  <span class="sb-reflectance">88%</span>
                </div>
                <span class="sb-help sb-finish-help"></span>
              </div>
            </section>
          </fieldset>
          <section class="sb-section">
            <div class="sb-section-title">ESTIMATES</div>
            <div class="sb-metrics"><span>Shell mass</span><strong class="sb-mass">—</strong><span>Surface finish</span><strong class="sb-finish-value">—</strong></div>
            <div class="sb-readonly">Internal structure options are not available yet.</div>
          </section>
        </div>
      </aside>
    `;
    containerEl.appendChild(root);

    const canvas = root.querySelector('.sb-canvas');
    const context = canvas.getContext('2d');
    if (!context) {
      root.remove();
      throw new Error('Satellite builder requires a 2D canvas context.');
    }

    const state = {
      chassis: false,
      shape: 'box',
      x: 1.2,
      y: 0.8,
      z: 0.8,
      thicknessMm: 2,
      material: 'aluminum',
      finish: 'white',
      reflectivity: FINISHES.white.reflectivity,
      yaw: -0.65,
      pitch: 0.42,
      zoom: 1,
      pointer: null,
      frame: 0
    };
    const options = root.querySelector('.sb-options');
    const emptyMessage = root.querySelector('.sb-empty');
    const sceneState = root.querySelector('.sb-scene-state');
    const cameraState = root.querySelector('.sb-camera-state');
    const massValue = root.querySelector('.sb-mass');
    const finishValue = root.querySelector('.sb-finish-value');
    const reflectanceValue = root.querySelector('.sb-reflectance');
    const finishHelp = root.querySelector('.sb-finish-help');
    const materialHelp = root.querySelector('.sb-material-help');
    const addButton = root.querySelector('.sb-add');
    const removeButton = root.querySelector('.sb-remove');
    const inputs = Array.from(root.querySelectorAll('[data-property]'));
    let disposed = false;

    function clamp(value, min, max) {
      return Math.min(max, Math.max(min, value));
    }

    function shellMassKg() {
      const t = state.thicknessMm / 1000;
      const x = state.x;
      const y = state.y;
      const z = state.z;
      let outer;
      let inner;
      if (state.shape === 'cylinder') {
        outer = Math.PI * (x / 2) * (z / 2) * y;
        inner = Math.PI * Math.max(0, x / 2 - t) * Math.max(0, z / 2 - t) * Math.max(0, y - 2 * t);
      } else if (state.shape === 'sphere') {
        outer = (4 / 3) * Math.PI * (x / 2) * (y / 2) * (z / 2);
        inner = (4 / 3) * Math.PI * Math.max(0, x / 2 - t) * Math.max(0, y / 2 - t) * Math.max(0, z / 2 - t);
      } else {
        outer = x * y * z;
        inner = Math.max(0, x - 2 * t) * Math.max(0, y - 2 * t) * Math.max(0, z - 2 * t);
      }
      return (outer - inner) * MATERIALS[state.material].density;
    }

    function updateSummary() {
      const finish = FINISHES[state.finish];
      reflectanceValue.textContent = `${Math.round(state.reflectivity * 100)}%`;
      finishHelp.textContent = finish.use;
      materialHelp.textContent = `Density: ${MATERIALS[state.material].density.toLocaleString()} kg/m³`;
      massValue.textContent = state.chassis ? `${shellMassKg().toFixed(2)} kg` : '—';
      finishValue.textContent = state.chassis ? finish.name : '—';
      sceneState.textContent = state.chassis ? `${state.shape.toUpperCase()} CHASSIS` : 'EMPTY BUILD';
      emptyMessage.hidden = state.chassis;
    }

    function transform(point) {
      const cosYaw = Math.cos(state.yaw);
      const sinYaw = Math.sin(state.yaw);
      const cosPitch = Math.cos(state.pitch);
      const sinPitch = Math.sin(state.pitch);
      const x = point[0] * cosYaw + point[2] * sinYaw;
      const z = -point[0] * sinYaw + point[2] * cosYaw;
      return [
        x,
        point[1] * cosPitch - z * sinPitch,
        point[1] * sinPitch + z * cosPitch
      ];
    }

    function project(point, width, height) {
      const cameraDistance = 6 / state.zoom;
      const cameraSpace = transform(point);
      const depth = cameraDistance - cameraSpace[2];
      const focalLength = 6;
      const scale = Math.min(width, height) * 0.4 * focalLength / Math.max(0.5, depth);
      return {
        x: width / 2 + cameraSpace[0] * scale,
        y: height / 2 + height * 0.04 - cameraSpace[1] * scale,
        z: cameraSpace[2],
        scale
      };
    }

    function makeMesh() {
      const rx = state.x / 2;
      const ry = state.y / 2;
      const rz = state.z / 2;
      if (state.shape === 'cylinder') {
        const segments = 36;
        const vertices = [];
        for (let ring = 0; ring < 2; ring += 1) {
          const y = ring === 0 ? -ry : ry;
          for (let i = 0; i < segments; i += 1) {
            const angle = (i / segments) * Math.PI * 2;
            vertices.push([rx * Math.cos(angle), y, rz * Math.sin(angle)]);
          }
        }
        const faces = [];
        for (let i = 0; i < segments; i += 1) {
          const next = (i + 1) % segments;
          faces.push([i, segments + i, segments + next, next]);
          faces.push([0, next, i]);
          faces.push([segments, segments + i, segments + next]);
        }
        return { vertices, faces };
      }
      if (state.shape === 'sphere') {
        const longitudes = 32;
        const latitudes = 16;
        const vertices = [];
        for (let lat = 0; lat <= latitudes; lat += 1) {
          const phi = -Math.PI / 2 + (lat / latitudes) * Math.PI;
          for (let lon = 0; lon < longitudes; lon += 1) {
            const theta = (lon / longitudes) * Math.PI * 2;
            vertices.push([
              rx * Math.cos(phi) * Math.cos(theta),
              ry * Math.sin(phi),
              rz * Math.cos(phi) * Math.sin(theta)
            ]);
          }
        }
        const faces = [];
        for (let lat = 0; lat < latitudes; lat += 1) {
          for (let lon = 0; lon < longitudes; lon += 1) {
            const next = (lon + 1) % longitudes;
            const a = lat * longitudes + lon;
            const b = (lat + 1) * longitudes + lon;
            const c = (lat + 1) * longitudes + next;
            const d = lat * longitudes + next;
            faces.push([a, b, c, d]);
          }
        }
        return { vertices, faces };
      }
      const vertices = [
        [-rx, -ry, -rz], [rx, -ry, -rz], [rx, ry, -rz], [-rx, ry, -rz],
        [-rx, -ry, rz], [rx, -ry, rz], [rx, ry, rz], [-rx, ry, rz]
      ];
      return {
        vertices,
        faces: [
          [4, 5, 6, 7], [1, 0, 3, 2], [5, 1, 2, 6],
          [0, 4, 7, 3], [7, 6, 2, 3], [0, 1, 5, 4]
        ]
      };
    }

    function colorWithShade(hex, shade) {
      const channel = (offset) => {
        const value = parseInt(hex.slice(offset, offset + 2), 16);
        return Math.round(value * shade);
      };
      return `rgb(${channel(1)},${channel(3)},${channel(5)})`;
    }

    function drawGrid(width, height) {
      const floorY = -Math.max(state.y / 2, 0.55) - 0.3;
      context.lineWidth = 1;
      for (let i = -6; i <= 6; i += 1) {
        const major = i === 0;
        context.strokeStyle = major ? '#343b40' : '#171c20';
        const lines = [
          [[i * 0.5, floorY, -3], [i * 0.5, floorY, 3]],
          [[-3, floorY, i * 0.5], [3, floorY, i * 0.5]]
        ];
        lines.forEach((line) => {
          const a = project(line[0], width, height);
          const b = project(line[1], width, height);
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.stroke();
        });
      }
    }

    function drawChassis(width, height) {
      const mesh = makeMesh();
      const transformed = mesh.vertices.map((vertex) => transform(vertex));
      const finish = FINISHES[state.finish];
      const light = [0.35, 0.78, 0.52];
      const faces = mesh.faces.map((indices) => {
        const points = indices.map((index) => transformed[index]);
        const u = points[1].map((value, i) => value - points[0][i]);
        const v = points[2].map((value, i) => value - points[0][i]);
        const normal = [
          u[1] * v[2] - u[2] * v[1],
          u[2] * v[0] - u[0] * v[2],
          u[0] * v[1] - u[1] * v[0]
        ];
        const normalLength = Math.hypot(normal[0], normal[1], normal[2]) || 1;
        const facing = normal[2] / normalLength;
        return {
          indices,
          facing,
          depth: points.reduce((sum, point) => sum + point[2], 0) / points.length,
          brightness: Math.max(0, normal.reduce((sum, value, i) => sum + value * light[i], 0) / normalLength)
        };
      }).filter((face) => face.facing > 0.015).sort((a, b) => a.depth - b.depth);

      faces.forEach((face) => {
        const shade = 0.34 + face.brightness * 0.5 + state.reflectivity * 0.16;
        context.beginPath();
        face.indices.forEach((index, pointIndex) => {
          const p = project(mesh.vertices[index], width, height);
          if (pointIndex === 0) context.moveTo(p.x, p.y);
          else context.lineTo(p.x, p.y);
        });
        context.closePath();
        context.fillStyle = colorWithShade(finish.color, clamp(shade, 0.2, 1.2));
        context.fill();
        context.strokeStyle = state.reflectivity > 0.7 ? '#eef4f7' : '#747c82';
        context.lineWidth = 1;
        context.stroke();
      });

      const center = project([0, 0, 0], width, height);
      const axes = [
        { end: [state.x * 0.7, 0, 0], color: '#b65353', label: 'X' },
        { end: [0, state.y * 0.7, 0], color: '#5eaa70', label: 'Y' },
        { end: [0, 0, state.z * 0.7], color: '#618ed0', label: 'Z' }
      ];
      axes.forEach((axis) => {
        const end = project(axis.end, width, height);
        context.strokeStyle = axis.color;
        context.fillStyle = axis.color;
        context.beginPath();
        context.moveTo(center.x, center.y);
        context.lineTo(end.x, end.y);
        context.stroke();
        context.font = '10px Courier New, monospace';
        context.fillText(axis.label, end.x + 3, end.y - 3);
      });
    }

    function render() {
      if (disposed || !canvas.isConnected) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.max(1, global.devicePixelRatio || 1);
      const width = Math.max(1, Math.floor(rect.width * dpr));
      const height = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const viewWidth = rect.width;
      const viewHeight = rect.height;
      context.clearRect(0, 0, viewWidth, viewHeight);
      context.fillStyle = '#05070a';
      context.fillRect(0, 0, viewWidth, viewHeight);
      drawGrid(viewWidth, viewHeight);
      if (state.chassis) drawChassis(viewWidth, viewHeight);
      state.frame = 0;
    }

    function scheduleRender() {
      if (!state.frame && !disposed) state.frame = global.requestAnimationFrame(render);
    }

    function syncControls() {
      inputs.forEach((input) => {
        input.value = String(state[input.dataset.property]);
      });
      updateSummary();
      scheduleRender();
    }

    function onInput(event) {
      const input = event.target;
      const property = input.dataset.property;
      if (!property) return;
      if (property === 'shape' || property === 'material' || property === 'finish') {
        state[property] = input.value;
        if (property === 'finish') state.reflectivity = FINISHES[state.finish].reflectivity;
      } else {
        const value = Number(input.value);
        if (!Number.isFinite(value)) return;
        if (property === 'x' || property === 'y' || property === 'z') state[property] = clamp(value, 0.1, 10);
        else if (property === 'thicknessMm') state[property] = clamp(value, 0.5, 25);
        else if (property === 'reflectivity') state.reflectivity = clamp(value, 0, 1);
      }
      if (property !== 'reflectivity') {
        const control = inputs.find((item) => item.dataset.property === property);
        if (control && control.type === 'number') control.value = String(state[property]);
      }
      updateSummary();
      scheduleRender();
    }

    function onAdd() {
      state.chassis = true;
      options.disabled = false;
      addButton.disabled = true;
      removeButton.disabled = false;
      syncControls();
    }

    function onRemove() {
      state.chassis = false;
      options.disabled = true;
      addButton.disabled = false;
      removeButton.disabled = true;
      updateSummary();
      scheduleRender();
    }

    function onPointerDown(event) {
      if (event.button !== 0) return;
      state.pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(event.pointerId);
    }

    function onPointerMove(event) {
      if (!state.pointer || state.pointer.id !== event.pointerId) return;
      const dx = event.clientX - state.pointer.x;
      const dy = event.clientY - state.pointer.y;
      state.pointer.x = event.clientX;
      state.pointer.y = event.clientY;
      state.yaw += dx * 0.008;
      state.pitch = clamp(state.pitch + dy * 0.008, -1.35, 1.35);
      scheduleRender();
    }

    function onPointerUp(event) {
      if (!state.pointer || state.pointer.id !== event.pointerId) return;
      state.pointer = null;
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    }

    function onWheel(event) {
      event.preventDefault();
      state.zoom = clamp(state.zoom * (event.deltaY < 0 ? 1.1 : 0.9), 0.45, 2.5);
      cameraState.textContent = `ZOOM ${state.zoom.toFixed(1)}×`;
      scheduleRender();
    }

    root.addEventListener('input', onInput);
    root.addEventListener('change', onInput);
    addButton.addEventListener('click', onAdd);
    removeButton.addEventListener('click', onRemove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    const resizeObserver = typeof global.ResizeObserver === 'function'
      ? new global.ResizeObserver(scheduleRender)
      : null;
    if (resizeObserver) resizeObserver.observe(canvas);
    else global.addEventListener('resize', scheduleRender);

    updateSummary();
    scheduleRender();

    return function cleanupSatelliteBuilder() {
      disposed = true;
      if (state.frame) global.cancelAnimationFrame(state.frame);
      if (resizeObserver) resizeObserver.disconnect();
      else global.removeEventListener('resize', scheduleRender);
      root.removeEventListener('input', onInput);
      root.removeEventListener('change', onInput);
      addButton.removeEventListener('click', onAdd);
      removeButton.removeEventListener('click', onRemove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      root.remove();
    };
  }

  global.IDAIIProgramModules = global.IDAIIProgramModules || {};
  global.IDAIIProgramModules.satelliteBuilder = mountSatelliteBuilder;
})(window);