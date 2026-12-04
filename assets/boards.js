/* Tomoni Lab: 3D exploded views of the three boards on every bench.
   Each board is a stack of layers; each layer holds boxes (x, y, w, d, h in board units).
   z0 is where a layer sits when the board is assembled. Exploding adds t * gap * index. */
window.TomoniBoards = (() => {
  const hdr = (x, y, w, d, h, pins, cls = 'header') => ({ x, y, w, d, h, c: '#1c1c1c', skin: cls, pw: w / pins });

  const BOARDS = {
    esp32: {
      name: 'ESP32-S3 DevKit', w: 260, d: 104, gap: 46, pcb: 'var(--pcb-esp)',
      layers: [
        { name: 'Pin headers', spec: '44 pins · 2.54 mm apart', desc: 'Where the jumper wires go. GPIO 2 is a good first pin.', z0: -9,
          boxes: [hdr(18, 1, 224, 9, 9, 22), hdr(18, 94, 224, 9, 9, 22)] },
        { name: 'The board', spec: '4-layer PCB · 63 × 25 mm', desc: 'Copper traces between layers of fibreglass. The white print tells you which pin is which.', z0: 0,
          boxes: [{ x: 0, y: 0, w: 260, d: 104, h: 3, c: 'var(--pcb-esp)', skin: 'pcb', silk: [[22, 16, 'GND 3V3 EN 4 5 6 7 15 16 17 18'], [22, 84, 'GND 1 2 42 41 40 39 38 37 36 35'], [70, 50, 'ESP32-S3-DEVKITC-1']] }] },
        { name: 'USB-C and power', spec: '5 V in · 3.3 V out', desc: 'Plug the laptop in here. The little regulator turns 5 V into the 3.3 V the chip wants.', z0: 3,
          boxes: [
            { x: -5, y: 36, w: 26, d: 32, h: 9, c: '#b9bec4', skin: 'metal' },
            { x: 36, y: 42, w: 16, d: 20, h: 4, c: '#26282b', skin: 'chip' },
            { x: 32, y: 12, w: 14, d: 13, h: 6, c: '#c9ced3', skin: 'btncap' },
            { x: 32, y: 79, w: 14, d: 13, h: 6, c: '#c9ced3', skin: 'btncap' },
            { x: 62, y: 16, w: 8, d: 6, h: 2, c: 'var(--spark)', skin: 'led' }
          ] },
        { name: 'The module', spec: 'Wi-Fi + Bluetooth LE', desc: 'A board on the board. The squiggle at the end is the antenna.', z0: 3,
          boxes: [{ x: 144, y: 12, w: 118, d: 80, h: 2, c: '#14304f', skin: 'antenna' }] },
        { name: 'The chip', spec: 'Dual-core · 240 MHz · 512 KB', desc: 'Two processors and a bit of memory. This is what runs your code.', z0: 5,
          boxes: [{ x: 166, y: 30, w: 36, d: 36, h: 3, c: '#26282b', skin: 'chip', stamp: 'ESP32-S3<br>2524' }] },
        { name: 'The shield can', spec: 'Tin-plated steel', desc: 'Keeps the radio from leaking noise. Pop it off and the chip is underneath.', z0: 5,
          boxes: [{ x: 148, y: 15, w: 82, d: 74, h: 9, c: '#c9ced3', skin: 'metal', stamp: 'ESP32-S3-WROOM-1<br>N8R8' }] }
      ]
    },
    uno: {
      name: 'Arduino Uno', w: 270, d: 205, gap: 44, pcb: 'var(--pcb-uno)',
      layers: [
        { name: 'The board', spec: '68.6 × 53.4 mm', desc: 'Every pin is labelled on the board. Pin 13 has an LED of its own.', z0: 0,
          boxes: [{ x: 0, y: 0, w: 270, d: 205, h: 3, c: 'var(--pcb-uno)', skin: 'pcb', silk: [[96, 22, 'DIGITAL (PWM ~)  13 12 ~11 ~10 ~9 8  7 ~6 ~5 4 ~3 2 1 0'], [110, 178, 'POWER  5V GND VIN   ANALOG IN  A0-A5'], [150, 60, 'UNO', 'big']] }] },
        { name: 'Headers', spec: '14 digital · 6 analog', desc: 'Female sockets, so wires push straight in. No soldering for your first build.', z0: 3,
          boxes: [hdr(92, 4, 96, 12, 14, 10, 'socket'), hdr(194, 4, 66, 12, 14, 8, 'socket'), hdr(108, 189, 78, 12, 14, 8, 'socket'), hdr(198, 189, 58, 12, 14, 6, 'socket')] },
        { name: 'USB-B and barrel jack', spec: 'USB 5 V · or 7 to 12 V', desc: 'The square USB port is for code and power. The round jack takes a wall adapter or a battery pack.', z0: 3,
          boxes: [{ x: -10, y: 30, w: 62, d: 48, h: 38, c: '#b9bec4', skin: 'metal' }, { x: -6, y: 146, w: 56, d: 38, h: 32, c: '#1f1f1f' }] },
        { name: 'The chip', spec: 'ATmega328P · 16 MHz', desc: '32 KB for your code and 2 KB of memory. Small, and plenty for a game with two buttons.', z0: 3,
          boxes: [
            { x: 122, y: 128, w: 128, d: 4, h: 6, c: '#c9ced3', skin: 'metal' },
            { x: 122, y: 160, w: 128, d: 4, h: 6, c: '#c9ced3', skin: 'metal' },
            { x: 120, y: 132, w: 132, d: 28, h: 9, c: '#26282b', skin: 'chip', stamp: 'ATMEGA328P-PU' }
          ] },
        { name: 'Reset, crystal and LEDs', spec: 'L is on pin 13', desc: 'The crystal keeps time. Reset starts your sketch over. TX and RX flicker when the laptop talks to it.', z0: 3,
          boxes: [
            { x: 60, y: 8, w: 18, d: 18, h: 8, c: '#c9ced3', skin: 'cap-red' },
            { x: 150, y: 100, w: 26, d: 10, h: 8, c: '#c9ced3', skin: 'metal' },
            { x: 72, y: 72, w: 22, d: 22, h: 3, c: '#26282b', skin: 'chip' },
            { x: 100, y: 46, w: 8, d: 5, h: 2, c: 'var(--spark)', skin: 'led' },
            { x: 100, y: 58, w: 8, d: 5, h: 2, c: '#F8B500' },
            { x: 100, y: 70, w: 8, d: 5, h: 2, c: '#F8B500' }
          ] }
      ]
    },
    pi: {
      name: 'Raspberry Pi 5', w: 340, d: 224, gap: 52, pcb: 'var(--pcb-pi)',
      layers: [
        { name: 'The board', spec: '85 × 56 mm', desc: 'A whole computer on a card. It boots from a microSD card on the underside.', z0: 0,
          boxes: [{ x: 0, y: 0, w: 340, d: 224, h: 3, c: 'var(--pcb-pi)', skin: 'pcb', holes: [[10, 10], [10, 205], [212, 10], [212, 205]], silk: [[40, 150, 'Raspberry Pi 5 Model B'], [40, 162, '© 2023']] }] },
        { name: 'Processor and memory', spec: 'Quad-core 2.4 GHz · 4 or 8 GB', desc: 'The silver square is the processor. The black one beside it is the memory.', z0: 3,
          boxes: [
            { x: 108, y: 78, w: 62, d: 62, h: 4, c: '#c9ced3', skin: 'metal', stamp: 'BCM2712' },
            { x: 190, y: 84, w: 54, d: 44, h: 3, c: '#26282b', skin: 'chip', stamp: 'LPDDR4X' },
            { x: 30, y: 110, w: 44, d: 32, h: 3, c: '#c9ced3', skin: 'metal', stamp: 'WIFI' }
          ] },
        { name: 'Ports', spec: '4 × USB · Ethernet · 2 × micro HDMI', desc: 'Keyboard, mouse, a screen and a network cable. Power goes in the USB-C on the bottom edge.', z0: 3,
          boxes: [
            { x: 282, y: 10, w: 66, d: 46, h: 50, c: '#b9bec4', skin: 'metal' },
            { x: 282, y: 66, w: 66, d: 46, h: 50, c: '#b9bec4', skin: 'metal' },
            { x: 276, y: 126, w: 74, d: 58, h: 46, c: '#b9bec4', skin: 'metal' },
            { x: 22, y: 204, w: 26, d: 24, h: 10, c: '#b9bec4', skin: 'metal' },
            { x: 72, y: 208, w: 22, d: 18, h: 8, c: '#b9bec4', skin: 'metal' },
            { x: 112, y: 208, w: 22, d: 18, h: 8, c: '#b9bec4', skin: 'metal' }
          ] },
        { name: 'GPIO header', spec: '40 pins · 3.3 V logic', desc: 'Same idea as the small boards. Sensors, buttons and LEDs plug in here.', z0: 3,
          boxes: [hdr(28, 4, 222, 22, 16, 20, 'header2')] },
        { name: 'Heatsink', spec: 'Slows down near 85 °C', desc: 'It gets warm running a camera all day. The fins keep it from slowing itself down.', z0: 7,
          boxes: [{ x: 102, y: 72, w: 74, d: 74, h: 3, c: '#3a3d42' }].concat(Array.from({ length: 7 }, (_, i) => ({ x: 105 + i * 10.5, y: 74, w: 4, d: 70, h: 18, c: '#4a4e54' }))) }
      ]
    }
  };

  const shade = (c, k) => `color-mix(in srgb, ${c} ${k}%, #000)`;

  function boxHTML(b) {
    const { x, y, w, d, h = 3, c = '#333', skin = '' } = b;
    let inner = '';
    if (b.silk) inner += b.silk.map(([sx, sy, t, cls]) => `<span class="silk ${cls || ''}" style="left:${sx}px;top:${sy}px">${t}</span>`).join('');
    if (b.holes) inner += b.holes.map(([hx, hy]) => `<span class="hole" style="left:${hx}px;top:${hy}px"></span>`).join('');
    if (b.stamp) inner += `<span class="stamp">${b.stamp}</span>`;
    const sides = h >= 1.5 ? `
      <i class="f" style="left:0;top:${d}px;width:${w}px;height:${h}px;transform-origin:top;transform:rotateX(90deg);background:${shade(c, 62)}"></i>
      <i class="f" style="left:${w}px;top:0;width:${h}px;height:${d}px;transform-origin:left;transform:rotateY(-90deg);background:${shade(c, 78)}"></i>
      <i class="f" style="left:0;top:${-h}px;width:${w}px;height:${h}px;transform-origin:bottom;transform:rotateX(-90deg);background:${shade(c, 78)}"></i>
      <i class="f" style="left:${-h}px;top:0;width:${h}px;height:${d}px;transform-origin:right;transform:rotateY(90deg);background:${shade(c, 62)}"></i>` : '';
    return `<div class="box ${skin}" style="left:${x}px;top:${y}px;width:${w}px;height:${d}px;--c:${c};${b.pw ? `--pw:${b.pw}px;` : ''}">
      <i class="f t" style="transform:translateZ(${h}px)">${inner}</i>${sides}</div>`;
  }

  function anchor(layer) {
    // Tag sits above the middle of the layer's tallest box.
    const top = layer.boxes.reduce((a, b) => ((b.h || 3) > (a.h || 3) ? b : a));
    return { x: top.x + top.w / 2, y: top.y + top.d / 2, h: top.h || 3 };
  }

  /* mount(sceneEl, key, opts) -> controller with set(t), focus(i|null), rotate */
  function mount(scene, key, opts = {}) {
    const B = BOARDS[key];
    const n = B.layers.length;
    const order = opts.numberFromTop !== false; // tag 1 is the top layer
    scene.innerHTML = `<div class="floor"></div><div class="stage" style="width:${B.w}px;height:${B.d}px">
      ${B.layers.map((L, i) => {
        const a = anchor(L);
        const num = order ? n - i : i + 1;
        return `<div class="layer" data-i="${i}">${L.boxes.map(boxHTML).join('')}
          <span class="tag" style="left:${a.x}px;top:${a.y}px;transform:translateZ(${a.h + 1}px) rotateZ(calc(-1 * var(--rz))) rotateX(calc(-1 * var(--rx))) scale(var(--inv))"><b>${num}</b></span></div>`;
      }).join('')}</div>`;
    const stage = scene.querySelector('.stage');
    const layers = [...stage.querySelectorAll('.layer')];
    let t = opts.t ?? 0, rz = opts.rz ?? -36, rx = opts.rx ?? 58;

    function fit() {
      const cw = scene.clientWidth, ch = scene.clientHeight;
      if (!cw || !ch) return;
      const r = Math.abs(rz) * Math.PI / 180, x = rx * Math.PI / 180;
      const horiz = B.w * Math.cos(r) + B.d * Math.sin(r);
      const vert = (B.w * Math.sin(r) + B.d * Math.cos(r)) * Math.cos(x) + Math.sin(x) * (B.gap * (n - 1) + 60);
      const s = Math.min(cw * (opts.pad ?? .86) / horiz, ch * (opts.padY ?? .84) / vert);
      stage.style.setProperty('--s', s.toFixed(4));
      stage.style.setProperty('--inv', (1 / s).toFixed(4));
    }
    function apply() {
      stage.style.setProperty('--rz', rz + 'deg');
      stage.style.setProperty('--rx', rx + 'deg');
      layers.forEach((el, i) => el.style.setProperty('--z', (B.layers[i].z0 + t * B.gap * i).toFixed(2) + 'px'));
      stage.style.setProperty('--lift', (-t * B.gap * (n - 1) / 2).toFixed(2) + 'px');
      scene.style.setProperty('--tags', Math.max(0, Math.min(1, (t - .55) / .35)).toFixed(3));
    }
    const ro = new ResizeObserver(fit);
    ro.observe(scene);

    // Drag sideways to turn the board.
    if (opts.drag !== false) {
      let sx = 0, srz = 0, id = null;
      scene.addEventListener('pointerdown', e => { id = e.pointerId; sx = e.clientX; srz = rz; scene.classList.add('dragging'); });
      scene.addEventListener('pointermove', e => {
        if (id !== e.pointerId) return;
        const dx = e.clientX - sx;
        if (Math.abs(dx) > 4 && !scene.hasPointerCapture(id)) { try { scene.setPointerCapture(id); } catch (_) {} }
        rz = Math.max(-85, Math.min(15, srz + dx * .35));
        fit(); apply();
      });
      const end = () => { id = null; scene.classList.remove('dragging'); };
      scene.addEventListener('pointerup', end);
      scene.addEventListener('pointercancel', end);
    }

    fit(); apply();
    return {
      board: B,
      set(v) { t = v; apply(); },
      get t() { return t; },
      focus(i) {
        stage.classList.toggle('focus', i != null);
        layers.forEach((el, k) => el.classList.toggle('on', k === i));
      },
      fit
    };
  }

  return { BOARDS, mount };
})();
