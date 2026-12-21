(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __publicField = (obj, key, value) => {
    __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
    return value;
  };
  var __accessCheck = (obj, member, msg) => {
    if (!member.has(obj))
      throw TypeError("Cannot " + msg);
  };
  var __privateGet = (obj, member, getter) => {
    __accessCheck(obj, member, "read from private field");
    return getter ? getter.call(obj) : member.get(obj);
  };
  var __privateAdd = (obj, member, value) => {
    if (member.has(obj))
      throw TypeError("Cannot add the same private member more than once");
    member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
  };
  var __privateSet = (obj, member, value, setter) => {
    __accessCheck(obj, member, "write to private field");
    setter ? setter.call(obj, value) : member.set(obj, value);
    return value;
  };
  var __privateMethod = (obj, member, method) => {
    __accessCheck(obj, member, "access private method");
    return method;
  };

  // node_modules/earcut/src/earcut.js
  var require_earcut = __commonJS({
    "node_modules/earcut/src/earcut.js"(exports, module) {
      "use strict";
      module.exports = earcut2;
      module.exports.default = earcut2;
      function earcut2(data, holeIndices, dim) {
        dim = dim || 2;
        var hasHoles = holeIndices && holeIndices.length, outerLen = hasHoles ? holeIndices[0] * dim : data.length, outerNode = linkedList(data, 0, outerLen, dim, true), triangles = [];
        if (!outerNode || outerNode.next === outerNode.prev)
          return triangles;
        var minX, minY, maxX, maxY, x, y, invSize;
        if (hasHoles)
          outerNode = eliminateHoles(data, holeIndices, outerNode, dim);
        if (data.length > 80 * dim) {
          minX = maxX = data[0];
          minY = maxY = data[1];
          for (var i = dim; i < outerLen; i += dim) {
            x = data[i];
            y = data[i + 1];
            if (x < minX)
              minX = x;
            if (y < minY)
              minY = y;
            if (x > maxX)
              maxX = x;
            if (y > maxY)
              maxY = y;
          }
          invSize = Math.max(maxX - minX, maxY - minY);
          invSize = invSize !== 0 ? 32767 / invSize : 0;
        }
        earcutLinked(outerNode, triangles, dim, minX, minY, invSize, 0);
        return triangles;
      }
      function linkedList(data, start, end, dim, clockwise) {
        var i, last;
        if (clockwise === signedArea(data, start, end, dim) > 0) {
          for (i = start; i < end; i += dim)
            last = insertNode(i, data[i], data[i + 1], last);
        } else {
          for (i = end - dim; i >= start; i -= dim)
            last = insertNode(i, data[i], data[i + 1], last);
        }
        if (last && equals6(last, last.next)) {
          removeNode(last);
          last = last.next;
        }
        return last;
      }
      function filterPoints(start, end) {
        if (!start)
          return start;
        if (!end)
          end = start;
        var p = start, again;
        do {
          again = false;
          if (!p.steiner && (equals6(p, p.next) || area(p.prev, p, p.next) === 0)) {
            removeNode(p);
            p = end = p.prev;
            if (p === p.next)
              break;
            again = true;
          } else {
            p = p.next;
          }
        } while (again || p !== end);
        return end;
      }
      function earcutLinked(ear, triangles, dim, minX, minY, invSize, pass) {
        if (!ear)
          return;
        if (!pass && invSize)
          indexCurve(ear, minX, minY, invSize);
        var stop = ear, prev, next;
        while (ear.prev !== ear.next) {
          prev = ear.prev;
          next = ear.next;
          if (invSize ? isEarHashed(ear, minX, minY, invSize) : isEar(ear)) {
            triangles.push(prev.i / dim | 0);
            triangles.push(ear.i / dim | 0);
            triangles.push(next.i / dim | 0);
            removeNode(ear);
            ear = next.next;
            stop = next.next;
            continue;
          }
          ear = next;
          if (ear === stop) {
            if (!pass) {
              earcutLinked(filterPoints(ear), triangles, dim, minX, minY, invSize, 1);
            } else if (pass === 1) {
              ear = cureLocalIntersections(filterPoints(ear), triangles, dim);
              earcutLinked(ear, triangles, dim, minX, minY, invSize, 2);
            } else if (pass === 2) {
              splitEarcut(ear, triangles, dim, minX, minY, invSize);
            }
            break;
          }
        }
      }
      function isEar(ear) {
        var a = ear.prev, b = ear, c = ear.next;
        if (area(a, b, c) >= 0)
          return false;
        var ax = a.x, bx = b.x, cx = c.x, ay = a.y, by = b.y, cy = c.y;
        var x0 = ax < bx ? ax < cx ? ax : cx : bx < cx ? bx : cx, y0 = ay < by ? ay < cy ? ay : cy : by < cy ? by : cy, x1 = ax > bx ? ax > cx ? ax : cx : bx > cx ? bx : cx, y1 = ay > by ? ay > cy ? ay : cy : by > cy ? by : cy;
        var p = c.next;
        while (p !== a) {
          if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && pointInTriangle(ax, ay, bx, by, cx, cy, p.x, p.y) && area(p.prev, p, p.next) >= 0)
            return false;
          p = p.next;
        }
        return true;
      }
      function isEarHashed(ear, minX, minY, invSize) {
        var a = ear.prev, b = ear, c = ear.next;
        if (area(a, b, c) >= 0)
          return false;
        var ax = a.x, bx = b.x, cx = c.x, ay = a.y, by = b.y, cy = c.y;
        var x0 = ax < bx ? ax < cx ? ax : cx : bx < cx ? bx : cx, y0 = ay < by ? ay < cy ? ay : cy : by < cy ? by : cy, x1 = ax > bx ? ax > cx ? ax : cx : bx > cx ? bx : cx, y1 = ay > by ? ay > cy ? ay : cy : by > cy ? by : cy;
        var minZ = zOrder(x0, y0, minX, minY, invSize), maxZ = zOrder(x1, y1, minX, minY, invSize);
        var p = ear.prevZ, n = ear.nextZ;
        while (p && p.z >= minZ && n && n.z <= maxZ) {
          if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && p !== a && p !== c && pointInTriangle(ax, ay, bx, by, cx, cy, p.x, p.y) && area(p.prev, p, p.next) >= 0)
            return false;
          p = p.prevZ;
          if (n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1 && n !== a && n !== c && pointInTriangle(ax, ay, bx, by, cx, cy, n.x, n.y) && area(n.prev, n, n.next) >= 0)
            return false;
          n = n.nextZ;
        }
        while (p && p.z >= minZ) {
          if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && p !== a && p !== c && pointInTriangle(ax, ay, bx, by, cx, cy, p.x, p.y) && area(p.prev, p, p.next) >= 0)
            return false;
          p = p.prevZ;
        }
        while (n && n.z <= maxZ) {
          if (n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1 && n !== a && n !== c && pointInTriangle(ax, ay, bx, by, cx, cy, n.x, n.y) && area(n.prev, n, n.next) >= 0)
            return false;
          n = n.nextZ;
        }
        return true;
      }
      function cureLocalIntersections(start, triangles, dim) {
        var p = start;
        do {
          var a = p.prev, b = p.next.next;
          if (!equals6(a, b) && intersects(a, p, p.next, b) && locallyInside(a, b) && locallyInside(b, a)) {
            triangles.push(a.i / dim | 0);
            triangles.push(p.i / dim | 0);
            triangles.push(b.i / dim | 0);
            removeNode(p);
            removeNode(p.next);
            p = start = b;
          }
          p = p.next;
        } while (p !== start);
        return filterPoints(p);
      }
      function splitEarcut(start, triangles, dim, minX, minY, invSize) {
        var a = start;
        do {
          var b = a.next.next;
          while (b !== a.prev) {
            if (a.i !== b.i && isValidDiagonal(a, b)) {
              var c = splitPolygon(a, b);
              a = filterPoints(a, a.next);
              c = filterPoints(c, c.next);
              earcutLinked(a, triangles, dim, minX, minY, invSize, 0);
              earcutLinked(c, triangles, dim, minX, minY, invSize, 0);
              return;
            }
            b = b.next;
          }
          a = a.next;
        } while (a !== start);
      }
      function eliminateHoles(data, holeIndices, outerNode, dim) {
        var queue = [], i, len5, start, end, list;
        for (i = 0, len5 = holeIndices.length; i < len5; i++) {
          start = holeIndices[i] * dim;
          end = i < len5 - 1 ? holeIndices[i + 1] * dim : data.length;
          list = linkedList(data, start, end, dim, false);
          if (list === list.next)
            list.steiner = true;
          queue.push(getLeftmost(list));
        }
        queue.sort(compareX);
        for (i = 0; i < queue.length; i++) {
          outerNode = eliminateHole(queue[i], outerNode);
        }
        return outerNode;
      }
      function compareX(a, b) {
        return a.x - b.x;
      }
      function eliminateHole(hole, outerNode) {
        var bridge = findHoleBridge(hole, outerNode);
        if (!bridge) {
          return outerNode;
        }
        var bridgeReverse = splitPolygon(bridge, hole);
        filterPoints(bridgeReverse, bridgeReverse.next);
        return filterPoints(bridge, bridge.next);
      }
      function findHoleBridge(hole, outerNode) {
        var p = outerNode, hx = hole.x, hy = hole.y, qx = -Infinity, m;
        do {
          if (hy <= p.y && hy >= p.next.y && p.next.y !== p.y) {
            var x = p.x + (hy - p.y) * (p.next.x - p.x) / (p.next.y - p.y);
            if (x <= hx && x > qx) {
              qx = x;
              m = p.x < p.next.x ? p : p.next;
              if (x === hx)
                return m;
            }
          }
          p = p.next;
        } while (p !== outerNode);
        if (!m)
          return null;
        var stop = m, mx = m.x, my = m.y, tanMin = Infinity, tan;
        p = m;
        do {
          if (hx >= p.x && p.x >= mx && hx !== p.x && pointInTriangle(hy < my ? hx : qx, hy, mx, my, hy < my ? qx : hx, hy, p.x, p.y)) {
            tan = Math.abs(hy - p.y) / (hx - p.x);
            if (locallyInside(p, hole) && (tan < tanMin || tan === tanMin && (p.x > m.x || p.x === m.x && sectorContainsSector(m, p)))) {
              m = p;
              tanMin = tan;
            }
          }
          p = p.next;
        } while (p !== stop);
        return m;
      }
      function sectorContainsSector(m, p) {
        return area(m.prev, m, p.prev) < 0 && area(p.next, m, m.next) < 0;
      }
      function indexCurve(start, minX, minY, invSize) {
        var p = start;
        do {
          if (p.z === 0)
            p.z = zOrder(p.x, p.y, minX, minY, invSize);
          p.prevZ = p.prev;
          p.nextZ = p.next;
          p = p.next;
        } while (p !== start);
        p.prevZ.nextZ = null;
        p.prevZ = null;
        sortLinked(p);
      }
      function sortLinked(list) {
        var i, p, q, e, tail, numMerges, pSize, qSize, inSize = 1;
        do {
          p = list;
          list = null;
          tail = null;
          numMerges = 0;
          while (p) {
            numMerges++;
            q = p;
            pSize = 0;
            for (i = 0; i < inSize; i++) {
              pSize++;
              q = q.nextZ;
              if (!q)
                break;
            }
            qSize = inSize;
            while (pSize > 0 || qSize > 0 && q) {
              if (pSize !== 0 && (qSize === 0 || !q || p.z <= q.z)) {
                e = p;
                p = p.nextZ;
                pSize--;
              } else {
                e = q;
                q = q.nextZ;
                qSize--;
              }
              if (tail)
                tail.nextZ = e;
              else
                list = e;
              e.prevZ = tail;
              tail = e;
            }
            p = q;
          }
          tail.nextZ = null;
          inSize *= 2;
        } while (numMerges > 1);
        return list;
      }
      function zOrder(x, y, minX, minY, invSize) {
        x = (x - minX) * invSize | 0;
        y = (y - minY) * invSize | 0;
        x = (x | x << 8) & 16711935;
        x = (x | x << 4) & 252645135;
        x = (x | x << 2) & 858993459;
        x = (x | x << 1) & 1431655765;
        y = (y | y << 8) & 16711935;
        y = (y | y << 4) & 252645135;
        y = (y | y << 2) & 858993459;
        y = (y | y << 1) & 1431655765;
        return x | y << 1;
      }
      function getLeftmost(start) {
        var p = start, leftmost = start;
        do {
          if (p.x < leftmost.x || p.x === leftmost.x && p.y < leftmost.y)
            leftmost = p;
          p = p.next;
        } while (p !== start);
        return leftmost;
      }
      function pointInTriangle(ax, ay, bx, by, cx, cy, px, py) {
        return (cx - px) * (ay - py) >= (ax - px) * (cy - py) && (ax - px) * (by - py) >= (bx - px) * (ay - py) && (bx - px) * (cy - py) >= (cx - px) * (by - py);
      }
      function isValidDiagonal(a, b) {
        return a.next.i !== b.i && a.prev.i !== b.i && !intersectsPolygon(a, b) && // dones't intersect other edges
        (locallyInside(a, b) && locallyInside(b, a) && middleInside(a, b) && // locally visible
        (area(a.prev, a, b.prev) || area(a, b.prev, b)) || // does not create opposite-facing sectors
        equals6(a, b) && area(a.prev, a, a.next) > 0 && area(b.prev, b, b.next) > 0);
      }
      function area(p, q, r) {
        return (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
      }
      function equals6(p1, p2) {
        return p1.x === p2.x && p1.y === p2.y;
      }
      function intersects(p1, q1, p2, q2) {
        var o1 = sign(area(p1, q1, p2));
        var o2 = sign(area(p1, q1, q2));
        var o3 = sign(area(p2, q2, p1));
        var o4 = sign(area(p2, q2, q1));
        if (o1 !== o2 && o3 !== o4)
          return true;
        if (o1 === 0 && onSegment(p1, p2, q1))
          return true;
        if (o2 === 0 && onSegment(p1, q2, q1))
          return true;
        if (o3 === 0 && onSegment(p2, p1, q2))
          return true;
        if (o4 === 0 && onSegment(p2, q1, q2))
          return true;
        return false;
      }
      function onSegment(p, q, r) {
        return q.x <= Math.max(p.x, r.x) && q.x >= Math.min(p.x, r.x) && q.y <= Math.max(p.y, r.y) && q.y >= Math.min(p.y, r.y);
      }
      function sign(num) {
        return num > 0 ? 1 : num < 0 ? -1 : 0;
      }
      function intersectsPolygon(a, b) {
        var p = a;
        do {
          if (p.i !== a.i && p.next.i !== a.i && p.i !== b.i && p.next.i !== b.i && intersects(p, p.next, a, b))
            return true;
          p = p.next;
        } while (p !== a);
        return false;
      }
      function locallyInside(a, b) {
        return area(a.prev, a, a.next) < 0 ? area(a, b, a.next) >= 0 && area(a, a.prev, b) >= 0 : area(a, b, a.prev) < 0 || area(a, a.next, b) < 0;
      }
      function middleInside(a, b) {
        var p = a, inside = false, px = (a.x + b.x) / 2, py = (a.y + b.y) / 2;
        do {
          if (p.y > py !== p.next.y > py && p.next.y !== p.y && px < (p.next.x - p.x) * (py - p.y) / (p.next.y - p.y) + p.x)
            inside = !inside;
          p = p.next;
        } while (p !== a);
        return inside;
      }
      function splitPolygon(a, b) {
        var a2 = new Node(a.i, a.x, a.y), b2 = new Node(b.i, b.x, b.y), an = a.next, bp = b.prev;
        a.next = b;
        b.prev = a;
        a2.next = an;
        an.prev = a2;
        b2.next = a2;
        a2.prev = b2;
        bp.next = b2;
        b2.prev = bp;
        return b2;
      }
      function insertNode(i, x, y, last) {
        var p = new Node(i, x, y);
        if (!last) {
          p.prev = p;
          p.next = p;
        } else {
          p.next = last.next;
          p.prev = last;
          last.next.prev = p;
          last.next = p;
        }
        return p;
      }
      function removeNode(p) {
        p.next.prev = p.prev;
        p.prev.next = p.next;
        if (p.prevZ)
          p.prevZ.nextZ = p.nextZ;
        if (p.nextZ)
          p.nextZ.prevZ = p.prevZ;
      }
      function Node(i, x, y) {
        this.i = i;
        this.x = x;
        this.y = y;
        this.prev = null;
        this.next = null;
        this.z = 0;
        this.prevZ = null;
        this.nextZ = null;
        this.steiner = false;
      }
      earcut2.deviation = function(data, holeIndices, dim, triangles) {
        var hasHoles = holeIndices && holeIndices.length;
        var outerLen = hasHoles ? holeIndices[0] * dim : data.length;
        var polygonArea = Math.abs(signedArea(data, 0, outerLen, dim));
        if (hasHoles) {
          for (var i = 0, len5 = holeIndices.length; i < len5; i++) {
            var start = holeIndices[i] * dim;
            var end = i < len5 - 1 ? holeIndices[i + 1] * dim : data.length;
            polygonArea -= Math.abs(signedArea(data, start, end, dim));
          }
        }
        var trianglesArea = 0;
        for (i = 0; i < triangles.length; i += 3) {
          var a = triangles[i] * dim;
          var b = triangles[i + 1] * dim;
          var c = triangles[i + 2] * dim;
          trianglesArea += Math.abs(
            (data[a] - data[c]) * (data[b + 1] - data[a + 1]) - (data[a] - data[b]) * (data[c + 1] - data[a + 1])
          );
        }
        return polygonArea === 0 && trianglesArea === 0 ? 0 : Math.abs((trianglesArea - polygonArea) / polygonArea);
      };
      function signedArea(data, start, end, dim) {
        var sum = 0;
        for (var i = start, j = end - dim; i < end; i += dim) {
          sum += (data[j] - data[i]) * (data[i + 1] + data[j + 1]);
          j = i;
        }
        return sum;
      }
      earcut2.flatten = function(data) {
        var dim = data[0][0].length, result = { vertices: [], holes: [], dimensions: dim }, holeIndex = 0;
        for (var i = 0; i < data.length; i++) {
          for (var j = 0; j < data[i].length; j++) {
            for (var d = 0; d < dim; d++)
              result.vertices.push(data[i][j][d]);
          }
          if (i > 0) {
            holeIndex += data[i - 1].length;
            result.holes.push(holeIndex);
          }
        }
        return result;
      };
    }
  });

  // node_modules/@wonderlandengine/components/dist/index.js
  var dist_exports = {};
  __export(dist_exports, {
    ARCamera8thwall: () => ARCamera8thwall,
    Anchor: () => Anchor,
    AudioChannel: () => AudioChannel,
    AudioListener: () => AudioListener,
    AudioManager: () => AudioManager,
    AudioSource: () => AudioSource,
    Cursor: () => Cursor,
    CursorTarget: () => CursorTarget,
    DEF_PLAYER_COUNT: () => DEF_PLAYER_COUNT,
    DebugObject: () => DebugObject,
    DeviceOrientationLook: () => DeviceOrientationLook,
    EmptyAudioManager: () => EmptyAudioManager,
    FingerCursor: () => FingerCursor,
    FixedFoveation: () => FixedFoveation,
    HandTracking: () => HandTracking,
    HitTestLocation: () => HitTestLocation,
    HowlerAudioListener: () => HowlerAudioListener,
    HowlerAudioSource: () => HowlerAudioSource,
    ImageTexture: () => ImageTexture,
    InputProfile: () => InputProfile,
    MouseLookComponent: () => MouseLookComponent,
    OrbitalCamera: () => OrbitalCamera,
    PanningType: () => PanningType,
    PlaneDetection: () => PlaneDetection,
    PlayState: () => PlayState,
    PlayerHeight: () => PlayerHeight,
    TargetFramerate: () => TargetFramerate,
    TeleportComponent: () => TeleportComponent,
    Trail: () => Trail,
    TwoJointIkSolver: () => TwoJointIkSolver,
    VideoTexture: () => VideoTexture,
    VrModeActiveSwitch: () => VrModeActiveSwitch,
    Vrm: () => Vrm,
    WasdControlsComponent: () => WasdControlsComponent,
    globalAudioManager: () => globalAudioManager,
    isPointLocalOnXRPlanePolygon: () => isPointLocalOnXRPlanePolygon,
    isPointWorldOnXRPlanePolygon: () => isPointWorldOnXRPlanePolygon,
    loadAudio: () => loadAudio
  });

  // node_modules/@wonderlandengine/api/dist/index.js
  var __defProp2 = Object.defineProperty;
  var __getOwnPropDesc2 = Object.getOwnPropertyDescriptor;
  var __decorateClass = (decorators, target, key, kind) => {
    for (var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc2(target, key) : target, i = decorators.length - 1, decorator; i >= 0; i--)
      (decorator = decorators[i]) && (result = (kind ? decorator(target, key, result) : decorator(result)) || result);
    return kind && result && __defProp2(target, key, result), result;
  };
  var Type = ((Type2) => (Type2[Type2.Native = 0] = "Native", Type2[Type2.Bool = 1] = "Bool", Type2[Type2.Int = 2] = "Int", Type2[Type2.Float = 3] = "Float", Type2[Type2.String = 4] = "String", Type2[Type2.Enum = 5] = "Enum", Type2[Type2.Object = 6] = "Object", Type2[Type2.Mesh = 7] = "Mesh", Type2[Type2.Texture = 8] = "Texture", Type2[Type2.Material = 9] = "Material", Type2[Type2.Animation = 10] = "Animation", Type2[Type2.Skin = 11] = "Skin", Type2[Type2.Color = 12] = "Color", Type2[Type2.Vector2 = 13] = "Vector2", Type2[Type2.Vector3 = 14] = "Vector3", Type2[Type2.Vector4 = 15] = "Vector4", Type2[Type2.Array = 16] = "Array", Type2[Type2.Record = 17] = "Record", Type2[Type2.ParticleEffect = 18] = "ParticleEffect", Type2[Type2.AudioClip = 19] = "AudioClip", Type2[Type2.Count = 20] = "Count", Type2))(Type || {});
  var DefaultPropertyCloner = class {
    clone(type, value) {
      switch (type) {
        case 12:
        case 13:
        case 14:
        case 15:
        case 16:
          return value.slice();
        case 17: {
          if (!value || !value.constructor)
            return value;
          let RecordClass = value.constructor, result = new RecordClass();
          for (let key in RecordClass.Properties) {
            let prop = RecordClass.Properties[key];
            result[key] = this.clone(prop.type, value[key]);
          }
          return result;
        }
        default:
          return value;
      }
    }
  };
  var defaultPropertyCloner = new DefaultPropertyCloner();
  var Property = { bool(defaultValue = false) {
    return { type: 1, default: defaultValue };
  }, int(defaultValue = 0) {
    return { type: 2, default: defaultValue };
  }, float(defaultValue = 0) {
    return { type: 3, default: defaultValue };
  }, string(defaultValue = "") {
    return { type: 4, default: defaultValue };
  }, enum(values, defaultValue) {
    return { type: 5, values, default: defaultValue };
  }, object(opts) {
    return { type: 6, default: null, required: opts?.required ?? false };
  }, mesh(opts) {
    return { type: 7, default: null, required: opts?.required ?? false };
  }, texture(opts) {
    return { type: 8, default: null, required: opts?.required ?? false };
  }, material(opts) {
    return { type: 9, default: null, required: opts?.required ?? false };
  }, animation(opts) {
    return { type: 10, default: null, required: opts?.required ?? false };
  }, skin(opts) {
    return { type: 11, default: null, required: opts?.required ?? false };
  }, particleEffect(opts) {
    return { type: 18, default: null, required: opts?.required ?? false };
  }, audioClip(opts) {
    return { type: 19, default: null, required: opts?.required ?? false };
  }, color(r = 0, g = 0, b = 0, a = 1) {
    return { type: 12, default: new Float32Array([r, g, b, a]) };
  }, vector2(x = 0, y = 0) {
    return { type: 13, default: new Float32Array([x, y]) };
  }, vector3(x = 0, y = 0, z = 0) {
    return { type: 14, default: new Float32Array([x, y, z]) };
  }, vector4(x = 0, y = 0, z = 0, w = 0) {
    return { type: 15, default: new Float32Array([x, y, z, w]) };
  }, record(definition) {
    return { type: 17, record: definition, default: definition ? new definition() : void 0 };
  }, array(element) {
    return { type: 16, element, default: [] };
  } };
  function propertyDecorator(data) {
    return function(target, propertyKey) {
      let ctor = target.constructor;
      ctor.Properties = ctor.hasOwnProperty("Properties") ? ctor.Properties : {}, ctor.Properties[propertyKey] = data;
    };
  }
  function enumerable() {
    return function(_, __, descriptor) {
      descriptor.enumerable = true;
    };
  }
  function nativeProperty() {
    return function(target, propertyKey, descriptor) {
      enumerable()(target, propertyKey, descriptor), propertyDecorator({ type: 0 })(target, propertyKey);
    };
  }
  var property = {};
  for (let name in Property)
    property[name] = (...args) => {
      let functor = Property[name];
      return propertyDecorator(functor(...args));
    };
  function isNumber(value) {
    return value == null ? false : typeof value == "number" || value.constructor === Number;
  }
  var Emitter = class {
    _listeners = [];
    _notifying = false;
    _transactions = [];
    add(listener, opts = {}) {
      let { once = false, id = void 0 } = opts, data = { id, once, callback: listener };
      return this._notifying ? (this._transactions.push({ type: 1, data }), this) : (this._listeners.push(data), this);
    }
    push(...listeners) {
      for (let cb of listeners)
        this.add(cb);
      return this;
    }
    once(listener) {
      return this.add(listener, { once: true });
    }
    remove(listener) {
      if (this._notifying)
        return this._transactions.push({ type: 2, data: listener }), this;
      let listeners = this._listeners;
      for (let i = 0; i < listeners.length; ++i) {
        let target = listeners[i];
        (target.callback === listener || target.id === listener) && listeners.splice(i--, 1);
      }
      return this;
    }
    has(listener) {
      let listeners = this._listeners;
      for (let i = 0; i < listeners.length; ++i) {
        let target = listeners[i];
        if (target.callback === listener || target.id === listener)
          return true;
      }
      return false;
    }
    notify(...data) {
      let listeners = this._listeners;
      this._notifying = true;
      for (let i = 0; i < listeners.length; ++i) {
        let listener = listeners[i];
        listener.once && listeners.splice(i--, 1);
        try {
          listener.callback(...data);
        } catch (e) {
          console.error(e);
        }
      }
      this._notifying = false, this._flushTransactions();
    }
    notifyUnsafe(...data) {
      let listeners = this._listeners;
      for (let i = 0; i < listeners.length; ++i) {
        let listener = listeners[i];
        listener.once && listeners.splice(i--, 1), listener.callback(...data);
      }
      this._flushTransactions();
    }
    promise() {
      return new Promise((res, _) => {
        this.once((...args) => {
          args.length > 1 ? res(args) : res(args[0]);
        });
      });
    }
    get listenerCount() {
      return this._listeners.length;
    }
    get isEmpty() {
      return this.listenerCount === 0;
    }
    _flushTransactions() {
      let listeners = this._listeners;
      for (let transaction of this._transactions)
        transaction.type === 1 ? listeners.push(transaction.data) : this.remove(transaction.data);
      this._transactions.length = 0;
    }
  };
  var ResourceType = ((ResourceType2) => (ResourceType2[ResourceType2.None = 0] = "None", ResourceType2[ResourceType2.Material = 1] = "Material", ResourceType2[ResourceType2.Mesh = 2] = "Mesh", ResourceType2[ResourceType2.Image = 3] = "Image", ResourceType2[ResourceType2.MorphTarget = 4] = "MorphTarget", ResourceType2[ResourceType2.Font = 5] = "Font", ResourceType2[ResourceType2.ParticleEffect = 6] = "ParticleEffect", ResourceType2[ResourceType2.ProbeVolumeScenario = 7] = "ProbeVolumeScenario", ResourceType2[ResourceType2.AudioClip = 8] = "AudioClip", ResourceType2[ResourceType2.Pipeline = 9] = "Pipeline", ResourceType2[ResourceType2.Count = 10] = "Count", ResourceType2))(ResourceType || {});
  var Resource = class {
    static getResourceType() {
      return null;
    }
    _index = -1;
    _id = -1;
    _engine;
    constructor(engine, index) {
      this._engine = engine, this._index = index, this._id = index;
    }
    get engine() {
      return this._engine;
    }
    get index() {
      return this._index;
    }
    get origin() {
      let type = this.constructor.getResourceType();
      if (type === null)
        return null;
      let index = this.engine.wasm._wl_resource_originScene(type, this._index);
      return index >= 0 ? this.engine._scenes[index] : null;
    }
    equals(other) {
      return other ? this._index === other._index : false;
    }
    get isDestroyed() {
      return this._index <= 0;
    }
  };
  var SceneResource = class _SceneResource {
    static _pack(scene, index) {
      return scene << 22 | index;
    }
    static _unpackSceneIndex(packed) {
      return packed >> 22;
    }
    static _unpackId(packed) {
      return packed & 4194303;
    }
    _index = -1;
    _id = -1;
    _scene;
    constructor(scene, index) {
      this._scene = scene, this._index = index, this._id = _SceneResource._pack(scene._index, index);
    }
    equals(other) {
      return other ? this._id === other._id : false;
    }
    get scene() {
      return this._scene;
    }
    get engine() {
      return this._scene.engine;
    }
    get index() {
      return this._index;
    }
    get isDestroyed() {
      return this._id <= 0;
    }
  };
  var CBORType = ((CBORType2) => (CBORType2[CBORType2.Array = 0] = "Array", CBORType2[CBORType2.Record = 1] = "Record", CBORType2[CBORType2.Constant = 2] = "Constant", CBORType2[CBORType2.Native = 3] = "Native", CBORType2))(CBORType || {});
  function getType(typeInfo) {
    let majorType = typeInfo >> 5, additionalInformation = typeInfo & 31;
    switch (majorType) {
      case 4:
        return 0;
      case 5:
        return 1;
      case 7:
        return 2;
    }
    return 3;
  }
  function isUndefined(type, length5) {
    return type === 2 && length5 === 23;
  }
  var CBORReader = class {
    dataView;
    data;
    offset;
    tagger = (_, value) => value;
    dictionary = "object";
    constructor(data) {
      this.dataView = new DataView(data.buffer, data.byteOffset, data.byteLength), this.data = data, this.offset = 0;
    }
    readTypeInfo() {
      return this.readUint8();
    }
    readArrayLength(typeInfo) {
      let majorType = typeInfo >> 5, additionalInformation = typeInfo & 31, length5 = this.readLength(additionalInformation);
      if (length5 < 0 && (majorType < 2 || 6 < majorType))
        throw new Error("CBORError: Invalid length");
      return length5;
    }
    readItem(typeInfo, inputLen = null) {
      let majorType = typeInfo >> 5, additionalInformation = typeInfo & 31, i;
      if (majorType === 7)
        switch (additionalInformation) {
          case 25:
            return this.readFloat16();
          case 26:
            return this.readFloat32();
          case 27:
            return this.readFloat64();
        }
      let length5 = inputLen === null ? this.readLength(additionalInformation) : inputLen;
      if (length5 < 0 && (majorType < 2 || 6 < majorType))
        throw new Error("CBORError: Invalid length");
      switch (majorType) {
        case 0:
          return length5;
        case 1:
          return typeof length5 == "number" ? -1 - length5 : -1n - length5;
        case 2: {
          if (length5 < 0) {
            let elements = [], fullArrayLength = 0;
            for (; (length5 = this.readIndefiniteStringLength(majorType)) >= 0; )
              fullArrayLength += length5, elements.push(this.readArrayBuffer(length5));
            let fullArray = new Uint8Array(fullArrayLength), fullArrayOffset = 0;
            for (i = 0; i < elements.length; ++i)
              fullArray.set(elements[i], fullArrayOffset), fullArrayOffset += elements[i].length;
            return fullArray;
          }
          return this.readArrayBuffer(length5).slice();
        }
        case 3: {
          let utf16data = [];
          if (length5 < 0)
            for (; (length5 = this.readIndefiniteStringLength(majorType)) >= 0; )
              this.appendUtf16Data(utf16data, length5);
          else
            this.appendUtf16Data(utf16data, length5);
          let string = "", DECODE_CHUNK_SIZE = 8192;
          for (i = 0; i < utf16data.length; i += DECODE_CHUNK_SIZE)
            string += String.fromCharCode.apply(null, utf16data.slice(i, i + DECODE_CHUNK_SIZE));
          return string;
        }
        case 4: {
          let retArray;
          if (length5 < 0)
            for (retArray = []; !this.readBreak(); )
              retArray.push(this.decodeItem());
          else
            for (retArray = new Array(length5), i = 0; i < length5; ++i)
              retArray[i] = this.decodeItem();
          return retArray;
        }
        case 5: {
          if (this.dictionary === "map") {
            let retMap = /* @__PURE__ */ new Map();
            for (i = 0; i < length5 || length5 < 0 && !this.readBreak(); ++i) {
              let key = this.decodeItem();
              if (retMap.has(key))
                throw new Error("CBORError: Duplicate key encountered");
              retMap.set(key, this.decodeItem());
            }
            return retMap;
          }
          let retObject = {};
          for (i = 0; i < length5 || length5 < 0 && !this.readBreak(); ++i) {
            let key = this.decodeItem();
            if (Object.prototype.hasOwnProperty.call(retObject, key))
              throw new Error("CBORError: Duplicate key encountered");
            retObject[key] = this.decodeItem();
          }
          return retObject;
        }
        case 6: {
          let value = this.decodeItem(), tag = length5;
          if (value instanceof Uint8Array)
            switch (tag) {
              case 2:
              case 3:
                let num = value.reduce((acc, n) => (acc << 8n) + BigInt(n), 0n);
                return tag == 3 && (num = -1n - num), num;
              case 64:
                return value;
              case 72:
                return new Int8Array(value.buffer);
              case 69:
                return new Uint16Array(value.buffer);
              case 77:
                return new Int16Array(value.buffer);
              case 70:
                return new Uint32Array(value.buffer);
              case 78:
                return new Int32Array(value.buffer);
              case 71:
                return new BigUint64Array(value.buffer);
              case 79:
                return new BigInt64Array(value.buffer);
              case 85:
                return new Float32Array(value.buffer);
              case 86:
                return new Float64Array(value.buffer);
            }
          return this.tagger(tag, value);
        }
        case 7:
          switch (length5) {
            case 20:
              return false;
            case 21:
              return true;
            case 22:
              return null;
            case 23:
              return;
            default:
              return length5;
          }
      }
    }
    decodeItem() {
      let initialByte = this.readUint8();
      return this.readItem(initialByte);
    }
    readArrayBuffer(length5) {
      return this.commitRead(length5, this.data.subarray(this.offset, this.offset + length5));
    }
    readFloat16() {
      let POW_2_24 = 5960464477539063e-23, tempArrayBuffer = new ArrayBuffer(4), tempDataView = new DataView(tempArrayBuffer), value = this.readUint16(), sign = value & 32768, exponent = value & 31744, fraction = value & 1023;
      if (exponent === 31744)
        exponent = 261120;
      else if (exponent !== 0)
        exponent += 114688;
      else if (fraction !== 0)
        return (sign ? -1 : 1) * fraction * POW_2_24;
      return tempDataView.setUint32(0, sign << 16 | exponent << 13 | fraction << 13), tempDataView.getFloat32(0);
    }
    readFloat32() {
      return this.commitRead(4, this.dataView.getFloat32(this.offset));
    }
    readFloat64() {
      return this.commitRead(8, this.dataView.getFloat64(this.offset));
    }
    readUint8() {
      return this.commitRead(1, this.data[this.offset]);
    }
    readUint16() {
      return this.commitRead(2, this.dataView.getUint16(this.offset));
    }
    readUint32() {
      return this.commitRead(4, this.dataView.getUint32(this.offset));
    }
    readUint64() {
      return this.commitRead(8, this.dataView.getBigUint64(this.offset));
    }
    readBreak() {
      return this.data[this.offset] !== 255 ? false : (this.offset += 1, true);
    }
    readLength(additionalInformation) {
      if (additionalInformation < 24)
        return additionalInformation;
      if (additionalInformation === 24)
        return this.readUint8();
      if (additionalInformation === 25)
        return this.readUint16();
      if (additionalInformation === 26)
        return this.readUint32();
      if (additionalInformation === 27) {
        let integer = this.readUint64();
        return integer <= Number.MAX_SAFE_INTEGER ? Number(integer) : integer;
      }
      if (additionalInformation === 31)
        return -1;
      throw new Error("CBORError: Invalid length encoding");
    }
    readIndefiniteStringLength(majorType) {
      let initialByte = this.readUint8();
      if (initialByte === 255)
        return -1;
      let length5 = this.readLength(initialByte & 31);
      if (length5 < 0 || initialByte >> 5 !== majorType)
        throw new Error("CBORError: Invalid indefinite length element");
      return Number(length5);
    }
    appendUtf16Data(utf16data, length5) {
      for (let i = 0; i < length5; ++i) {
        let value = this.readUint8();
        value & 128 && (value < 224 ? (value = (value & 31) << 6 | this.readUint8() & 63, length5 -= 1) : value < 240 ? (value = (value & 15) << 12 | (this.readUint8() & 63) << 6 | this.readUint8() & 63, length5 -= 2) : (value = (value & 7) << 18 | (this.readUint8() & 63) << 12 | (this.readUint8() & 63) << 6 | this.readUint8() & 63, length5 -= 3)), value < 65536 ? utf16data.push(value) : (value -= 65536, utf16data.push(55296 | value >> 10), utf16data.push(56320 | value & 1023));
      }
    }
    commitRead(length5, value) {
      return this.offset += length5, value;
    }
  };
  function createDestroyedProxy2(type) {
    return new Proxy({}, { get(_, param) {
      if (param === "isDestroyed")
        return true;
      throw new Error(`Cannot read '${param}' of destroyed ${type}`);
    }, set(_, param) {
      throw new Error(`Cannot write '${param}' of destroyed ${type}`);
    } });
  }
  var DestroyedComponentInstance = createDestroyedProxy2("component");
  function resetComponentProperties(record) {
    let properties = record.constructor.Properties;
    if (properties)
      for (let name in properties) {
        let property2 = properties[name], cloner = property2.cloner ?? defaultPropertyCloner;
        record[name] = cloner.clone(property2.type, property2.default);
      }
  }
  function setupComponentClass(ctor) {
    inheritProperties(ctor);
    for (let name in ctor.Properties) {
      let prop = ctor.Properties[name], record = null;
      switch (prop.type) {
        case 17:
          record = prop.record;
          break;
        case 16:
          record = prop.element?.record;
          break;
        default:
          break;
      }
      record && !record._propertyOrder && setupComponentClass(record);
    }
    _setupDefaults(ctor), _setPropertyOrder(ctor);
  }
  var ComponentPropertyDecoder = class {
    scene;
    offsets;
    constructor(scene, offsets) {
      this.scene = scene, this.offsets = offsets;
    }
    decode(cbor, component) {
      let ctor = component.constructor;
      ctor._propertyOrder || setupComponentClass(ctor);
      let typeInfo = cbor.readTypeInfo();
      if (ctor === BrokenComponent)
        return cbor.readItem(typeInfo);
      if (getType(typeInfo) !== 0)
        return this._error(`${component} parameters not encoded as an array.`), cbor.readItem(typeInfo);
      let paramNames = ctor._propertyOrder, count = cbor.readArrayLength(typeInfo);
      if (count !== paramNames.length)
        return this._error(`${component} has ${count} parameters encoded, but expected ${paramNames.length}`), cbor.readItem(typeInfo, count);
      for (let j = 0; j < count; ++j) {
        let name = paramNames[j], property2 = ctor.Properties[name];
        component[name] = this.decodeProperty(cbor, name, property2);
      }
    }
    decodeProperty(cbor, name, property2) {
      let typeInfo = cbor.readTypeInfo();
      if (property2.type === 17)
        return this.decodeRecordProperty(cbor, name, property2, typeInfo);
      if (property2.type === 16)
        return this.decodeArrayProperty(cbor, name, property2, typeInfo);
      let value = cbor.readItem(typeInfo);
      if (value === void 0)
        return value = (property2.cloner ?? defaultPropertyCloner).clone(property2.type, property2.default), value;
      typeof value == "number" && (value += this.offsets[property2.type]);
      let engine = this.scene.engine;
      switch (property2.type) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
        case 13:
        case 14:
        case 15:
          return value;
        case 6: {
          let wasm = engine.wasm;
          return value ? this.scene.wrap(wasm._wl_object_id(this.scene._index, value)) : null;
        }
        case 7:
          return engine.meshes.wrap(value);
        case 8:
          return engine.textures.wrap(value);
        case 9:
          return engine.materials.wrap(value);
        case 18:
          return engine.particleEffects.wrap(value);
        case 10:
          return this.scene.animations.wrap(value);
        case 11:
          return this.scene.skins.wrap(value);
        case 12: {
          let max3 = (1 << value.BYTES_PER_ELEMENT * 8) - 1;
          return Float32Array.from(value, (f, _) => f / max3);
        }
        case 19:
          return engine.audioClips.wrap(value);
      }
    }
    decodeRecordProperty(cbor, name, property2, typeInfo) {
      let cborType = getType(typeInfo);
      if (cborType !== 0 && cborType !== 2)
        return this._error(`Record parameter '${name}' not serialized as an array`), cbor.readItem(typeInfo), null;
      let record = property2.record;
      if (!record)
        return this._error(`Record parameter '${name}' .record is undefined`), cbor.readItem(typeInfo), null;
      record._propertyOrder || setupComponentClass(record);
      let propertyOrder = record._propertyOrder, count = cbor.readArrayLength(typeInfo);
      if (isUndefined(cborType, count))
        return (property2.cloner ?? defaultPropertyCloner).clone(property2.type, property2.default);
      let result = new record();
      if (count !== propertyOrder.length) {
        let propsCount = propertyOrder.length;
        return this._error(`Record parameter ${name} has ${count} sub-parameters encoded, but expected ${propsCount}`), cbor.readItem(typeInfo, count), result;
      }
      let order = record._propertyOrder;
      for (let i = 0; i < order.length; ++i) {
        let key = order[i], prop = record.Properties[key];
        result[key] = this.decodeProperty(cbor, key, prop);
      }
      return result;
    }
    decodeArrayProperty(cbor, name, property2, typeInfo) {
      let log = this.scene.engine.log, cborType = getType(typeInfo);
      if (cborType !== 0 && cborType !== 2)
        return this._error(`Array parameter '${name}' not serialized as an array`), cbor.readItem(typeInfo), [];
      if (!property2.element)
        return this._error(`Array parameter '${name}' .element property is undefined`), cbor.readItem(typeInfo), [];
      let count = cbor.readArrayLength(typeInfo);
      if (isUndefined(cborType, count))
        return [];
      let result = new Array(count);
      for (let i = 0; i < count; ++i)
        result[i] = this.decodeProperty(cbor, name, property2.element);
      return result;
    }
    _error(msg) {
      this.scene.engine.log.error(0, msg);
    }
  };
  var ComponentDefaults = /* @__PURE__ */ new Map();
  for (let generator of Object.values(Property)) {
    let prop = generator(void 0);
    ComponentDefaults.set(prop.type, prop.default);
  }
  function _setupDefaults(ctor) {
    for (let name in ctor.Properties) {
      let p = ctor.Properties[name];
      if (p.type === 5)
        p.values?.length ? (typeof p.default != "number" && (p.default = p.values.indexOf(p.default)), (p.default < 0 || p.default >= p.values.length) && (p.default = 0)) : p.default = void 0;
      else if ((p.type === 12 || p.type === 13 || p.type === 14 || p.type === 15) && Array.isArray(p.default))
        p.default = Float32Array.from(p.default);
      else if (p.type === 17 && p.record)
        p.default = new p.record(), resetComponentProperties(p.default);
      else if (p.default === void 0) {
        let cloner = p.cloner ?? defaultPropertyCloner;
        p.default = cloner.clone(p.type, ComponentDefaults.get(p.type));
      }
      ctor.prototype[name] = p.default;
    }
  }
  function _setPropertyOrder(ctor) {
    ctor._propertyOrder = ctor.hasOwnProperty("Properties") ? Object.keys(ctor.Properties).sort() : [];
  }
  var DestroyedObjectInstance = createDestroyedProxy2("object");
  var LogTag = ((LogTag2) => (LogTag2[LogTag2.Engine = 0] = "Engine", LogTag2[LogTag2.Scene = 1] = "Scene", LogTag2[LogTag2.Component = 2] = "Component", LogTag2))(LogTag || {});
  var Collider = ((Collider2) => (Collider2[Collider2.Sphere = 0] = "Sphere", Collider2[Collider2.AxisAlignedBox = 1] = "AxisAlignedBox", Collider2[Collider2.Box = 2] = "Box", Collider2))(Collider || {});
  var Alignment = ((Alignment2) => (Alignment2[Alignment2.Left = 0] = "Left", Alignment2[Alignment2.Center = 1] = "Center", Alignment2[Alignment2.Right = 2] = "Right", Alignment2))(Alignment || {});
  var VerticalAlignment = ((VerticalAlignment2) => (VerticalAlignment2[VerticalAlignment2.Line = 0] = "Line", VerticalAlignment2[VerticalAlignment2.Middle = 1] = "Middle", VerticalAlignment2[VerticalAlignment2.Top = 2] = "Top", VerticalAlignment2[VerticalAlignment2.Bottom = 3] = "Bottom", VerticalAlignment2))(VerticalAlignment || {});
  var TextEffect = ((TextEffect2) => (TextEffect2[TextEffect2.None = 0] = "None", TextEffect2[TextEffect2.Outline = 1] = "Outline", TextEffect2[TextEffect2.Shadow = 2] = "Shadow", TextEffect2))(TextEffect || {});
  var TextWrapMode = ((TextWrapMode2) => (TextWrapMode2[TextWrapMode2.None = 0] = "None", TextWrapMode2[TextWrapMode2.Soft = 1] = "Soft", TextWrapMode2[TextWrapMode2.Hard = 2] = "Hard", TextWrapMode2[TextWrapMode2.Clip = 3] = "Clip", TextWrapMode2))(TextWrapMode || {});
  var InputType = ((InputType3) => (InputType3[InputType3.Head = 0] = "Head", InputType3[InputType3.EyeLeft = 1] = "EyeLeft", InputType3[InputType3.EyeRight = 2] = "EyeRight", InputType3[InputType3.ControllerLeft = 3] = "ControllerLeft", InputType3[InputType3.ControllerRight = 4] = "ControllerRight", InputType3[InputType3.RayLeft = 5] = "RayLeft", InputType3[InputType3.RayRight = 6] = "RayRight", InputType3))(InputType || {});
  var ProjectionType = ((ProjectionType2) => (ProjectionType2[ProjectionType2.Perspective = 0] = "Perspective", ProjectionType2[ProjectionType2.Orthographic = 1] = "Orthographic", ProjectionType2))(ProjectionType || {});
  var LightType = ((LightType2) => (LightType2[LightType2.Point = 0] = "Point", LightType2[LightType2.Spot = 1] = "Spot", LightType2[LightType2.Sun = 2] = "Sun", LightType2))(LightType || {});
  var AnimationState = ((AnimationState2) => (AnimationState2[AnimationState2.Playing = 0] = "Playing", AnimationState2[AnimationState2.Paused = 1] = "Paused", AnimationState2[AnimationState2.Stopped = 2] = "Stopped", AnimationState2))(AnimationState || {});
  var RootMotionMode = ((RootMotionMode2) => (RootMotionMode2[RootMotionMode2.None = 0] = "None", RootMotionMode2[RootMotionMode2.ApplyToOwner = 1] = "ApplyToOwner", RootMotionMode2[RootMotionMode2.Script = 2] = "Script", RootMotionMode2))(RootMotionMode || {});
  var ForceMode = ((ForceMode2) => (ForceMode2[ForceMode2.Force = 0] = "Force", ForceMode2[ForceMode2.Impulse = 1] = "Impulse", ForceMode2[ForceMode2.VelocityChange = 2] = "VelocityChange", ForceMode2[ForceMode2.Acceleration = 3] = "Acceleration", ForceMode2))(ForceMode || {});
  var CollisionEventType = ((CollisionEventType2) => (CollisionEventType2[CollisionEventType2.Touch = 0] = "Touch", CollisionEventType2[CollisionEventType2.TouchLost = 1] = "TouchLost", CollisionEventType2[CollisionEventType2.TriggerTouch = 2] = "TriggerTouch", CollisionEventType2[CollisionEventType2.TriggerTouchLost = 3] = "TriggerTouchLost", CollisionEventType2))(CollisionEventType || {});
  var Shape = ((Shape2) => (Shape2[Shape2.None = 0] = "None", Shape2[Shape2.Sphere = 1] = "Sphere", Shape2[Shape2.Capsule = 2] = "Capsule", Shape2[Shape2.Box = 3] = "Box", Shape2[Shape2.Plane = 4] = "Plane", Shape2[Shape2.ConvexMesh = 5] = "ConvexMesh", Shape2[Shape2.TriangleMesh = 6] = "TriangleMesh", Shape2))(Shape || {});
  var MeshAttribute = ((MeshAttribute2) => (MeshAttribute2[MeshAttribute2.Position = 0] = "Position", MeshAttribute2[MeshAttribute2.Tangent = 1] = "Tangent", MeshAttribute2[MeshAttribute2.Normal = 2] = "Normal", MeshAttribute2[MeshAttribute2.TextureCoordinate = 3] = "TextureCoordinate", MeshAttribute2[MeshAttribute2.Color = 4] = "Color", MeshAttribute2[MeshAttribute2.JointId = 5] = "JointId", MeshAttribute2[MeshAttribute2.JointWeight = 6] = "JointWeight", MeshAttribute2[MeshAttribute2.SecondaryTextureCoordinate = 7] = "SecondaryTextureCoordinate", MeshAttribute2))(MeshAttribute || {});
  var GraphicsApi = ((GraphicsApi2) => (GraphicsApi2[GraphicsApi2.WebGL2 = 0] = "WebGL2", GraphicsApi2[GraphicsApi2.WebGPU = 1] = "WebGPU", GraphicsApi2))(GraphicsApi || {});
  function isMeshShape(shape) {
    return shape === 5 || shape === 6;
  }
  function isBaseComponentClass(value) {
    return !!value && value.hasOwnProperty("_isBaseComponent") && value._isBaseComponent;
  }
  var SQRT_3 = Math.sqrt(3);
  var _a;
  var Component3 = (_a = class {
    static _pack(scene, id) {
      return scene << 22 | id;
    }
    static _inheritProperties() {
      inheritProperties(this);
    }
    _manager;
    _id;
    _localId;
    _object;
    _indexInSystem = null;
    _scene;
    constructor(scene, manager = -1, id = -1) {
      this._scene = scene, this._manager = manager, this._localId = id, this._id = _a._pack(scene._index, id), this._object = null;
    }
    get scene() {
      return this._scene;
    }
    get engine() {
      return this._scene.engine;
    }
    get type() {
      return this.constructor.TypeName;
    }
    get object() {
      if (!this._object) {
        let objectId = this.engine.wasm._wl_component_get_object(this._manager, this._id);
        this._object = this._scene.wrap(objectId);
      }
      return this._object;
    }
    set active(active) {
      this.engine.wasm._wl_component_setActive(this._manager, this._id, active);
    }
    get active() {
      return this.markedActive && this._scene.isActive;
    }
    get markedActive() {
      return this.engine.wasm._wl_component_isActive(this._manager, this._id) != 0;
    }
    copy(src) {
      let properties = this.constructor.Properties;
      if (!properties)
        return this;
      for (let name in properties) {
        let property2 = properties[name], value = src[name];
        if (value === void 0)
          continue;
        let cloner = property2.cloner ?? defaultPropertyCloner;
        this[name] = cloner.clone(property2.type, value);
      }
      return this;
    }
    destroy() {
      let manager = this._manager;
      manager < 0 || this._id < 0 || this.engine.wasm._wl_component_remove(manager, this._id);
    }
    equals(otherComponent) {
      return otherComponent ? this._manager === otherComponent._manager && this._id === otherComponent._id : false;
    }
    resetProperties() {
      return resetComponentProperties(this), this;
    }
    reset() {
      return this.resetProperties();
    }
    validateProperties() {
      let ctor = this.constructor;
      if (ctor.Properties) {
        for (let name in ctor.Properties)
          if (ctor.Properties[name].required && !this[name])
            throw new Error(`Property '${name}' is required but was not initialized`);
      }
    }
    toString() {
      return this.isDestroyed ? "Component(destroyed)" : `Component('${this.type}', ${this._localId})`;
    }
    get isDestroyed() {
      return this._id < 0;
    }
    _copy(src, offsetsPtr, copyInfoPtr) {
      let wasm = this.engine.wasm, offsets = wasm.HEAPU32, offsetsStart = offsetsPtr >>> 2, copyInfoStart = copyInfoPtr >>> 1, srcRootIndex = wasm.HEAPU16[copyInfoStart], srcRootSize = wasm.HEAPU16[copyInfoStart + 1], dstRootIndex = wasm.HEAPU16[copyInfoStart + 2], destScene = this._scene, ctor = this.constructor;
      for (let name in ctor.Properties) {
        let value = src[name];
        if (value === null) {
          this[name] = null;
          continue;
        }
        let prop = ctor.Properties[name], offset2 = offsets[offsetsStart + prop.type], retargeted = null;
        switch (prop.type) {
          case 6: {
            let index = wasm._wl_object_index(value._id) + offset2, dist3 = index - srcRootIndex;
            dist3 >= 0 && dist3 <= srcRootSize && (index = dstRootIndex + dist3);
            let id = wasm._wl_object_id(destScene._index, index);
            retargeted = destScene.wrap(id);
            break;
          }
          case 10:
            retargeted = destScene.animations.wrap(offset2 + value._index);
            break;
          case 11:
            retargeted = destScene.skins.wrap(offset2 + value._index);
            break;
          default:
            retargeted = (prop.cloner ?? defaultPropertyCloner).clone(prop.type, value);
            break;
        }
        this[name] = retargeted;
      }
      return this;
    }
    _triggerInit() {
      if (this.init)
        try {
          this.init();
        } catch (e) {
          this.engine.log.error(2, `Exception during ${this.type} init() on object ${this.object.name}`), this.engine.log.error(2, e);
        }
      let oldActivate = this.onActivate;
      this.onActivate = function() {
        this.onActivate = oldActivate;
        let failed = false;
        try {
          this.validateProperties();
        } catch (e) {
          this.engine.log.error(2, `Exception during ${this.type} validateProperties() on object ${this.object.name}`), this.engine.log.error(2, e), failed = true;
        }
        try {
          this.start?.();
        } catch (e) {
          this.engine.log.error(2, `Exception during ${this.type} start() on object ${this.object.name}`), this.engine.log.error(2, e), failed = true;
        }
        if (failed || !this.markedActive) {
          failed && (this.active = false);
          return;
        }
        if (this.onActivate)
          try {
            this.onActivate();
          } catch (e) {
            this.engine.log.error(2, `Exception during ${this.type} onActivate() on object ${this.object.name}`), this.engine.log.error(2, e);
          }
      };
    }
    _triggerUpdate(dt) {
      if (this.update)
        try {
          this.update(dt);
        } catch (e) {
          this.engine.log.error(2, `Exception during ${this.type} update() on object ${this.object.name}`), this.engine.log.error(2, e), this.engine.wasm._deactivate_component_on_error && (this.active = false);
        }
    }
    _triggerOnActivate() {
      if (this.onActivate)
        try {
          this.onActivate();
        } catch (e) {
          this.engine.log.error(2, `Exception during ${this.type} onActivate() on object ${this.object.name}`), this.engine.log.error(2, e);
        }
    }
    _triggerOnDeactivate() {
      if (this.onDeactivate)
        try {
          this.onDeactivate();
        } catch (e) {
          this.engine.log.error(2, `Exception during ${this.type} onDeactivate() on object ${this.object.name}`), this.engine.log.error(2, e);
        }
    }
    _triggerOnDestroy() {
      try {
        this.onDestroy && this.onDestroy();
      } catch (e) {
        this.engine.log.error(2, `Exception during ${this.type} onDestroy() on object ${this.object.name}`), this.engine.log.error(2, e);
      }
      this._scene._components.destroy(this);
    }
  }, __publicField(_a, "_isBaseComponent", true), __publicField(_a, "_propertyOrder", []), __publicField(_a, "TypeName"), __publicField(_a, "Properties"), __publicField(_a, "InheritProperties"), __publicField(_a, "onRegister"), __publicField(_a, "UpdateAfter"), __publicField(_a, "UpdateBefore"), _a);
  var _a2;
  var BrokenComponent = (_a2 = class extends Component3 {
  }, __publicField(_a2, "TypeName", "__broken-component__"), _a2);
  function inheritProperties(target) {
    let chain = [], curr = target;
    for (; curr && !isBaseComponentClass(curr); ) {
      let comp = curr;
      if (!(comp.hasOwnProperty("InheritProperties") ? comp.InheritProperties : true))
        break;
      comp.hasOwnProperty("Properties") && chain.push(comp), curr = Object.getPrototypeOf(curr);
    }
    if (!chain.length || chain.length === 1 && chain[0] === target)
      return;
    let merged = {};
    for (let i = chain.length - 1; i >= 0; --i)
      Object.assign(merged, chain[i].Properties);
    target.Properties = merged;
  }
  var _a3;
  var CollisionComponent = (_a3 = class extends Component3 {
    getExtents(out = new Float32Array(3)) {
      let wasm = this.engine.wasm, ptr = wasm._wl_collision_component_get_extents(this._id) / 4;
      return out[0] = wasm.HEAPF32[ptr], out[1] = wasm.HEAPF32[ptr + 1], out[2] = wasm.HEAPF32[ptr + 2], out;
    }
    get collider() {
      return this.engine.wasm._wl_collision_component_get_collider(this._id);
    }
    set collider(collider) {
      this.engine.wasm._wl_collision_component_set_collider(this._id, collider);
    }
    get extents() {
      let wasm = this.engine.wasm;
      return new Float32Array(wasm.HEAPF32.buffer, wasm._wl_collision_component_get_extents(this._id), 3);
    }
    set extents(extents) {
      let wasm = this.engine.wasm, ptr = wasm._wl_collision_component_get_extents(this._id) / 4;
      wasm.HEAPF32[ptr] = extents[0], wasm.HEAPF32[ptr + 1] = extents[1], wasm.HEAPF32[ptr + 2] = extents[2];
    }
    get radius() {
      let wasm = this.engine.wasm;
      if (this.collider === 0)
        return wasm.HEAPF32[wasm._wl_collision_component_get_extents(this._id) >> 2];
      let extents = new Float32Array(wasm.HEAPF32.buffer, wasm._wl_collision_component_get_extents(this._id), 3), x2 = extents[0] * extents[0], y2 = extents[1] * extents[1], z2 = extents[2] * extents[2];
      return Math.sqrt(x2 + y2 + z2) / 2;
    }
    set radius(radius) {
      let length5 = this.collider === 0 ? radius : 2 * radius / SQRT_3;
      this.extents.set([length5, length5, length5]);
    }
    get group() {
      return this.engine.wasm._wl_collision_component_get_group(this._id);
    }
    set group(group) {
      this.engine.wasm._wl_collision_component_set_group(this._id, group);
    }
    set visualize(b) {
      this.engine.wasm._wl_collision_component_set_visualize(this._id, b);
    }
    get visualize() {
      return !!this.engine.wasm._wl_collision_component_get_visualize(this._id);
    }
    queryOverlaps() {
      let count = this.engine.wasm._wl_collision_component_query_overlaps(this._id, this.engine.wasm._tempMem, this.engine.wasm._tempMemSize >> 1), overlaps = new Array(count);
      for (let i = 0; i < count; ++i) {
        let id = this.engine.wasm._tempMemUint16[i];
        overlaps[i] = this._scene._components.wrapCollision(id);
      }
      return overlaps;
    }
  }, __publicField(_a3, "TypeName", "collision"), _a3);
  __decorateClass([nativeProperty()], CollisionComponent.prototype, "collider", 1), __decorateClass([nativeProperty()], CollisionComponent.prototype, "extents", 1), __decorateClass([nativeProperty()], CollisionComponent.prototype, "group", 1), __decorateClass([nativeProperty()], CollisionComponent.prototype, "visualize", 1);
  var _a4;
  var TextComponent = (_a4 = class extends Component3 {
    get alignment() {
      return this.engine.wasm._wl_text_component_get_horizontal_alignment(this._id);
    }
    set alignment(alignment) {
      this.engine.wasm._wl_text_component_set_horizontal_alignment(this._id, alignment);
    }
    get verticalAlignment() {
      return this.engine.wasm._wl_text_component_get_vertical_alignment(this._id);
    }
    set verticalAlignment(verticalAlignment) {
      this.engine.wasm._wl_text_component_set_vertical_alignment(this._id, verticalAlignment);
    }
    get justification() {
      return this.verticalAlignment;
    }
    set justification(justification) {
      this.verticalAlignment = justification;
    }
    get justified() {
      return !!this.engine.wasm._wl_text_component_get_justified(this._id);
    }
    set justified(justified) {
      this.engine.wasm._wl_text_component_set_justified(this._id, justified);
    }
    get characterSpacing() {
      return this.engine.wasm._wl_text_component_get_character_spacing(this._id);
    }
    set characterSpacing(spacing) {
      this.engine.wasm._wl_text_component_set_character_spacing(this._id, spacing);
    }
    get lineSpacing() {
      return this.engine.wasm._wl_text_component_get_line_spacing(this._id);
    }
    set lineSpacing(spacing) {
      this.engine.wasm._wl_text_component_set_line_spacing(this._id, spacing);
    }
    get effect() {
      return this.engine.wasm._wl_text_component_get_effect(this._id);
    }
    set effect(effect) {
      this.engine.wasm._wl_text_component_set_effect(this._id, effect);
    }
    get effectOffset() {
      return this.getEffectOffset();
    }
    set effectOffset(offset2) {
      this.setEffectOffset(offset2);
    }
    getEffectOffset(out = new Float32Array(2)) {
      let wasm = this.engine.wasm;
      return wasm._wl_text_component_get_effectOffset(this._id, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out;
    }
    setEffectOffset(offset2) {
      let wasm = this.engine.wasm;
      wasm._tempMemFloat.set(offset2), wasm._wl_text_component_set_effectOffset(this._id, wasm._tempMem);
    }
    get wrapMode() {
      return this.engine.wasm._wl_text_component_get_wrapMode(this._id);
    }
    set wrapMode(wrapMode) {
      this.engine.wasm._wl_text_component_set_wrapMode(this._id, wrapMode);
    }
    get wrapWidth() {
      return this.engine.wasm._wl_text_component_get_wrapWidth(this._id);
    }
    set wrapWidth(width) {
      this.engine.wasm._wl_text_component_set_wrapWidth(this._id, width);
    }
    get text() {
      let wasm = this.engine.wasm, ptr = wasm._wl_text_component_get_text(this._id);
      return wasm.UTF8ToString(ptr);
    }
    set text(text) {
      let wasm = this.engine.wasm;
      wasm._wl_text_component_set_text(this._id, wasm.tempUTF8(text.toString()));
    }
    set material(material) {
      let matIndex = material ? material._id : 0;
      this.engine.wasm._wl_text_component_set_material(this._id, matIndex);
    }
    get material() {
      let index = this.engine.wasm._wl_text_component_get_material(this._id);
      return this.engine.materials.wrap(index);
    }
    getBoundingBoxForText(text, out = new Float32Array(4)) {
      let wasm = this.engine.wasm, textPtr = wasm.tempUTF8(text, 4 * 4);
      return this.engine.wasm._wl_text_component_get_boundingBox(this._id, textPtr, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out[2] = wasm._tempMemFloat[2], out[3] = wasm._tempMemFloat[3], out;
    }
    getBoundingBox(out = new Float32Array(4)) {
      let wasm = this.engine.wasm;
      return this.engine.wasm._wl_text_component_get_boundingBox(this._id, 0, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out[2] = wasm._tempMemFloat[2], out[3] = wasm._tempMemFloat[3], out;
    }
  }, __publicField(_a4, "TypeName", "text"), _a4);
  __decorateClass([nativeProperty()], TextComponent.prototype, "alignment", 1), __decorateClass([nativeProperty()], TextComponent.prototype, "verticalAlignment", 1), __decorateClass([nativeProperty()], TextComponent.prototype, "justification", 1), __decorateClass([nativeProperty()], TextComponent.prototype, "justified", 1), __decorateClass([nativeProperty()], TextComponent.prototype, "characterSpacing", 1), __decorateClass([nativeProperty()], TextComponent.prototype, "lineSpacing", 1), __decorateClass([nativeProperty()], TextComponent.prototype, "effect", 1), __decorateClass([nativeProperty()], TextComponent.prototype, "effectOffset", 1), __decorateClass([nativeProperty()], TextComponent.prototype, "wrapMode", 1), __decorateClass([nativeProperty()], TextComponent.prototype, "wrapWidth", 1), __decorateClass([nativeProperty()], TextComponent.prototype, "text", 1), __decorateClass([nativeProperty()], TextComponent.prototype, "material", 1);
  var _a5;
  var ViewComponent = (_a5 = class extends Component3 {
    get projectionType() {
      return this.engine.wasm._wl_view_component_get_projectionType(this._id);
    }
    set projectionType(type) {
      this.engine.wasm._wl_view_component_set_projectionType(this._id, type);
    }
    getProjectionMatrix(out = new Float32Array(16)) {
      let wasm = this.engine.wasm;
      wasm.requireTempMem(16 * 4), wasm._wl_view_component_get_projectionMatrix(this._id, wasm._tempMem);
      for (let i = 0; i < 16; ++i)
        out[i] = wasm._tempMemFloat[i];
      return out;
    }
    get projectionMatrix() {
      return this.getProjectionMatrix();
    }
    _setProjectionMatrix(v) {
      let wasm = this._scene.engine.wasm;
      wasm.requireTempMem(16 * 4), wasm._tempMemFloat.set(v), wasm._wl_view_component_set_projectionMatrix(this._id, wasm._tempMem);
    }
    _generateProjectionMatrix() {
      this._scene.engine.wasm._wl_view_component_generate_projectionMatrix(this._id);
    }
    get near() {
      return this.engine.wasm._wl_view_component_get_near(this._id);
    }
    set near(near) {
      this.engine.wasm._wl_view_component_set_near(this._id, near), this.engine.xr && this.scene.isActive && this.active && this.engine.webxr.updateProjectionParams(near, this.far);
    }
    get far() {
      return this.engine.wasm._wl_view_component_get_far(this._id);
    }
    set far(far) {
      this.engine.wasm._wl_view_component_set_far(this._id, far), this.engine.xr && this.scene.isActive && this.active && this.engine.webxr.updateProjectionParams(this.near, far);
    }
    get fov() {
      return this.engine.wasm._wl_view_component_get_fov(this._id);
    }
    set fov(fov) {
      this.engine.wasm._wl_view_component_set_fov(this._id, fov);
    }
    getViewport(out = new Int32Array(4)) {
      let wasm = this.engine.wasm, ptr = wasm._wl_view_component_get_viewport(this._id) / 4;
      for (let i = 0; i < 4; ++i)
        out[i] = wasm.HEAP32[ptr + i];
      return out;
    }
    get viewport() {
      return this.getViewport();
    }
    _setViewport(x, y, width, height) {
      this._scene.engine.wasm._wl_view_component_set_viewport(this._id, x, y, width, height);
    }
    get extent() {
      return this.engine.wasm._wl_view_component_get_extent(this._id);
    }
    set extent(extent) {
      this.engine.wasm._wl_view_component_set_extent(this._id, extent);
    }
    get exposure() {
      return this.engine.wasm._wl_view_component_get_exposure(this._id);
    }
    set exposure(exposure) {
      this.engine.wasm._wl_view_component_set_exposure(this._id, exposure);
    }
    getDirectionForScreenPosition(x, y, out = new Float32Array(3)) {
      let wasm = this.engine.wasm;
      return this.getViewport(wasm._tempMemInt), x = (x + 0.5) / Math.max(wasm._tempMemInt[2], 1), y = (y + 0.5) / Math.max(wasm._tempMemInt[3], 1), x = x * 2 - 1, y = -y * 2 + 1, wasm._wl_view_component_get_directionForScreenPosition(this._id, x, y, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out[2] = wasm._tempMemFloat[2], out;
    }
  }, __publicField(_a5, "TypeName", "view"), _a5);
  __decorateClass([nativeProperty()], ViewComponent.prototype, "projectionType", 1), __decorateClass([enumerable()], ViewComponent.prototype, "projectionMatrix", 1), __decorateClass([nativeProperty()], ViewComponent.prototype, "near", 1), __decorateClass([nativeProperty()], ViewComponent.prototype, "far", 1), __decorateClass([nativeProperty()], ViewComponent.prototype, "fov", 1), __decorateClass([enumerable()], ViewComponent.prototype, "viewport", 1), __decorateClass([nativeProperty()], ViewComponent.prototype, "extent", 1), __decorateClass([nativeProperty()], ViewComponent.prototype, "exposure", 1);
  var _a6;
  var InputComponent = (_a6 = class extends Component3 {
    get inputType() {
      return this.engine.wasm._wl_input_component_get_type(this._id);
    }
    set inputType(type) {
      this.engine.wasm._wl_input_component_set_type(this._id, type);
    }
    get xrInputSource() {
      let xr = this.engine.xr;
      if (!xr)
        return null;
      for (let inputSource of xr.session.inputSources)
        if (inputSource.handedness == this.handedness)
          return inputSource;
      return null;
    }
    get handedness() {
      let inputType = this.inputType;
      return inputType == 4 || inputType == 6 || inputType == 2 ? "right" : inputType == 3 || inputType == 5 || inputType == 1 ? "left" : null;
    }
  }, __publicField(_a6, "TypeName", "input"), _a6);
  __decorateClass([nativeProperty()], InputComponent.prototype, "inputType", 1), __decorateClass([enumerable()], InputComponent.prototype, "xrInputSource", 1), __decorateClass([enumerable()], InputComponent.prototype, "handedness", 1);
  var _a7;
  var LightComponent = (_a7 = class extends Component3 {
    getColor(out = new Float32Array(3)) {
      let wasm = this.engine.wasm, ptr = wasm._wl_light_component_get_color(this._id) / 4;
      return out[0] = wasm.HEAPF32[ptr], out[1] = wasm.HEAPF32[ptr + 1], out[2] = wasm.HEAPF32[ptr + 2], out;
    }
    setColor(c) {
      let wasm = this.engine.wasm, ptr = wasm._wl_light_component_get_color(this._id) / 4;
      wasm.HEAPF32[ptr] = c[0], wasm.HEAPF32[ptr + 1] = c[1], wasm.HEAPF32[ptr + 2] = c[2];
    }
    get color() {
      let wasm = this.engine.wasm;
      return new Float32Array(wasm.HEAPF32.buffer, wasm._wl_light_component_get_color(this._id), 3);
    }
    set color(c) {
      this.color.set(c);
    }
    get lightType() {
      return this.engine.wasm._wl_light_component_get_type(this._id);
    }
    set lightType(t) {
      this.engine.wasm._wl_light_component_set_type(this._id, t);
    }
    get intensity() {
      return this.engine.wasm._wl_light_component_get_intensity(this._id);
    }
    set intensity(intensity) {
      this.engine.wasm._wl_light_component_set_intensity(this._id, intensity);
    }
    get outerAngle() {
      return this.engine.wasm._wl_light_component_get_outerAngle(this._id);
    }
    set outerAngle(angle2) {
      this.engine.wasm._wl_light_component_set_outerAngle(this._id, angle2);
    }
    get innerAngle() {
      return this.engine.wasm._wl_light_component_get_innerAngle(this._id);
    }
    set innerAngle(angle2) {
      this.engine.wasm._wl_light_component_set_innerAngle(this._id, angle2);
    }
    get shadows() {
      return !!this.engine.wasm._wl_light_component_get_shadows(this._id);
    }
    set shadows(b) {
      this.engine.wasm._wl_light_component_set_shadows(this._id, b);
    }
    get shadowRange() {
      return this.engine.wasm._wl_light_component_get_shadowRange(this._id);
    }
    set shadowRange(range) {
      this.engine.wasm._wl_light_component_set_shadowRange(this._id, range);
    }
    get shadowBias() {
      return this.engine.wasm._wl_light_component_get_shadowBias(this._id);
    }
    set shadowBias(bias) {
      this.engine.wasm._wl_light_component_set_shadowBias(this._id, bias);
    }
    get shadowNormalBias() {
      return this.engine.wasm._wl_light_component_get_shadowNormalBias(this._id);
    }
    set shadowNormalBias(bias) {
      this.engine.wasm._wl_light_component_set_shadowNormalBias(this._id, bias);
    }
    get shadowTexelSize() {
      return this.engine.wasm._wl_light_component_get_shadowTexelSize(this._id);
    }
    set shadowTexelSize(size) {
      this.engine.wasm._wl_light_component_set_shadowTexelSize(this._id, size);
    }
    get cascadeCount() {
      return this.engine.wasm._wl_light_component_get_cascadeCount(this._id);
    }
    set cascadeCount(count) {
      this.engine.wasm._wl_light_component_set_cascadeCount(this._id, count);
    }
  }, __publicField(_a7, "TypeName", "light"), _a7);
  __decorateClass([nativeProperty()], LightComponent.prototype, "color", 1), __decorateClass([nativeProperty()], LightComponent.prototype, "lightType", 1), __decorateClass([nativeProperty()], LightComponent.prototype, "intensity", 1), __decorateClass([nativeProperty()], LightComponent.prototype, "outerAngle", 1), __decorateClass([nativeProperty()], LightComponent.prototype, "innerAngle", 1), __decorateClass([nativeProperty()], LightComponent.prototype, "shadows", 1), __decorateClass([nativeProperty()], LightComponent.prototype, "shadowRange", 1), __decorateClass([nativeProperty()], LightComponent.prototype, "shadowBias", 1), __decorateClass([nativeProperty()], LightComponent.prototype, "shadowNormalBias", 1), __decorateClass([nativeProperty()], LightComponent.prototype, "shadowTexelSize", 1), __decorateClass([nativeProperty()], LightComponent.prototype, "cascadeCount", 1);
  var _a8;
  var AnimationComponent = (_a8 = class extends Component3 {
    onEvent = new Emitter();
    set animation(anim) {
      if (this.scene.assertOrigin(anim), anim instanceof AnimationGraph) {
        this.animationGraph = anim;
        return;
      }
      this.engine.wasm._wl_animation_component_set_animation(this._id, anim ? anim._id : 0);
    }
    get animation() {
      let index = this.engine.wasm._wl_animation_component_get_animation(this._id);
      return this._scene.animations.wrap(index);
    }
    get animationGraph() {
      let index = this.engine.wasm._wl_animation_component_get_animationGraph(this._id);
      return this.scene.animationsGraphs.wrap(index);
    }
    set animationGraph(graph) {
      this.engine.wasm._wl_animation_component_set_animationGraph(this._id, graph ? graph._id : 0);
    }
    set playCount(playCount) {
      this.engine.wasm._wl_animation_component_set_playCount(this._id, playCount);
    }
    get playCount() {
      return this.engine.wasm._wl_animation_component_get_playCount(this._id);
    }
    set speed(speed) {
      this.engine.wasm._wl_animation_component_set_speed(this._id, speed);
    }
    get speed() {
      return this.engine.wasm._wl_animation_component_get_speed(this._id);
    }
    get state() {
      return this.engine.wasm._wl_animation_component_state(this._id);
    }
    get rootMotionMode() {
      return this.engine.wasm._wl_animation_component_get_rootMotionMode(this._id);
    }
    set rootMotionMode(mode) {
      this.engine.wasm._wl_animation_component_set_rootMotionMode(this._id, mode);
    }
    get iteration() {
      return this.engine.wasm._wl_animation_component_get_iteration(this._id);
    }
    get position() {
      return this.engine.wasm._wl_animation_component_get_position(this._id);
    }
    get duration() {
      return this.engine.wasm._wl_animation_component_get_duration(this._id);
    }
    play() {
      this.engine.wasm._wl_animation_component_play(this._id);
    }
    stop() {
      this.engine.wasm._wl_animation_component_stop(this._id);
    }
    pause() {
      this.engine.wasm._wl_animation_component_pause(this._id);
    }
    getFloatParameter(name) {
      let wasm = this.engine.wasm, index = wasm._wl_animation_component_getGraphParamIndex(this._id, wasm.tempUTF8(name));
      if (index === -1)
        throw Error(`Missing parameter '${name}'`);
      return wasm._wl_animation_component_getGraphParamValue(this._id, index, wasm._tempMem), wasm._tempMemFloat[0];
    }
    setFloatParameter(name, value) {
      let wasm = this.engine.wasm, index = wasm._wl_animation_component_getGraphParamIndex(this._id, wasm.tempUTF8(name));
      if (index === -1)
        throw Error(`Missing parameter '${name}'`);
      wasm._tempMemFloat[0] = value, wasm._wl_animation_component_setGraphParamValue(this._id, index, wasm._tempMem);
    }
    getRootMotionTranslation(out = new Float32Array(3)) {
      let wasm = this.engine.wasm;
      return wasm._wl_animation_component_get_rootMotion_translation(this._id, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out[2] = wasm._tempMemFloat[2], out;
    }
    getRootMotionRotation(out = new Float32Array(3)) {
      let wasm = this.engine.wasm;
      return wasm._wl_animation_component_get_rootMotion_rotation(this._id, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out[2] = wasm._tempMemFloat[2], out;
    }
  }, __publicField(_a8, "TypeName", "animation"), _a8);
  __decorateClass([nativeProperty()], AnimationComponent.prototype, "animation", 1), __decorateClass([nativeProperty()], AnimationComponent.prototype, "animationGraph", 1), __decorateClass([nativeProperty()], AnimationComponent.prototype, "playCount", 1), __decorateClass([nativeProperty()], AnimationComponent.prototype, "speed", 1), __decorateClass([enumerable()], AnimationComponent.prototype, "state", 1), __decorateClass([nativeProperty()], AnimationComponent.prototype, "rootMotionMode", 1);
  var _a9;
  var MeshComponent = (_a9 = class extends Component3 {
    set material(material) {
      this.engine.wasm._wl_mesh_component_set_material(this._id, material ? material._id : 0);
    }
    get material() {
      let index = this.engine.wasm._wl_mesh_component_get_material(this._id);
      return this.engine.materials.wrap(index);
    }
    get mesh() {
      let index = this.engine.wasm._wl_mesh_component_get_mesh(this._id);
      return this.engine.meshes.wrap(index);
    }
    set mesh(mesh) {
      this.engine.wasm._wl_mesh_component_set_mesh(this._id, mesh?._id ?? 0);
    }
    get skin() {
      let index = this.engine.wasm._wl_mesh_component_get_skin(this._id);
      return this._scene.skins.wrap(index);
    }
    set skin(skin) {
      this.scene.assertOrigin(skin), this.engine.wasm._wl_mesh_component_set_skin(this._id, skin ? skin._id : 0);
    }
    get morphTargets() {
      let index = this.engine.wasm._wl_mesh_component_get_morph_targets(this._id);
      return this.engine.morphTargets.wrap(index);
    }
    set morphTargets(morphTargets) {
      this.engine.wasm._wl_mesh_component_set_morph_targets(this._id, morphTargets?._id ?? 0);
    }
    get morphTargetWeights() {
      return this.getMorphTargetWeights();
    }
    set morphTargetWeights(weights) {
      this.setMorphTargetWeights(weights);
    }
    getMorphTargetWeights(out) {
      let wasm = this.engine.wasm, count = wasm._wl_mesh_component_get_morph_target_weights(this._id, wasm._tempMem);
      out || (out = new Float32Array(count));
      for (let i = 0; i < count; ++i)
        out[i] = wasm._tempMemFloat[i];
      return out;
    }
    getMorphTargetWeight(target) {
      let count = this.morphTargets?.count ?? 0;
      if (target >= count)
        throw new Error(`Index ${target} is out of bounds for ${count} targets`);
      return this.engine.wasm._wl_mesh_component_get_morph_target_weight(this._id, target);
    }
    setMorphTargetWeights(weights) {
      let count = this.morphTargets?.count ?? 0;
      if (weights.length !== count)
        throw new Error(`Expected ${count} weights but got ${weights.length}`);
      let wasm = this.engine.wasm;
      wasm._tempMemFloat.set(weights), wasm._wl_mesh_component_set_morph_target_weights(this._id, wasm._tempMem, weights.length);
    }
    setMorphTargetWeight(target, weight) {
      let count = this.morphTargets?.count ?? 0;
      if (target >= count)
        throw new Error(`Index ${target} is out of bounds for ${count} targets`);
      this.engine.wasm._wl_mesh_component_set_morph_target_weight(this._id, target, weight);
    }
  }, __publicField(_a9, "TypeName", "mesh"), _a9);
  __decorateClass([nativeProperty()], MeshComponent.prototype, "material", 1), __decorateClass([nativeProperty()], MeshComponent.prototype, "mesh", 1), __decorateClass([nativeProperty()], MeshComponent.prototype, "skin", 1), __decorateClass([nativeProperty()], MeshComponent.prototype, "morphTargets", 1), __decorateClass([nativeProperty()], MeshComponent.prototype, "morphTargetWeights", 1);
  var ParticleReplacementPolicy = ((ParticleReplacementPolicy2) => (ParticleReplacementPolicy2[ParticleReplacementPolicy2.DontReplace = 0] = "DontReplace", ParticleReplacementPolicy2[ParticleReplacementPolicy2.ReplaceOldest = 1] = "ReplaceOldest", ParticleReplacementPolicy2))(ParticleReplacementPolicy || {});
  var _a10;
  var ParticleEffectComponent = (_a10 = class extends Component3 {
    get particleEffect() {
      let index = this.engine.wasm._wl_particleEffect_component_get_particleEffect(this._id);
      return this.engine.particleEffects.wrap(index);
    }
    set particleEffect(particleEffect) {
      this.engine.wasm._wl_particleEffect_component_set_particleEffect(this._id, particleEffect?._id ?? 0);
    }
    spawn(count = 1, lifetime = 0, replacementPolicy = 0) {
      if (lifetime ??= 0, count < 0)
        throw new Error("Particle count must be non-negative");
      if (lifetime < 0)
        throw new Error("Particle lifetime must be non-negative");
      return this.engine.wasm._wl_particleEffect_component_spawnParticles(this._id, count, lifetime, replacementPolicy);
    }
    get aliveCount() {
      return this.engine.wasm._wl_particleEffect_component_aliveCount(this._id);
    }
    get ids() {
      let offset2 = this.engine.wasm._wl_particleEffect_component_get_ids(this._id);
      return offset2 ? new Uint16Array(this.engine.wasm.HEAPU16.buffer, offset2, this.particleEffect.maxCount) : null;
    }
    get transforms() {
      let offset2 = this.engine.wasm._wl_particleEffect_component_get_transforms(this._id);
      return offset2 ? new AttributeAccessor(this.engine, { attribute: 0, offset: offset2, stride: 4 * 8, formatSize: 4 * 8, componentCount: 8, arraySize: 1, length: this.particleEffect.maxCount, bufferType: Float32Array }) : null;
    }
    get scalings() {
      let offset2 = this.engine.wasm._wl_particleEffect_component_get_scalings(this._id);
      return offset2 ? new AttributeAccessor(this.engine, { attribute: 0, offset: offset2, stride: 4 * 3, formatSize: 4 * 3, componentCount: 3, arraySize: 1, length: this.particleEffect.maxCount, bufferType: Float32Array }) : null;
    }
    get lifetimes() {
      let offset2 = this.engine.wasm._wl_particleEffect_component_get_lifetimes(this._id);
      return offset2 ? new AttributeAccessor(this.engine, { attribute: 0, offset: offset2, stride: 4 * 2, formatSize: 4 * 2, componentCount: 2, arraySize: 1, length: this.particleEffect.maxCount, bufferType: Float32Array }) : null;
    }
    get colors() {
      let offset2 = this.engine.wasm._wl_particleEffect_component_get_colors(this._id);
      return offset2 ? new AttributeAccessor(this.engine, { attribute: 0, offset: offset2, stride: 4 * 4, formatSize: 4 * 4, componentCount: 4, arraySize: 1, length: this.particleEffect.maxCount, bufferType: Float32Array }) : null;
    }
    get instanceData() {
      let offset2 = this.engine.wasm._wl_particleEffect_component_get_instanceData(this._id);
      return offset2 ? new AttributeAccessor(this.engine, { attribute: 0, offset: offset2, stride: 4 * 4, formatSize: 4 * 4, componentCount: 4, arraySize: 1, length: this.particleEffect.maxCount, bufferType: Float32Array }) : null;
    }
    update(count) {
      this.engine.wasm._wl_particleEffect_component_update(this._id, count);
    }
  }, __publicField(_a10, "TypeName", "particle-effect"), _a10);
  __decorateClass([nativeProperty()], ParticleEffectComponent.prototype, "particleEffect", 1);
  var LockAxis = ((LockAxis2) => (LockAxis2[LockAxis2.None = 0] = "None", LockAxis2[LockAxis2.X = 1] = "X", LockAxis2[LockAxis2.Y = 2] = "Y", LockAxis2[LockAxis2.Z = 4] = "Z", LockAxis2))(LockAxis || {});
  var _a11;
  var PhysXComponent = (_a11 = class extends Component3 {
    getTranslationOffset(out = new Float32Array(3)) {
      let wasm = this.engine.wasm;
      return wasm._wl_physx_component_get_offsetTranslation(this._id, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out[2] = wasm._tempMemFloat[2], out;
    }
    getRotationOffset(out = new Float32Array(4)) {
      let wasm = this.engine.wasm, ptr = wasm._wl_physx_component_get_offsetTransform(this._id) >> 2;
      return out[0] = wasm.HEAPF32[ptr], out[1] = wasm.HEAPF32[ptr + 1], out[2] = wasm.HEAPF32[ptr + 2], out[3] = wasm.HEAPF32[ptr + 3], out;
    }
    getExtents(out = new Float32Array(3)) {
      let wasm = this.engine.wasm, ptr = wasm._wl_physx_component_get_extents(this._id) / 4;
      return out[0] = wasm.HEAPF32[ptr], out[1] = wasm.HEAPF32[ptr + 1], out[2] = wasm.HEAPF32[ptr + 2], out;
    }
    getLinearVelocity(out = new Float32Array(3)) {
      let wasm = this.engine.wasm, tempMemFloat = wasm._tempMemFloat;
      return wasm._wl_physx_component_get_linearVelocity(this._id, wasm._tempMem), out[0] = tempMemFloat[0], out[1] = tempMemFloat[1], out[2] = tempMemFloat[2], out;
    }
    getAngularVelocity(out = new Float32Array(3)) {
      let wasm = this.engine.wasm, tempMemFloat = wasm._tempMemFloat;
      return wasm._wl_physx_component_get_angularVelocity(this._id, wasm._tempMem), out[0] = tempMemFloat[0], out[1] = tempMemFloat[1], out[2] = tempMemFloat[2], out;
    }
    set static(b) {
      this.engine.wasm._wl_physx_component_set_static(this._id, b);
    }
    get static() {
      return !!this.engine.wasm._wl_physx_component_get_static(this._id);
    }
    get translationOffset() {
      return this.getTranslationOffset();
    }
    set translationOffset(offset2) {
      this.engine.wasm._wl_physx_component_set_offsetTranslation(this._id, offset2[0], offset2[1], offset2[2]);
    }
    get rotationOffset() {
      return this.getRotationOffset();
    }
    set rotationOffset(offset2) {
      this.engine.wasm._wl_physx_component_set_offsetRotation(this._id, offset2[0], offset2[1], offset2[2], offset2[3]);
    }
    set kinematic(b) {
      this.engine.wasm._wl_physx_component_set_kinematic(this._id, b);
    }
    get kinematic() {
      return !!this.engine.wasm._wl_physx_component_get_kinematic(this._id);
    }
    set gravity(b) {
      this.engine.wasm._wl_physx_component_set_gravity(this._id, b);
    }
    get gravity() {
      return !!this.engine.wasm._wl_physx_component_get_gravity(this._id);
    }
    set simulate(b) {
      this.engine.wasm._wl_physx_component_set_simulate(this._id, b);
    }
    get simulate() {
      return !!this.engine.wasm._wl_physx_component_get_simulate(this._id);
    }
    set allowSimulation(b) {
      this.engine.wasm._wl_physx_component_set_allowSimulation(this._id, b);
    }
    get allowSimulation() {
      return !!this.engine.wasm._wl_physx_component_get_allowSimulation(this._id);
    }
    set allowQuery(b) {
      this.engine.wasm._wl_physx_component_set_allowQuery(this._id, b);
    }
    get allowQuery() {
      return !!this.engine.wasm._wl_physx_component_get_allowQuery(this._id);
    }
    set trigger(b) {
      this.engine.wasm._wl_physx_component_set_trigger(this._id, b);
    }
    get trigger() {
      return !!this.engine.wasm._wl_physx_component_get_trigger(this._id);
    }
    set visualize(b) {
      this.engine.wasm._wl_physx_component_set_visualize(this._id, b);
    }
    get visualize() {
      return !!this.engine.wasm._wl_physx_component_get_visualize(this._id);
    }
    set shape(s) {
      this.engine.wasm._wl_physx_component_set_shape(this._id, s);
    }
    get shape() {
      return this.engine.wasm._wl_physx_component_get_shape(this._id);
    }
    set shapeData(d) {
      d == null || !isMeshShape(this.shape) || this.engine.wasm._wl_physx_component_set_shape_data(this._id, d.index);
    }
    get shapeData() {
      return isMeshShape(this.shape) ? { index: this.engine.wasm._wl_physx_component_get_shape_data(this._id) } : null;
    }
    set extents(e) {
      this.extents.set(e);
    }
    get extents() {
      let wasm = this.engine.wasm, ptr = wasm._wl_physx_component_get_extents(this._id);
      return new Float32Array(wasm.HEAPF32.buffer, ptr, 3);
    }
    get staticFriction() {
      return this.engine.wasm._wl_physx_component_get_staticFriction(this._id);
    }
    set staticFriction(v) {
      this.engine.wasm._wl_physx_component_set_staticFriction(this._id, v);
    }
    get dynamicFriction() {
      return this.engine.wasm._wl_physx_component_get_dynamicFriction(this._id);
    }
    set dynamicFriction(v) {
      this.engine.wasm._wl_physx_component_set_dynamicFriction(this._id, v);
    }
    get bounciness() {
      return this.engine.wasm._wl_physx_component_get_bounciness(this._id);
    }
    set bounciness(v) {
      this.engine.wasm._wl_physx_component_set_bounciness(this._id, v);
    }
    get linearDamping() {
      return this.engine.wasm._wl_physx_component_get_linearDamping(this._id);
    }
    set linearDamping(v) {
      this.engine.wasm._wl_physx_component_set_linearDamping(this._id, v);
    }
    get angularDamping() {
      return this.engine.wasm._wl_physx_component_get_angularDamping(this._id);
    }
    set angularDamping(v) {
      this.engine.wasm._wl_physx_component_set_angularDamping(this._id, v);
    }
    set linearVelocity(v) {
      this.engine.wasm._wl_physx_component_set_linearVelocity(this._id, v[0], v[1], v[2]);
    }
    get linearVelocity() {
      let wasm = this.engine.wasm;
      return wasm._wl_physx_component_get_linearVelocity(this._id, wasm._tempMem), new Float32Array(wasm.HEAPF32.buffer, wasm._tempMem, 3);
    }
    set angularVelocity(v) {
      this.engine.wasm._wl_physx_component_set_angularVelocity(this._id, v[0], v[1], v[2]);
    }
    get angularVelocity() {
      let wasm = this.engine.wasm;
      return wasm._wl_physx_component_get_angularVelocity(this._id, wasm._tempMem), new Float32Array(wasm.HEAPF32.buffer, wasm._tempMem, 3);
    }
    set groupsMask(flags) {
      this.engine.wasm._wl_physx_component_set_groupsMask(this._id, flags);
    }
    get groupsMask() {
      return this.engine.wasm._wl_physx_component_get_groupsMask(this._id);
    }
    set blocksMask(flags) {
      this.engine.wasm._wl_physx_component_set_blocksMask(this._id, flags);
    }
    get blocksMask() {
      return this.engine.wasm._wl_physx_component_get_blocksMask(this._id);
    }
    set linearLockAxis(lock) {
      this.engine.wasm._wl_physx_component_set_linearLockAxis(this._id, lock);
    }
    get linearLockAxis() {
      return this.engine.wasm._wl_physx_component_get_linearLockAxis(this._id);
    }
    set angularLockAxis(lock) {
      this.engine.wasm._wl_physx_component_set_angularLockAxis(this._id, lock);
    }
    get angularLockAxis() {
      return this.engine.wasm._wl_physx_component_get_angularLockAxis(this._id);
    }
    set mass(m) {
      this.engine.wasm._wl_physx_component_set_mass(this._id, m);
    }
    get mass() {
      return this.engine.wasm._wl_physx_component_get_mass(this._id);
    }
    set massSpaceInertiaTensor(v) {
      this.engine.wasm._wl_physx_component_set_massSpaceInertiaTensor(this._id, v[0], v[1], v[2]);
    }
    set massSpaceInteriaTensor(v) {
      this.massSpaceInertiaTensor = v;
    }
    set sleepOnActivate(flag) {
      this.engine.wasm._wl_physx_component_set_sleepOnActivate(this._id, flag);
    }
    get sleepOnActivate() {
      return !!this.engine.wasm._wl_physx_component_get_sleepOnActivate(this._id);
    }
    addForce(f, m = 0, localForce = false, p, local = false) {
      let wasm = this.engine.wasm;
      if (!p) {
        wasm._wl_physx_component_addForce(this._id, f[0], f[1], f[2], m, localForce);
        return;
      }
      wasm._wl_physx_component_addForceAt(this._id, f[0], f[1], f[2], m, localForce, p[0], p[1], p[2], local);
    }
    addTorque(f, m = 0) {
      this.engine.wasm._wl_physx_component_addTorque(this._id, f[0], f[1], f[2], m);
    }
    onCollision(callback) {
      return this.onCollisionWith(this, callback);
    }
    onCollisionWith(otherComp, callback) {
      let callbacks = this.scene._pxCallbacks;
      return callbacks.has(this._id) || callbacks.set(this._id, []), callbacks.get(this._id).push(callback), this.engine.wasm._wl_physx_component_addCallback(this._id, otherComp._id);
    }
    removeCollisionCallback(callbackId) {
      let r = this.engine.wasm._wl_physx_component_removeCallback(this._id, callbackId), callbacks = this.scene._pxCallbacks;
      r && callbacks.get(this._id).splice(-r);
    }
  }, __publicField(_a11, "TypeName", "physx"), _a11);
  __decorateClass([nativeProperty()], PhysXComponent.prototype, "static", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "translationOffset", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "rotationOffset", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "kinematic", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "gravity", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "simulate", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "allowSimulation", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "allowQuery", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "trigger", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "visualize", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "shape", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "shapeData", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "extents", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "staticFriction", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "dynamicFriction", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "bounciness", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "linearDamping", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "angularDamping", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "linearVelocity", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "angularVelocity", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "groupsMask", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "blocksMask", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "linearLockAxis", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "angularLockAxis", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "mass", 1), __decorateClass([nativeProperty()], PhysXComponent.prototype, "sleepOnActivate", 1);
  var MeshIndexType = ((MeshIndexType2) => (MeshIndexType2[MeshIndexType2.UnsignedByte = 1] = "UnsignedByte", MeshIndexType2[MeshIndexType2.UnsignedShort = 2] = "UnsignedShort", MeshIndexType2[MeshIndexType2.UnsignedInt = 4] = "UnsignedInt", MeshIndexType2))(MeshIndexType || {});
  var MeshSkinningType = ((MeshSkinningType2) => (MeshSkinningType2[MeshSkinningType2.None = 0] = "None", MeshSkinningType2[MeshSkinningType2.FourJoints = 1] = "FourJoints", MeshSkinningType2[MeshSkinningType2.EightJoints = 2] = "EightJoints", MeshSkinningType2))(MeshSkinningType || {});
  var Mesh = class extends Resource {
    static getResourceType() {
      return 2;
    }
    constructor(engine, params) {
      if (!isNumber(params)) {
        let mesh = engine.meshes.create(params);
        return super(engine, mesh._index), mesh;
      }
      super(engine, params);
    }
    get vertexCount() {
      return this.engine.wasm._wl_mesh_get_vertexCount(this._id);
    }
    get indexData() {
      let wasm = this.engine.wasm, tempMem = wasm._tempMem, ptr = wasm._wl_mesh_get_indexData(this._id, tempMem, tempMem + 4);
      if (ptr === null)
        return null;
      let indexCount = wasm.HEAPU32[tempMem / 4];
      switch (wasm.HEAPU32[tempMem / 4 + 1]) {
        case 1:
          return new Uint8Array(wasm.HEAPU8.buffer, ptr, indexCount);
        case 2:
          return new Uint16Array(wasm.HEAPU16.buffer, ptr, indexCount);
        case 4:
          return new Uint32Array(wasm.HEAPU32.buffer, ptr, indexCount);
      }
      return null;
    }
    update() {
      this.engine.wasm._wl_mesh_update(this._id);
    }
    getBoundingSphere(out = new Float32Array(4)) {
      let wasm = this.engine.wasm;
      return this.engine.wasm._wl_mesh_get_boundingSphere(this._id, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out[2] = wasm._tempMemFloat[2], out[3] = wasm._tempMemFloat[3], out;
    }
    attribute(attr) {
      if (typeof attr != "number")
        throw new TypeError("Expected number, but got " + typeof attr);
      let wasm = this.engine.wasm, tempMemUint32 = wasm._tempMemUint32;
      if (wasm._wl_mesh_get_attribute(this._id, attr, wasm._tempMem), tempMemUint32[0] == 255)
        return null;
      let arraySize = tempMemUint32[5];
      return new AttributeAccessor(this.engine, { attribute: tempMemUint32[0], offset: tempMemUint32[1], stride: tempMemUint32[2], formatSize: tempMemUint32[3], componentCount: tempMemUint32[4], arraySize: arraySize || 1, length: this.vertexCount, bufferType: attr !== 5 ? Float32Array : Uint16Array });
    }
    destroy() {
      this.engine.wasm._wl_mesh_destroy(this._id), this.engine.meshes._destroy(this);
    }
    toString() {
      return this.isDestroyed ? "Mesh(destroyed)" : `Mesh(${this._index})`;
    }
  };
  var AttributeAccessor = class {
    length = 0;
    _engine;
    _attribute = -1;
    _offset = 0;
    _stride = 0;
    _formatSize = 0;
    _componentCount = 0;
    _arraySize = 1;
    _bufferType;
    _tempBufferGetter;
    constructor(engine, options) {
      this._engine = engine, this._attribute = options.attribute, this._offset = options.offset, this._stride = options.stride, this._formatSize = options.formatSize, this._componentCount = options.componentCount, this._arraySize = options.arraySize, this._bufferType = options.bufferType, this.length = options.length;
      let wasm = this._engine.wasm;
      this._tempBufferGetter = this._bufferType === Float32Array ? wasm.getTempBufferF32.bind(wasm) : wasm.getTempBufferU16.bind(wasm);
    }
    createArray(count = 1) {
      return count = count > this.length ? this.length : count, new this._bufferType(count * this._componentCount * this._arraySize);
    }
    get(index, out = this.createArray()) {
      if (out.length % this._componentCount !== 0)
        throw new Error(`out.length, ${out.length} is not a multiple of the attribute vector components, ${this._componentCount}`);
      let componentCount = this._componentCount * this._arraySize, len5 = Math.min(out.length, componentCount * this.length), dest = this._tempBufferGetter(len5), elementSize = this._bufferType.BYTES_PER_ELEMENT, destSize = elementSize * len5, srcFormatSize = this._formatSize * this._arraySize, destFormatSize = this._componentCount * elementSize * this._arraySize;
      this.engine.wasm._wl_mesh_get_attribute_values(this._attribute, srcFormatSize, this._offset + index * this._stride, this._stride, destFormatSize, dest.byteOffset, destSize);
      for (let i = 0; i < len5; ++i)
        out[i] = dest[i];
      return out;
    }
    set(i, v) {
      if (v.length % this._componentCount !== 0)
        throw new Error(`out.length, ${v.length} is not a multiple of the attribute vector components, ${this._componentCount}`);
      let componentCount = this._componentCount * this._arraySize, len5 = Math.min(v.length, componentCount * this.length), elementSize = this._bufferType.BYTES_PER_ELEMENT, srcSize = elementSize * len5, srcFormatSize = componentCount * elementSize, destFormatSize = this._formatSize * this._arraySize, wasm = this.engine.wasm;
      if (v.buffer != wasm.HEAPU8.buffer) {
        let dest = this._tempBufferGetter(len5);
        dest.set(v), v = dest;
      }
      return wasm._wl_mesh_set_attribute_values(this._attribute, srcFormatSize, v.byteOffset, srcSize, destFormatSize, this._offset + i * this._stride, this._stride), this;
    }
    get engine() {
      return this._engine;
    }
  };
  var AnimationGraph = class extends SceneResource {
    setPlaybackSpeed(samplerIndex, speed) {
      this.engine.wasm._wl_animationGraph_sampler_set_playbackSpeed(this._id, samplerIndex, speed);
    }
    toString() {
      return this.isDestroyed ? "AnimationGraph(destroyed)" : `AnimationGraph(${this._index})`;
    }
  };
  var version = "1.6.1";
  var matches = version.match(/([0-9]+).([0-9]+).([0-9]+)(?:-rc.([0-9]+))?/);
  (!matches || matches.length < 4) && console.error(`Invalid version '${version}'. Expected: major.minor.patch[-rc.x]`);
  var APIVersion = { major: Number.parseInt(matches[1]), minor: Number.parseInt(matches[2]), patch: Number.parseInt(matches[3]), rc: matches[4] !== void 0 ? Number.parseInt(matches[4]) : 0 };
  function clamp(val, min3, max3) {
    return Math.max(Math.min(max3, val), min3);
  }
  var MaterialParamType = ((MaterialParamType2) => (MaterialParamType2[MaterialParamType2.UnsignedInt = 0] = "UnsignedInt", MaterialParamType2[MaterialParamType2.Int = 1] = "Int", MaterialParamType2[MaterialParamType2.HalfFloat = 2] = "HalfFloat", MaterialParamType2[MaterialParamType2.Float = 3] = "Float", MaterialParamType2[MaterialParamType2.Sampler = 4] = "Sampler", MaterialParamType2[MaterialParamType2.Font = 5] = "Font", MaterialParamType2))(MaterialParamType || {});
  var SceneType = ((SceneType2) => (SceneType2[SceneType2.Prefab = 0] = "Prefab", SceneType2[SceneType2.Main = 1] = "Main", SceneType2[SceneType2.Dependency = 2] = "Dependency", SceneType2))(SceneType || {});
  var DestroyedPrefabInstance = createDestroyedProxy2("prefab/scene");
  function assert(bit) {
    if (bit >= 32)
      throw new Error(`BitSet.enable(): Value ${bit} is over 31`);
  }
  var BitSet = class {
    _bits = 0;
    enable(...bits) {
      for (let bit of bits)
        assert(bit), this._bits |= 1 << bit >>> 0;
      return this;
    }
    enableAll() {
      return this._bits = -1, this;
    }
    disable(...bits) {
      for (let bit of bits)
        assert(bit), this._bits &= ~(1 << bit >>> 0);
      return this;
    }
    disableAll() {
      return this._bits = 0, this;
    }
    enabled(bit) {
      return !!(this._bits & 1 << bit >>> 0);
    }
  };
  var LogLevel = ((LogLevel2) => (LogLevel2[LogLevel2.Info = 0] = "Info", LogLevel2[LogLevel2.Warn = 1] = "Warn", LogLevel2[LogLevel2.Error = 2] = "Error", LogLevel2))(LogLevel || {});
  var Logger = class {
    levels = new BitSet();
    tags = new BitSet().enableAll();
    onLog = new Emitter();
    constructor(...levels) {
      this.levels.enable(...levels);
    }
    info(tag, ...msg) {
      return this.levels.enabled(0) && this.tags.enabled(tag) && console.log(...msg), this.onLog.notify(0, msg, tag), this;
    }
    warn(tag, ...msg) {
      return this.levels.enabled(1) && this.tags.enabled(tag) && console.warn(...msg), this.onLog.notify(1, msg, tag), this;
    }
    error(tag, ...msg) {
      return this.levels.enabled(2) && this.tags.enabled(tag) && console.error(...msg), this.onLog.notify(2, msg, tag), this;
    }
  };
  var WASM = class {
    wasm = null;
    canvas = null;
    preinitializedWebGPUDevice = null;
    UTF8ViewToString;
    _log = new Logger();
    _deactivate_component_on_error = false;
    _tempMem = null;
    _tempMemSize = 0;
    _tempMemFloat = null;
    _tempMemInt = null;
    _tempMemUint8 = null;
    _tempMemUint32 = null;
    _tempMemUint16 = null;
    _loadingScreen = null;
    _sceneLoadedCallback = [];
    _images = [null];
    _imageSources = [null];
    _components = null;
    _componentTypes = [];
    _componentTypeIndices = {};
    _engine = null;
    _withPhysX = false;
    _utf8Decoder = new TextDecoder("utf8");
    _brokenComponentIndex = 0;
    constructor(threads2) {
      threads2 ? this.UTF8ViewToString = (s, e) => s ? this._utf8Decoder.decode(this.HEAPU8.slice(s, e)) : "" : this.UTF8ViewToString = (s, e) => s ? this._utf8Decoder.decode(this.HEAPU8.subarray(s, e)) : "", this._brokenComponentIndex = this._registerComponent(BrokenComponent);
    }
    get runtimeVersion() {
      let tempBuf = this._malloc(8), tempVersion = new Uint16Array(this.HEAP8.buffer, tempBuf, 4);
      this._wl_runtime_version(tempBuf);
      let version2 = { major: tempVersion[0], minor: tempVersion[1], patch: tempVersion[2], rc: tempVersion[3] };
      return this._free(tempBuf), version2;
    }
    reset() {
      this._wl_reset(), this._components = null, this._images.length = 1, this._imageSources.length = 1, this.allocateTempMemory(1024), this._componentTypes = [], this._componentTypeIndices = {}, this._brokenComponentIndex = this._registerComponent(BrokenComponent);
    }
    isRegistered(type) {
      return type in this._componentTypeIndices;
    }
    _registerComponentLegacy(typeName, params, object) {
      let ctor = class extends Component3 {
      };
      return ctor.TypeName = typeName, ctor.Properties = params, Object.assign(ctor.prototype, object), this._registerComponent(ctor);
    }
    _registerComponent(ctor) {
      if (!ctor.TypeName)
        throw new Error("no name provided for component.");
      if (!ctor.prototype._triggerInit)
        throw new Error(`registerComponent(): Component ${ctor.TypeName} must extend Component`);
      setupComponentClass(ctor);
      let typeIndex = ctor.TypeName in this._componentTypeIndices ? this._componentTypeIndices[ctor.TypeName] : this._componentTypes.length;
      return this._componentTypes[typeIndex] = ctor, this._componentTypeIndices[ctor.TypeName] = typeIndex, ctor === BrokenComponent || (this._log.info(0, "Registered component", ctor.TypeName, `(class ${ctor.name})`, "with index", typeIndex), ctor.onRegister && ctor.onRegister(this._engine)), typeIndex;
    }
    allocateTempMemory(size) {
      this._log.info(0, "Allocating temp mem:", size), this._tempMemSize = size, this._tempMem && this._free(this._tempMem), this._tempMem = this._malloc(this._tempMemSize), this.updateTempMemory();
    }
    requireTempMem(size) {
      this._tempMemSize >= size || this.allocateTempMemory(Math.ceil(size / 1024) * 1024);
    }
    updateTempMemory() {
      this._tempMemFloat = new Float32Array(this.HEAP8.buffer, this._tempMem, this._tempMemSize >> 2), this._tempMemInt = new Int32Array(this.HEAP8.buffer, this._tempMem, this._tempMemSize >> 2), this._tempMemUint32 = new Uint32Array(this.HEAP8.buffer, this._tempMem, this._tempMemSize >> 2), this._tempMemUint16 = new Uint16Array(this.HEAP8.buffer, this._tempMem, this._tempMemSize >> 1), this._tempMemUint8 = new Uint8Array(this.HEAP8.buffer, this._tempMem, this._tempMemSize);
    }
    getTempBufferU8(count) {
      return this.requireTempMem(count), this._tempMemUint8;
    }
    getTempBufferU16(count) {
      return this.requireTempMem(count * 2), this._tempMemUint16;
    }
    getTempBufferU32(count) {
      return this.requireTempMem(count * 4), this._tempMemUint32;
    }
    getTempBufferI32(count) {
      return this.requireTempMem(count * 4), this._tempMemInt;
    }
    getTempBufferF32(count) {
      return this.requireTempMem(count * 4), this._tempMemFloat;
    }
    tempUTF8(str6, byteOffset = 0) {
      let strLen = this.lengthBytesUTF8(str6) + 1;
      this.requireTempMem(strLen + byteOffset);
      let ptr = this._tempMem + byteOffset;
      return this.stringToUTF8(str6, ptr, strLen), ptr;
    }
    copyBufferToHeap(buffer) {
      let size = buffer.byteLength, ptr = this._malloc(size);
      return this.HEAPU8.set(new Uint8Array(buffer), ptr), ptr;
    }
    get withPhysX() {
      return this._withPhysX;
    }
    _setEngine(engine) {
      this._engine = engine;
    }
    _wljs_reload(filenamePtr) {
      let filename = filenamePtr ? this.UTF8ToString(filenamePtr) : null;
      this._engine._reloadRequest(filename);
    }
    _wljs_init(withPhysX) {
      this._withPhysX = withPhysX, this.allocateTempMemory(1024);
    }
    _wljs_scene_switch(index) {
      let scene = this._engine._scenes[index];
      this._components = scene?._jsComponents ?? null;
    }
    _wljs_destroy_image(index) {
      let img = this._images[index];
      img && (this._images[index] = null, img.src !== void 0 && (img.src = ""), img.onload !== void 0 && (img.onload = null), img.onerror !== void 0 && (img.onerror = null));
    }
    _wljs_objects_markDestroyed(sceneIndex, idsPtr, count) {
      let scene = this._engine._scenes[sceneIndex], start = idsPtr >>> 1;
      for (let i = 0; i < count; ++i) {
        let id = this.HEAPU16[start + i];
        scene._destroyObject(id);
      }
    }
    _wljs_scene_initialize(sceneIndex, idsPtr, idsEnd, paramDataPtr, paramDataEndPtr, offsetsPtr, offsetsEndPtr) {
      let cborEncoded = this.HEAPU8.subarray(paramDataPtr, paramDataEndPtr), offsets = this.HEAPU32.subarray(offsetsPtr >>> 2, offsetsEndPtr >>> 2), ids = this.HEAPU16.subarray(idsPtr >>> 1, idsEnd >>> 1), scene = this._engine._scenes[sceneIndex], components = scene._jsComponents, cbor = new CBORReader(cborEncoded), componentsCount = 0;
      {
        let typeInfo = cbor.readTypeInfo();
        if (getType(typeInfo) !== 0) {
          this._log.error(0, "Parameters data must be an array");
          return;
        }
        componentsCount = cbor.readArrayLength(typeInfo);
      }
      if (componentsCount !== ids.length) {
        this._log.error(0, `Parameters set for ${componentsCount} components, but expected ${ids.length}`);
        return;
      }
      let decoder = new ComponentPropertyDecoder(scene, offsets);
      for (let i = 0; i < componentsCount; ++i) {
        let id = Component3._pack(sceneIndex, ids[i]), index = this._wl_get_js_component_index_for_id(id), component = components[index];
        decoder.decode(cbor, component);
      }
    }
    _wljs_set_component_param_translation(scene, component, param, valuePtr, valueEndPtr) {
      let comp = this._engine._scenes[scene]._jsComponents[component], value = this.UTF8ViewToString(valuePtr, valueEndPtr), paramName = comp.constructor._propertyOrder[param];
      comp[paramName] = value;
    }
    _wljs_get_component_type_index(namePtr, nameEndPtr) {
      let typename = this.UTF8ViewToString(namePtr, nameEndPtr), index = this._componentTypeIndices[typename];
      return index === void 0 ? this._brokenComponentIndex : index;
    }
    _wljs_component_create(sceneIndex, index, id, type, object) {
      this._engine._scenes[sceneIndex]._createComponentJs(index, id, type, object);
    }
    _wljs_component_init(scene, component) {
      this._engine._scenes[scene]._jsComponents[component]._triggerInit();
    }
    _wljs_component_onActivate(component) {
      this._components[component]._triggerOnActivate();
    }
    _wljs_component_onDeactivate(component) {
      this._components[component]._triggerOnDeactivate();
    }
    _wljs_component_markDestroyed(sceneIndex, manager, componentId) {
      this._engine._scenes[sceneIndex]._destroyComponent(manager, componentId);
    }
    _wljs_swap(scene, a, b) {
      let components = this._engine._scenes[scene]._jsComponents, componentA = components[a];
      components[a] = components[b], components[b] = componentA;
    }
    _wljs_copy(srcSceneIndex, srcIndex, dstSceneIndex, dstIndex, offsetsPtr, copyInfoPtr) {
      let srcScene = this._engine._scenes[srcSceneIndex], destComp = this._engine._scenes[dstSceneIndex]._jsComponents[dstIndex], srcComp = srcScene._jsComponents[srcIndex];
      destComp._copy(srcComp, offsetsPtr, copyInfoPtr);
    }
    _wljs_scene_postUpdate(dt) {
      this._engine.scene._runUpdateJs(dt);
    }
    _wljs_trigger_animationEvent(componentId, namePtr, nameEndPtr) {
      let comp = this._engine.scene._components.wrapAnimation(componentId), nameStr = this.UTF8ViewToString(namePtr, nameEndPtr);
      comp.onEvent.notify(nameStr);
    }
    _wljs_renderer_onPreRenderDraw(pipelineId) {
      let pipeline = this._engine.pipelines.wrap(pipelineId);
      pipeline && pipeline.onPreRender.notify();
    }
    _wljs_renderer_onPostRenderDraw(pipelineId) {
      let pipeline = this._engine.pipelines.wrap(pipelineId);
      pipeline && pipeline.onPostRender.notify();
    }
  };
  function throwInvalidRuntime(version2) {
    return function() {
      throw new Error(`Feature added in version ${version2}.
	\u2192 Please use a Wonderland Engine editor version >= ${version2}`);
    };
  }
  var requireRuntime1_5_1 = throwInvalidRuntime("1.5.1");
  WASM.prototype._wl_pipeline_get_name = requireRuntime1_5_1;
  WASM.prototype._wl_pipeline_get_api_object = requireRuntime1_5_1;
  WASM.prototype._wl_pipeline_findByName = requireRuntime1_5_1;

  // node_modules/@wonderlandengine/components/dist/8thwall-camera.js
  var __decorate = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var ARCamera8thwall = class extends Component3 {
    deprecated;
  };
  __publicField(ARCamera8thwall, "TypeName", "8thwall-camera");
  __decorate([
    property.bool(true)
  ], ARCamera8thwall.prototype, "deprecated", void 0);

  // node_modules/@wonderlandengine/components/dist/utils/webxr.js
  var tempVec = new Float32Array(3);
  var tempQuat = new Float32Array(4);
  function setXRRigidTransformLocal(o, transform) {
    const r = transform.orientation;
    tempQuat[0] = r.x;
    tempQuat[1] = r.y;
    tempQuat[2] = r.z;
    tempQuat[3] = r.w;
    const t = transform.position;
    tempVec[0] = t.x;
    tempVec[1] = t.y;
    tempVec[2] = t.z;
    o.resetPositionRotation();
    o.setRotationLocal(tempQuat);
    o.translateLocal(tempVec);
  }

  // node_modules/@wonderlandengine/components/dist/anchor.js
  var __decorate2 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var tempVec3 = new Float32Array(3);
  var tempQuat2 = new Float32Array(4);
  var _anchors, _addAnchor, addAnchor_fn, _removeAnchor, removeAnchor_fn, _getFrame, getFrame_fn, _createAnchor, createAnchor_fn, _onAddAnchor, onAddAnchor_fn, _onRestoreAnchor, onRestoreAnchor_fn, _onCreate, onCreate_fn;
  var _Anchor = class extends Component3 {
    constructor() {
      super(...arguments);
      __privateAdd(this, _getFrame);
      __privateAdd(this, _createAnchor);
      __privateAdd(this, _onAddAnchor);
      __privateAdd(this, _onRestoreAnchor);
      __privateAdd(this, _onCreate);
      __publicField(this, "persist", false);
      /** Unique identifier to load a persistent anchor from, or empty/null if unknown */
      __publicField(this, "uuid", null);
      /** The xrAnchor, if created */
      __publicField(this, "xrAnchor", null);
      /** Emits events when the anchor is created either by being restored or newly created */
      __publicField(this, "onCreate", new Emitter());
      /** Whether the anchor is currently being tracked */
      __publicField(this, "visible", false);
      /** Emits an event when this anchor starts tracking */
      __publicField(this, "onTrackingFound", new Emitter());
      /** Emits an event when this anchor stops tracking */
      __publicField(this, "onTrackingLost", new Emitter());
      /** XRFrame to use for creating the anchor */
      __publicField(this, "xrFrame", null);
      /** XRHitTestResult to use for creating the anchor */
      __publicField(this, "xrHitResult", null);
    }
    /** Retrieve all anchors of the current scene */
    static getAllAnchors() {
      return __privateGet(_Anchor, _anchors);
    }
    /**
     * Create a new anchor
     *
     * @param o Object to attach the component to
     * @param params Parameters for the anchor component
     * @param frame XRFrame to use for anchor cration, if null, will use the current frame if available
     * @param hitResult Optional hit-test result to create the anchor with
     * @returns Promise for the newly created anchor component
     */
    static create(o, params, frame, hitResult) {
      const a = o.addComponent(_Anchor, { ...params, active: false });
      if (a === null)
        return null;
      a.xrHitResult = hitResult ?? null;
      a.xrFrame = frame ?? null;
      a.onCreate.once(() => (a.xrFrame = null, a.xrHitResult = null));
      a.active = true;
      return a.onCreate.promise();
    }
    start() {
      if (this.uuid && this.engine.xr) {
        this.persist = true;
        if (this.engine.xr.session.restorePersistentAnchor === void 0) {
          console.warn("anchor: Persistent anchors are not supported by your client. Ignoring persist property.");
        }
        this.engine.xr.session.restorePersistentAnchor(this.uuid).then(__privateMethod(this, _onRestoreAnchor, onRestoreAnchor_fn).bind(this));
      } else if (__privateMethod(this, _getFrame, getFrame_fn).call(this)) {
        __privateMethod(this, _createAnchor, createAnchor_fn).call(this).then(__privateMethod(this, _onAddAnchor, onAddAnchor_fn).bind(this));
      } else {
        throw new Error("Anchors can only be created during the XR frame in an active XR session");
      }
    }
    update() {
      if (!this.xrAnchor || !this.engine.xr)
        return;
      const pose = this.engine.xr.frame.getPose(this.xrAnchor.anchorSpace, this.engine.xr.currentReferenceSpace);
      const visible = !!pose;
      if (visible != this.visible) {
        this.visible = visible;
        (visible ? this.onTrackingFound : this.onTrackingLost).notify(this);
      }
      if (pose) {
        setXRRigidTransformLocal(this.object, pose.transform);
      }
    }
    onDestroy() {
      var _a12;
      __privateMethod(_a12 = _Anchor, _removeAnchor, removeAnchor_fn).call(_a12, this);
    }
  };
  var Anchor = _Anchor;
  _anchors = new WeakMap();
  _addAnchor = new WeakSet();
  addAnchor_fn = function(anchor) {
    __privateGet(_Anchor, _anchors).push(anchor);
  };
  _removeAnchor = new WeakSet();
  removeAnchor_fn = function(anchor) {
    const index = __privateGet(_Anchor, _anchors).indexOf(anchor);
    if (index < 0)
      return;
    __privateGet(_Anchor, _anchors).splice(index, 1);
  };
  _getFrame = new WeakSet();
  getFrame_fn = function() {
    return this.xrFrame || this.engine.xr.frame;
  };
  _createAnchor = new WeakSet();
  createAnchor_fn = async function() {
    if (!__privateMethod(this, _getFrame, getFrame_fn).call(this).createAnchor) {
      throw new Error("Cannot create anchor - anchors not supported, did you enable the 'anchors' WebXR feature?");
    }
    if (this.xrHitResult) {
      if (this.xrHitResult.createAnchor === void 0) {
        throw new Error("Requested anchor on XRHitTestResult, but WebXR hit-test feature is not available.");
      }
      return this.xrHitResult.createAnchor();
    } else {
      this.object.getTranslationWorld(tempVec3);
      tempQuat2.set(this.object.rotationWorld);
      const rotation = tempQuat2;
      const anchorPose = new XRRigidTransform({ x: tempVec3[0], y: tempVec3[1], z: tempVec3[2] }, { x: rotation[0], y: rotation[1], z: rotation[2], w: rotation[3] });
      return __privateMethod(this, _getFrame, getFrame_fn).call(this)?.createAnchor(anchorPose, this.engine.xr.currentReferenceSpace);
    }
  };
  _onAddAnchor = new WeakSet();
  onAddAnchor_fn = function(anchor) {
    if (!anchor)
      return;
    if (this.persist) {
      if (anchor.requestPersistentHandle !== void 0) {
        anchor.requestPersistentHandle().then((uuid) => {
          var _a12;
          this.uuid = uuid;
          __privateMethod(this, _onCreate, onCreate_fn).call(this, anchor);
          __privateMethod(_a12 = _Anchor, _addAnchor, addAnchor_fn).call(_a12, this);
        });
        return;
      } else {
        console.warn("anchor: Persistent anchors are not supported by your client. Ignoring persist property.");
      }
    }
    __privateMethod(this, _onCreate, onCreate_fn).call(this, anchor);
  };
  _onRestoreAnchor = new WeakSet();
  onRestoreAnchor_fn = function(anchor) {
    __privateMethod(this, _onCreate, onCreate_fn).call(this, anchor);
  };
  _onCreate = new WeakSet();
  onCreate_fn = function(anchor) {
    this.xrAnchor = anchor;
    this.onCreate.notify(this);
  };
  __privateAdd(Anchor, _addAnchor);
  __privateAdd(Anchor, _removeAnchor);
  __publicField(Anchor, "TypeName", "anchor");
  /* Static management of all anchors */
  __privateAdd(Anchor, _anchors, []);
  __decorate2([
    property.bool(false)
  ], Anchor.prototype, "persist", void 0);
  __decorate2([
    property.string()
  ], Anchor.prototype, "uuid", void 0);

  // node_modules/@wonderlandengine/components/dist/cursor-target.js
  var CursorTarget = class extends Component3 {
    /** Emitter for events when the target is hovered */
    onHover = new Emitter();
    /** Emitter for events when the target is unhovered */
    onUnhover = new Emitter();
    /** Emitter for events when the target is clicked */
    onClick = new Emitter();
    /** Emitter for events when the cursor moves on the target */
    onMove = new Emitter();
    /** Emitter for events when the user pressed the select button on the target */
    onDown = new Emitter();
    /** Emitter for events when the user unpressed the select button on the target */
    onUp = new Emitter();
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    this.onHover.add(f);
     */
    addHoverFunction(f) {
      this.onHover.add(f);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    this.onHover.remove(f);
     */
    removeHoverFunction(f) {
      this.onHover.remove(f);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    this.onUnhover.add(f);
     */
    addUnHoverFunction(f) {
      this.onUnhover.add(f);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    this.onUnhover.remove(f);
     */
    removeUnHoverFunction(f) {
      this.onUnhover.remove(f);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    this.onClick.add(f);
     */
    addClickFunction(f) {
      this.onClick.add(f);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    component.onClick.remove(f);
     */
    removeClickFunction(f) {
      this.onClick.remove(f);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    component.onMove.add(f);
     */
    addMoveFunction(f) {
      this.onMove.add(f);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    component.onMove.remove(f);
     */
    removeMoveFunction(f) {
      this.onMove.remove(f);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    component.onDown.add(f);
     */
    addDownFunction(f) {
      this.onDown.add(f);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    component.onDown.remove(f);
     */
    removeDownFunction(f) {
      this.onDown.remove(f);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    component.onUp.add(f);
     */
    addUpFunction(f) {
      this.onUp.add(f);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    component.onUp.remove(f);
     */
    removeUpFunction(f) {
      this.onUp.remove(f);
    }
  };
  __publicField(CursorTarget, "TypeName", "cursor-target");
  __publicField(CursorTarget, "Properties", {});

  // node_modules/gl-matrix/esm/common.js
  var EPSILON = 1e-6;
  var ARRAY_TYPE = typeof Float32Array !== "undefined" ? Float32Array : Array;
  var RANDOM = Math.random;
  var ANGLE_ORDER = "zyx";
  function round(a) {
    if (a >= 0)
      return Math.round(a);
    return a % 0.5 === 0 ? Math.floor(a) : Math.round(a);
  }
  var degree = Math.PI / 180;
  var radian = 180 / Math.PI;

  // node_modules/gl-matrix/esm/mat3.js
  function create() {
    var out = new ARRAY_TYPE(9);
    if (ARRAY_TYPE != Float32Array) {
      out[1] = 0;
      out[2] = 0;
      out[3] = 0;
      out[5] = 0;
      out[6] = 0;
      out[7] = 0;
    }
    out[0] = 1;
    out[4] = 1;
    out[8] = 1;
    return out;
  }

  // node_modules/gl-matrix/esm/mat4.js
  var mat4_exports = {};
  __export(mat4_exports, {
    add: () => add,
    adjoint: () => adjoint,
    clone: () => clone,
    copy: () => copy,
    create: () => create2,
    decompose: () => decompose,
    determinant: () => determinant,
    equals: () => equals,
    exactEquals: () => exactEquals,
    frob: () => frob,
    fromQuat: () => fromQuat,
    fromQuat2: () => fromQuat2,
    fromRotation: () => fromRotation,
    fromRotationTranslation: () => fromRotationTranslation,
    fromRotationTranslationScale: () => fromRotationTranslationScale,
    fromRotationTranslationScaleOrigin: () => fromRotationTranslationScaleOrigin,
    fromScaling: () => fromScaling,
    fromTranslation: () => fromTranslation,
    fromValues: () => fromValues,
    fromXRotation: () => fromXRotation,
    fromYRotation: () => fromYRotation,
    fromZRotation: () => fromZRotation,
    frustum: () => frustum,
    getRotation: () => getRotation,
    getScaling: () => getScaling,
    getTranslation: () => getTranslation,
    identity: () => identity,
    invert: () => invert,
    lookAt: () => lookAt,
    mul: () => mul,
    multiply: () => multiply,
    multiplyScalar: () => multiplyScalar,
    multiplyScalarAndAdd: () => multiplyScalarAndAdd,
    ortho: () => ortho,
    orthoNO: () => orthoNO,
    orthoZO: () => orthoZO,
    perspective: () => perspective,
    perspectiveFromFieldOfView: () => perspectiveFromFieldOfView,
    perspectiveNO: () => perspectiveNO,
    perspectiveZO: () => perspectiveZO,
    rotate: () => rotate,
    rotateX: () => rotateX,
    rotateY: () => rotateY,
    rotateZ: () => rotateZ,
    scale: () => scale,
    set: () => set,
    str: () => str,
    sub: () => sub,
    subtract: () => subtract,
    targetTo: () => targetTo,
    translate: () => translate,
    transpose: () => transpose
  });
  function create2() {
    var out = new ARRAY_TYPE(16);
    if (ARRAY_TYPE != Float32Array) {
      out[1] = 0;
      out[2] = 0;
      out[3] = 0;
      out[4] = 0;
      out[6] = 0;
      out[7] = 0;
      out[8] = 0;
      out[9] = 0;
      out[11] = 0;
      out[12] = 0;
      out[13] = 0;
      out[14] = 0;
    }
    out[0] = 1;
    out[5] = 1;
    out[10] = 1;
    out[15] = 1;
    return out;
  }
  function clone(a) {
    var out = new ARRAY_TYPE(16);
    out[0] = a[0];
    out[1] = a[1];
    out[2] = a[2];
    out[3] = a[3];
    out[4] = a[4];
    out[5] = a[5];
    out[6] = a[6];
    out[7] = a[7];
    out[8] = a[8];
    out[9] = a[9];
    out[10] = a[10];
    out[11] = a[11];
    out[12] = a[12];
    out[13] = a[13];
    out[14] = a[14];
    out[15] = a[15];
    return out;
  }
  function copy(out, a) {
    out[0] = a[0];
    out[1] = a[1];
    out[2] = a[2];
    out[3] = a[3];
    out[4] = a[4];
    out[5] = a[5];
    out[6] = a[6];
    out[7] = a[7];
    out[8] = a[8];
    out[9] = a[9];
    out[10] = a[10];
    out[11] = a[11];
    out[12] = a[12];
    out[13] = a[13];
    out[14] = a[14];
    out[15] = a[15];
    return out;
  }
  function fromValues(m00, m01, m02, m03, m10, m11, m12, m13, m20, m21, m22, m23, m30, m31, m32, m33) {
    var out = new ARRAY_TYPE(16);
    out[0] = m00;
    out[1] = m01;
    out[2] = m02;
    out[3] = m03;
    out[4] = m10;
    out[5] = m11;
    out[6] = m12;
    out[7] = m13;
    out[8] = m20;
    out[9] = m21;
    out[10] = m22;
    out[11] = m23;
    out[12] = m30;
    out[13] = m31;
    out[14] = m32;
    out[15] = m33;
    return out;
  }
  function set(out, m00, m01, m02, m03, m10, m11, m12, m13, m20, m21, m22, m23, m30, m31, m32, m33) {
    out[0] = m00;
    out[1] = m01;
    out[2] = m02;
    out[3] = m03;
    out[4] = m10;
    out[5] = m11;
    out[6] = m12;
    out[7] = m13;
    out[8] = m20;
    out[9] = m21;
    out[10] = m22;
    out[11] = m23;
    out[12] = m30;
    out[13] = m31;
    out[14] = m32;
    out[15] = m33;
    return out;
  }
  function identity(out) {
    out[0] = 1;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = 1;
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[10] = 1;
    out[11] = 0;
    out[12] = 0;
    out[13] = 0;
    out[14] = 0;
    out[15] = 1;
    return out;
  }
  function transpose(out, a) {
    if (out === a) {
      var a01 = a[1], a02 = a[2], a03 = a[3];
      var a12 = a[6], a13 = a[7];
      var a23 = a[11];
      out[1] = a[4];
      out[2] = a[8];
      out[3] = a[12];
      out[4] = a01;
      out[6] = a[9];
      out[7] = a[13];
      out[8] = a02;
      out[9] = a12;
      out[11] = a[14];
      out[12] = a03;
      out[13] = a13;
      out[14] = a23;
    } else {
      out[0] = a[0];
      out[1] = a[4];
      out[2] = a[8];
      out[3] = a[12];
      out[4] = a[1];
      out[5] = a[5];
      out[6] = a[9];
      out[7] = a[13];
      out[8] = a[2];
      out[9] = a[6];
      out[10] = a[10];
      out[11] = a[14];
      out[12] = a[3];
      out[13] = a[7];
      out[14] = a[11];
      out[15] = a[15];
    }
    return out;
  }
  function invert(out, a) {
    var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
    var a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
    var a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
    var a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
    var b00 = a00 * a11 - a01 * a10;
    var b01 = a00 * a12 - a02 * a10;
    var b02 = a00 * a13 - a03 * a10;
    var b03 = a01 * a12 - a02 * a11;
    var b04 = a01 * a13 - a03 * a11;
    var b05 = a02 * a13 - a03 * a12;
    var b06 = a20 * a31 - a21 * a30;
    var b07 = a20 * a32 - a22 * a30;
    var b08 = a20 * a33 - a23 * a30;
    var b09 = a21 * a32 - a22 * a31;
    var b10 = a21 * a33 - a23 * a31;
    var b11 = a22 * a33 - a23 * a32;
    var det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
    if (!det) {
      return null;
    }
    det = 1 / det;
    out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
    out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
    out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
    out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
    out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
    out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
    out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
    out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
    out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
    out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
    out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
    out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
    out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
    out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
    out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
    out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
    return out;
  }
  function adjoint(out, a) {
    var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
    var a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
    var a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
    var a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
    var b00 = a00 * a11 - a01 * a10;
    var b01 = a00 * a12 - a02 * a10;
    var b02 = a00 * a13 - a03 * a10;
    var b03 = a01 * a12 - a02 * a11;
    var b04 = a01 * a13 - a03 * a11;
    var b05 = a02 * a13 - a03 * a12;
    var b06 = a20 * a31 - a21 * a30;
    var b07 = a20 * a32 - a22 * a30;
    var b08 = a20 * a33 - a23 * a30;
    var b09 = a21 * a32 - a22 * a31;
    var b10 = a21 * a33 - a23 * a31;
    var b11 = a22 * a33 - a23 * a32;
    out[0] = a11 * b11 - a12 * b10 + a13 * b09;
    out[1] = a02 * b10 - a01 * b11 - a03 * b09;
    out[2] = a31 * b05 - a32 * b04 + a33 * b03;
    out[3] = a22 * b04 - a21 * b05 - a23 * b03;
    out[4] = a12 * b08 - a10 * b11 - a13 * b07;
    out[5] = a00 * b11 - a02 * b08 + a03 * b07;
    out[6] = a32 * b02 - a30 * b05 - a33 * b01;
    out[7] = a20 * b05 - a22 * b02 + a23 * b01;
    out[8] = a10 * b10 - a11 * b08 + a13 * b06;
    out[9] = a01 * b08 - a00 * b10 - a03 * b06;
    out[10] = a30 * b04 - a31 * b02 + a33 * b00;
    out[11] = a21 * b02 - a20 * b04 - a23 * b00;
    out[12] = a11 * b07 - a10 * b09 - a12 * b06;
    out[13] = a00 * b09 - a01 * b07 + a02 * b06;
    out[14] = a31 * b01 - a30 * b03 - a32 * b00;
    out[15] = a20 * b03 - a21 * b01 + a22 * b00;
    return out;
  }
  function determinant(a) {
    var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
    var a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
    var a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
    var a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
    var b0 = a00 * a11 - a01 * a10;
    var b1 = a00 * a12 - a02 * a10;
    var b2 = a01 * a12 - a02 * a11;
    var b3 = a20 * a31 - a21 * a30;
    var b4 = a20 * a32 - a22 * a30;
    var b5 = a21 * a32 - a22 * a31;
    var b6 = a00 * b5 - a01 * b4 + a02 * b3;
    var b7 = a10 * b5 - a11 * b4 + a12 * b3;
    var b8 = a20 * b2 - a21 * b1 + a22 * b0;
    var b9 = a30 * b2 - a31 * b1 + a32 * b0;
    return a13 * b6 - a03 * b7 + a33 * b8 - a23 * b9;
  }
  function multiply(out, a, b) {
    var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
    var a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
    var a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
    var a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
    var b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
    out[0] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    b0 = b[4];
    b1 = b[5];
    b2 = b[6];
    b3 = b[7];
    out[4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[5] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[6] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[7] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    b0 = b[8];
    b1 = b[9];
    b2 = b[10];
    b3 = b[11];
    out[8] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[9] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[10] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[11] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    b0 = b[12];
    b1 = b[13];
    b2 = b[14];
    b3 = b[15];
    out[12] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[13] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[14] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[15] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    return out;
  }
  function translate(out, a, v) {
    var x = v[0], y = v[1], z = v[2];
    var a00, a01, a02, a03;
    var a10, a11, a12, a13;
    var a20, a21, a22, a23;
    if (a === out) {
      out[12] = a[0] * x + a[4] * y + a[8] * z + a[12];
      out[13] = a[1] * x + a[5] * y + a[9] * z + a[13];
      out[14] = a[2] * x + a[6] * y + a[10] * z + a[14];
      out[15] = a[3] * x + a[7] * y + a[11] * z + a[15];
    } else {
      a00 = a[0];
      a01 = a[1];
      a02 = a[2];
      a03 = a[3];
      a10 = a[4];
      a11 = a[5];
      a12 = a[6];
      a13 = a[7];
      a20 = a[8];
      a21 = a[9];
      a22 = a[10];
      a23 = a[11];
      out[0] = a00;
      out[1] = a01;
      out[2] = a02;
      out[3] = a03;
      out[4] = a10;
      out[5] = a11;
      out[6] = a12;
      out[7] = a13;
      out[8] = a20;
      out[9] = a21;
      out[10] = a22;
      out[11] = a23;
      out[12] = a00 * x + a10 * y + a20 * z + a[12];
      out[13] = a01 * x + a11 * y + a21 * z + a[13];
      out[14] = a02 * x + a12 * y + a22 * z + a[14];
      out[15] = a03 * x + a13 * y + a23 * z + a[15];
    }
    return out;
  }
  function scale(out, a, v) {
    var x = v[0], y = v[1], z = v[2];
    out[0] = a[0] * x;
    out[1] = a[1] * x;
    out[2] = a[2] * x;
    out[3] = a[3] * x;
    out[4] = a[4] * y;
    out[5] = a[5] * y;
    out[6] = a[6] * y;
    out[7] = a[7] * y;
    out[8] = a[8] * z;
    out[9] = a[9] * z;
    out[10] = a[10] * z;
    out[11] = a[11] * z;
    out[12] = a[12];
    out[13] = a[13];
    out[14] = a[14];
    out[15] = a[15];
    return out;
  }
  function rotate(out, a, rad, axis2) {
    var x = axis2[0], y = axis2[1], z = axis2[2];
    var len5 = Math.sqrt(x * x + y * y + z * z);
    var s, c, t;
    var a00, a01, a02, a03;
    var a10, a11, a12, a13;
    var a20, a21, a22, a23;
    var b00, b01, b02;
    var b10, b11, b12;
    var b20, b21, b22;
    if (len5 < EPSILON) {
      return null;
    }
    len5 = 1 / len5;
    x *= len5;
    y *= len5;
    z *= len5;
    s = Math.sin(rad);
    c = Math.cos(rad);
    t = 1 - c;
    a00 = a[0];
    a01 = a[1];
    a02 = a[2];
    a03 = a[3];
    a10 = a[4];
    a11 = a[5];
    a12 = a[6];
    a13 = a[7];
    a20 = a[8];
    a21 = a[9];
    a22 = a[10];
    a23 = a[11];
    b00 = x * x * t + c;
    b01 = y * x * t + z * s;
    b02 = z * x * t - y * s;
    b10 = x * y * t - z * s;
    b11 = y * y * t + c;
    b12 = z * y * t + x * s;
    b20 = x * z * t + y * s;
    b21 = y * z * t - x * s;
    b22 = z * z * t + c;
    out[0] = a00 * b00 + a10 * b01 + a20 * b02;
    out[1] = a01 * b00 + a11 * b01 + a21 * b02;
    out[2] = a02 * b00 + a12 * b01 + a22 * b02;
    out[3] = a03 * b00 + a13 * b01 + a23 * b02;
    out[4] = a00 * b10 + a10 * b11 + a20 * b12;
    out[5] = a01 * b10 + a11 * b11 + a21 * b12;
    out[6] = a02 * b10 + a12 * b11 + a22 * b12;
    out[7] = a03 * b10 + a13 * b11 + a23 * b12;
    out[8] = a00 * b20 + a10 * b21 + a20 * b22;
    out[9] = a01 * b20 + a11 * b21 + a21 * b22;
    out[10] = a02 * b20 + a12 * b21 + a22 * b22;
    out[11] = a03 * b20 + a13 * b21 + a23 * b22;
    if (a !== out) {
      out[12] = a[12];
      out[13] = a[13];
      out[14] = a[14];
      out[15] = a[15];
    }
    return out;
  }
  function rotateX(out, a, rad) {
    var s = Math.sin(rad);
    var c = Math.cos(rad);
    var a10 = a[4];
    var a11 = a[5];
    var a12 = a[6];
    var a13 = a[7];
    var a20 = a[8];
    var a21 = a[9];
    var a22 = a[10];
    var a23 = a[11];
    if (a !== out) {
      out[0] = a[0];
      out[1] = a[1];
      out[2] = a[2];
      out[3] = a[3];
      out[12] = a[12];
      out[13] = a[13];
      out[14] = a[14];
      out[15] = a[15];
    }
    out[4] = a10 * c + a20 * s;
    out[5] = a11 * c + a21 * s;
    out[6] = a12 * c + a22 * s;
    out[7] = a13 * c + a23 * s;
    out[8] = a20 * c - a10 * s;
    out[9] = a21 * c - a11 * s;
    out[10] = a22 * c - a12 * s;
    out[11] = a23 * c - a13 * s;
    return out;
  }
  function rotateY(out, a, rad) {
    var s = Math.sin(rad);
    var c = Math.cos(rad);
    var a00 = a[0];
    var a01 = a[1];
    var a02 = a[2];
    var a03 = a[3];
    var a20 = a[8];
    var a21 = a[9];
    var a22 = a[10];
    var a23 = a[11];
    if (a !== out) {
      out[4] = a[4];
      out[5] = a[5];
      out[6] = a[6];
      out[7] = a[7];
      out[12] = a[12];
      out[13] = a[13];
      out[14] = a[14];
      out[15] = a[15];
    }
    out[0] = a00 * c - a20 * s;
    out[1] = a01 * c - a21 * s;
    out[2] = a02 * c - a22 * s;
    out[3] = a03 * c - a23 * s;
    out[8] = a00 * s + a20 * c;
    out[9] = a01 * s + a21 * c;
    out[10] = a02 * s + a22 * c;
    out[11] = a03 * s + a23 * c;
    return out;
  }
  function rotateZ(out, a, rad) {
    var s = Math.sin(rad);
    var c = Math.cos(rad);
    var a00 = a[0];
    var a01 = a[1];
    var a02 = a[2];
    var a03 = a[3];
    var a10 = a[4];
    var a11 = a[5];
    var a12 = a[6];
    var a13 = a[7];
    if (a !== out) {
      out[8] = a[8];
      out[9] = a[9];
      out[10] = a[10];
      out[11] = a[11];
      out[12] = a[12];
      out[13] = a[13];
      out[14] = a[14];
      out[15] = a[15];
    }
    out[0] = a00 * c + a10 * s;
    out[1] = a01 * c + a11 * s;
    out[2] = a02 * c + a12 * s;
    out[3] = a03 * c + a13 * s;
    out[4] = a10 * c - a00 * s;
    out[5] = a11 * c - a01 * s;
    out[6] = a12 * c - a02 * s;
    out[7] = a13 * c - a03 * s;
    return out;
  }
  function fromTranslation(out, v) {
    out[0] = 1;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = 1;
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[10] = 1;
    out[11] = 0;
    out[12] = v[0];
    out[13] = v[1];
    out[14] = v[2];
    out[15] = 1;
    return out;
  }
  function fromScaling(out, v) {
    out[0] = v[0];
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = v[1];
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[10] = v[2];
    out[11] = 0;
    out[12] = 0;
    out[13] = 0;
    out[14] = 0;
    out[15] = 1;
    return out;
  }
  function fromRotation(out, rad, axis2) {
    var x = axis2[0], y = axis2[1], z = axis2[2];
    var len5 = Math.sqrt(x * x + y * y + z * z);
    var s, c, t;
    if (len5 < EPSILON) {
      return null;
    }
    len5 = 1 / len5;
    x *= len5;
    y *= len5;
    z *= len5;
    s = Math.sin(rad);
    c = Math.cos(rad);
    t = 1 - c;
    out[0] = x * x * t + c;
    out[1] = y * x * t + z * s;
    out[2] = z * x * t - y * s;
    out[3] = 0;
    out[4] = x * y * t - z * s;
    out[5] = y * y * t + c;
    out[6] = z * y * t + x * s;
    out[7] = 0;
    out[8] = x * z * t + y * s;
    out[9] = y * z * t - x * s;
    out[10] = z * z * t + c;
    out[11] = 0;
    out[12] = 0;
    out[13] = 0;
    out[14] = 0;
    out[15] = 1;
    return out;
  }
  function fromXRotation(out, rad) {
    var s = Math.sin(rad);
    var c = Math.cos(rad);
    out[0] = 1;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = c;
    out[6] = s;
    out[7] = 0;
    out[8] = 0;
    out[9] = -s;
    out[10] = c;
    out[11] = 0;
    out[12] = 0;
    out[13] = 0;
    out[14] = 0;
    out[15] = 1;
    return out;
  }
  function fromYRotation(out, rad) {
    var s = Math.sin(rad);
    var c = Math.cos(rad);
    out[0] = c;
    out[1] = 0;
    out[2] = -s;
    out[3] = 0;
    out[4] = 0;
    out[5] = 1;
    out[6] = 0;
    out[7] = 0;
    out[8] = s;
    out[9] = 0;
    out[10] = c;
    out[11] = 0;
    out[12] = 0;
    out[13] = 0;
    out[14] = 0;
    out[15] = 1;
    return out;
  }
  function fromZRotation(out, rad) {
    var s = Math.sin(rad);
    var c = Math.cos(rad);
    out[0] = c;
    out[1] = s;
    out[2] = 0;
    out[3] = 0;
    out[4] = -s;
    out[5] = c;
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[10] = 1;
    out[11] = 0;
    out[12] = 0;
    out[13] = 0;
    out[14] = 0;
    out[15] = 1;
    return out;
  }
  function fromRotationTranslation(out, q, v) {
    var x = q[0], y = q[1], z = q[2], w = q[3];
    var x2 = x + x;
    var y2 = y + y;
    var z2 = z + z;
    var xx = x * x2;
    var xy = x * y2;
    var xz = x * z2;
    var yy = y * y2;
    var yz = y * z2;
    var zz = z * z2;
    var wx = w * x2;
    var wy = w * y2;
    var wz = w * z2;
    out[0] = 1 - (yy + zz);
    out[1] = xy + wz;
    out[2] = xz - wy;
    out[3] = 0;
    out[4] = xy - wz;
    out[5] = 1 - (xx + zz);
    out[6] = yz + wx;
    out[7] = 0;
    out[8] = xz + wy;
    out[9] = yz - wx;
    out[10] = 1 - (xx + yy);
    out[11] = 0;
    out[12] = v[0];
    out[13] = v[1];
    out[14] = v[2];
    out[15] = 1;
    return out;
  }
  function fromQuat2(out, a) {
    var translation = new ARRAY_TYPE(3);
    var bx = -a[0], by = -a[1], bz = -a[2], bw = a[3], ax = a[4], ay = a[5], az = a[6], aw = a[7];
    var magnitude = bx * bx + by * by + bz * bz + bw * bw;
    if (magnitude > 0) {
      translation[0] = (ax * bw + aw * bx + ay * bz - az * by) * 2 / magnitude;
      translation[1] = (ay * bw + aw * by + az * bx - ax * bz) * 2 / magnitude;
      translation[2] = (az * bw + aw * bz + ax * by - ay * bx) * 2 / magnitude;
    } else {
      translation[0] = (ax * bw + aw * bx + ay * bz - az * by) * 2;
      translation[1] = (ay * bw + aw * by + az * bx - ax * bz) * 2;
      translation[2] = (az * bw + aw * bz + ax * by - ay * bx) * 2;
    }
    fromRotationTranslation(out, a, translation);
    return out;
  }
  function getTranslation(out, mat) {
    out[0] = mat[12];
    out[1] = mat[13];
    out[2] = mat[14];
    return out;
  }
  function getScaling(out, mat) {
    var m11 = mat[0];
    var m12 = mat[1];
    var m13 = mat[2];
    var m21 = mat[4];
    var m22 = mat[5];
    var m23 = mat[6];
    var m31 = mat[8];
    var m32 = mat[9];
    var m33 = mat[10];
    out[0] = Math.sqrt(m11 * m11 + m12 * m12 + m13 * m13);
    out[1] = Math.sqrt(m21 * m21 + m22 * m22 + m23 * m23);
    out[2] = Math.sqrt(m31 * m31 + m32 * m32 + m33 * m33);
    return out;
  }
  function getRotation(out, mat) {
    var scaling = new ARRAY_TYPE(3);
    getScaling(scaling, mat);
    var is1 = 1 / scaling[0];
    var is2 = 1 / scaling[1];
    var is3 = 1 / scaling[2];
    var sm11 = mat[0] * is1;
    var sm12 = mat[1] * is2;
    var sm13 = mat[2] * is3;
    var sm21 = mat[4] * is1;
    var sm22 = mat[5] * is2;
    var sm23 = mat[6] * is3;
    var sm31 = mat[8] * is1;
    var sm32 = mat[9] * is2;
    var sm33 = mat[10] * is3;
    var trace = sm11 + sm22 + sm33;
    var S = 0;
    if (trace > 0) {
      S = Math.sqrt(trace + 1) * 2;
      out[3] = 0.25 * S;
      out[0] = (sm23 - sm32) / S;
      out[1] = (sm31 - sm13) / S;
      out[2] = (sm12 - sm21) / S;
    } else if (sm11 > sm22 && sm11 > sm33) {
      S = Math.sqrt(1 + sm11 - sm22 - sm33) * 2;
      out[3] = (sm23 - sm32) / S;
      out[0] = 0.25 * S;
      out[1] = (sm12 + sm21) / S;
      out[2] = (sm31 + sm13) / S;
    } else if (sm22 > sm33) {
      S = Math.sqrt(1 + sm22 - sm11 - sm33) * 2;
      out[3] = (sm31 - sm13) / S;
      out[0] = (sm12 + sm21) / S;
      out[1] = 0.25 * S;
      out[2] = (sm23 + sm32) / S;
    } else {
      S = Math.sqrt(1 + sm33 - sm11 - sm22) * 2;
      out[3] = (sm12 - sm21) / S;
      out[0] = (sm31 + sm13) / S;
      out[1] = (sm23 + sm32) / S;
      out[2] = 0.25 * S;
    }
    return out;
  }
  function decompose(out_r, out_t, out_s, mat) {
    out_t[0] = mat[12];
    out_t[1] = mat[13];
    out_t[2] = mat[14];
    var m11 = mat[0];
    var m12 = mat[1];
    var m13 = mat[2];
    var m21 = mat[4];
    var m22 = mat[5];
    var m23 = mat[6];
    var m31 = mat[8];
    var m32 = mat[9];
    var m33 = mat[10];
    out_s[0] = Math.sqrt(m11 * m11 + m12 * m12 + m13 * m13);
    out_s[1] = Math.sqrt(m21 * m21 + m22 * m22 + m23 * m23);
    out_s[2] = Math.sqrt(m31 * m31 + m32 * m32 + m33 * m33);
    var is1 = 1 / out_s[0];
    var is2 = 1 / out_s[1];
    var is3 = 1 / out_s[2];
    var sm11 = m11 * is1;
    var sm12 = m12 * is2;
    var sm13 = m13 * is3;
    var sm21 = m21 * is1;
    var sm22 = m22 * is2;
    var sm23 = m23 * is3;
    var sm31 = m31 * is1;
    var sm32 = m32 * is2;
    var sm33 = m33 * is3;
    var trace = sm11 + sm22 + sm33;
    var S = 0;
    if (trace > 0) {
      S = Math.sqrt(trace + 1) * 2;
      out_r[3] = 0.25 * S;
      out_r[0] = (sm23 - sm32) / S;
      out_r[1] = (sm31 - sm13) / S;
      out_r[2] = (sm12 - sm21) / S;
    } else if (sm11 > sm22 && sm11 > sm33) {
      S = Math.sqrt(1 + sm11 - sm22 - sm33) * 2;
      out_r[3] = (sm23 - sm32) / S;
      out_r[0] = 0.25 * S;
      out_r[1] = (sm12 + sm21) / S;
      out_r[2] = (sm31 + sm13) / S;
    } else if (sm22 > sm33) {
      S = Math.sqrt(1 + sm22 - sm11 - sm33) * 2;
      out_r[3] = (sm31 - sm13) / S;
      out_r[0] = (sm12 + sm21) / S;
      out_r[1] = 0.25 * S;
      out_r[2] = (sm23 + sm32) / S;
    } else {
      S = Math.sqrt(1 + sm33 - sm11 - sm22) * 2;
      out_r[3] = (sm12 - sm21) / S;
      out_r[0] = (sm31 + sm13) / S;
      out_r[1] = (sm23 + sm32) / S;
      out_r[2] = 0.25 * S;
    }
    return out_r;
  }
  function fromRotationTranslationScale(out, q, v, s) {
    var x = q[0], y = q[1], z = q[2], w = q[3];
    var x2 = x + x;
    var y2 = y + y;
    var z2 = z + z;
    var xx = x * x2;
    var xy = x * y2;
    var xz = x * z2;
    var yy = y * y2;
    var yz = y * z2;
    var zz = z * z2;
    var wx = w * x2;
    var wy = w * y2;
    var wz = w * z2;
    var sx = s[0];
    var sy = s[1];
    var sz = s[2];
    out[0] = (1 - (yy + zz)) * sx;
    out[1] = (xy + wz) * sx;
    out[2] = (xz - wy) * sx;
    out[3] = 0;
    out[4] = (xy - wz) * sy;
    out[5] = (1 - (xx + zz)) * sy;
    out[6] = (yz + wx) * sy;
    out[7] = 0;
    out[8] = (xz + wy) * sz;
    out[9] = (yz - wx) * sz;
    out[10] = (1 - (xx + yy)) * sz;
    out[11] = 0;
    out[12] = v[0];
    out[13] = v[1];
    out[14] = v[2];
    out[15] = 1;
    return out;
  }
  function fromRotationTranslationScaleOrigin(out, q, v, s, o) {
    var x = q[0], y = q[1], z = q[2], w = q[3];
    var x2 = x + x;
    var y2 = y + y;
    var z2 = z + z;
    var xx = x * x2;
    var xy = x * y2;
    var xz = x * z2;
    var yy = y * y2;
    var yz = y * z2;
    var zz = z * z2;
    var wx = w * x2;
    var wy = w * y2;
    var wz = w * z2;
    var sx = s[0];
    var sy = s[1];
    var sz = s[2];
    var ox = o[0];
    var oy = o[1];
    var oz = o[2];
    var out0 = (1 - (yy + zz)) * sx;
    var out1 = (xy + wz) * sx;
    var out2 = (xz - wy) * sx;
    var out4 = (xy - wz) * sy;
    var out5 = (1 - (xx + zz)) * sy;
    var out6 = (yz + wx) * sy;
    var out8 = (xz + wy) * sz;
    var out9 = (yz - wx) * sz;
    var out10 = (1 - (xx + yy)) * sz;
    out[0] = out0;
    out[1] = out1;
    out[2] = out2;
    out[3] = 0;
    out[4] = out4;
    out[5] = out5;
    out[6] = out6;
    out[7] = 0;
    out[8] = out8;
    out[9] = out9;
    out[10] = out10;
    out[11] = 0;
    out[12] = v[0] + ox - (out0 * ox + out4 * oy + out8 * oz);
    out[13] = v[1] + oy - (out1 * ox + out5 * oy + out9 * oz);
    out[14] = v[2] + oz - (out2 * ox + out6 * oy + out10 * oz);
    out[15] = 1;
    return out;
  }
  function fromQuat(out, q) {
    var x = q[0], y = q[1], z = q[2], w = q[3];
    var x2 = x + x;
    var y2 = y + y;
    var z2 = z + z;
    var xx = x * x2;
    var yx = y * x2;
    var yy = y * y2;
    var zx = z * x2;
    var zy = z * y2;
    var zz = z * z2;
    var wx = w * x2;
    var wy = w * y2;
    var wz = w * z2;
    out[0] = 1 - yy - zz;
    out[1] = yx + wz;
    out[2] = zx - wy;
    out[3] = 0;
    out[4] = yx - wz;
    out[5] = 1 - xx - zz;
    out[6] = zy + wx;
    out[7] = 0;
    out[8] = zx + wy;
    out[9] = zy - wx;
    out[10] = 1 - xx - yy;
    out[11] = 0;
    out[12] = 0;
    out[13] = 0;
    out[14] = 0;
    out[15] = 1;
    return out;
  }
  function frustum(out, left, right, bottom, top, near, far) {
    var rl = 1 / (right - left);
    var tb = 1 / (top - bottom);
    var nf = 1 / (near - far);
    out[0] = near * 2 * rl;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = near * 2 * tb;
    out[6] = 0;
    out[7] = 0;
    out[8] = (right + left) * rl;
    out[9] = (top + bottom) * tb;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[12] = 0;
    out[13] = 0;
    out[14] = far * near * 2 * nf;
    out[15] = 0;
    return out;
  }
  function perspectiveNO(out, fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2);
    out[0] = f / aspect;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = f;
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[11] = -1;
    out[12] = 0;
    out[13] = 0;
    out[15] = 0;
    if (far != null && far !== Infinity) {
      var nf = 1 / (near - far);
      out[10] = (far + near) * nf;
      out[14] = 2 * far * near * nf;
    } else {
      out[10] = -1;
      out[14] = -2 * near;
    }
    return out;
  }
  var perspective = perspectiveNO;
  function perspectiveZO(out, fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2);
    out[0] = f / aspect;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = f;
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[11] = -1;
    out[12] = 0;
    out[13] = 0;
    out[15] = 0;
    if (far != null && far !== Infinity) {
      var nf = 1 / (near - far);
      out[10] = far * nf;
      out[14] = far * near * nf;
    } else {
      out[10] = -1;
      out[14] = -near;
    }
    return out;
  }
  function perspectiveFromFieldOfView(out, fov, near, far) {
    var upTan = Math.tan(fov.upDegrees * Math.PI / 180);
    var downTan = Math.tan(fov.downDegrees * Math.PI / 180);
    var leftTan = Math.tan(fov.leftDegrees * Math.PI / 180);
    var rightTan = Math.tan(fov.rightDegrees * Math.PI / 180);
    var xScale = 2 / (leftTan + rightTan);
    var yScale = 2 / (upTan + downTan);
    out[0] = xScale;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = yScale;
    out[6] = 0;
    out[7] = 0;
    out[8] = -((leftTan - rightTan) * xScale * 0.5);
    out[9] = (upTan - downTan) * yScale * 0.5;
    out[10] = far / (near - far);
    out[11] = -1;
    out[12] = 0;
    out[13] = 0;
    out[14] = far * near / (near - far);
    out[15] = 0;
    return out;
  }
  function orthoNO(out, left, right, bottom, top, near, far) {
    var lr = 1 / (left - right);
    var bt = 1 / (bottom - top);
    var nf = 1 / (near - far);
    out[0] = -2 * lr;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = -2 * bt;
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[10] = 2 * nf;
    out[11] = 0;
    out[12] = (left + right) * lr;
    out[13] = (top + bottom) * bt;
    out[14] = (far + near) * nf;
    out[15] = 1;
    return out;
  }
  var ortho = orthoNO;
  function orthoZO(out, left, right, bottom, top, near, far) {
    var lr = 1 / (left - right);
    var bt = 1 / (bottom - top);
    var nf = 1 / (near - far);
    out[0] = -2 * lr;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = -2 * bt;
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[10] = nf;
    out[11] = 0;
    out[12] = (left + right) * lr;
    out[13] = (top + bottom) * bt;
    out[14] = near * nf;
    out[15] = 1;
    return out;
  }
  function lookAt(out, eye, center, up) {
    var x0, x1, x2, y0, y1, y2, z0, z1, z2, len5;
    var eyex = eye[0];
    var eyey = eye[1];
    var eyez = eye[2];
    var upx = up[0];
    var upy = up[1];
    var upz = up[2];
    var centerx = center[0];
    var centery = center[1];
    var centerz = center[2];
    if (Math.abs(eyex - centerx) < EPSILON && Math.abs(eyey - centery) < EPSILON && Math.abs(eyez - centerz) < EPSILON) {
      return identity(out);
    }
    z0 = eyex - centerx;
    z1 = eyey - centery;
    z2 = eyez - centerz;
    len5 = 1 / Math.sqrt(z0 * z0 + z1 * z1 + z2 * z2);
    z0 *= len5;
    z1 *= len5;
    z2 *= len5;
    x0 = upy * z2 - upz * z1;
    x1 = upz * z0 - upx * z2;
    x2 = upx * z1 - upy * z0;
    len5 = Math.sqrt(x0 * x0 + x1 * x1 + x2 * x2);
    if (!len5) {
      x0 = 0;
      x1 = 0;
      x2 = 0;
    } else {
      len5 = 1 / len5;
      x0 *= len5;
      x1 *= len5;
      x2 *= len5;
    }
    y0 = z1 * x2 - z2 * x1;
    y1 = z2 * x0 - z0 * x2;
    y2 = z0 * x1 - z1 * x0;
    len5 = Math.sqrt(y0 * y0 + y1 * y1 + y2 * y2);
    if (!len5) {
      y0 = 0;
      y1 = 0;
      y2 = 0;
    } else {
      len5 = 1 / len5;
      y0 *= len5;
      y1 *= len5;
      y2 *= len5;
    }
    out[0] = x0;
    out[1] = y0;
    out[2] = z0;
    out[3] = 0;
    out[4] = x1;
    out[5] = y1;
    out[6] = z1;
    out[7] = 0;
    out[8] = x2;
    out[9] = y2;
    out[10] = z2;
    out[11] = 0;
    out[12] = -(x0 * eyex + x1 * eyey + x2 * eyez);
    out[13] = -(y0 * eyex + y1 * eyey + y2 * eyez);
    out[14] = -(z0 * eyex + z1 * eyey + z2 * eyez);
    out[15] = 1;
    return out;
  }
  function targetTo(out, eye, target, up) {
    var eyex = eye[0], eyey = eye[1], eyez = eye[2], upx = up[0], upy = up[1], upz = up[2];
    var z0 = eyex - target[0], z1 = eyey - target[1], z2 = eyez - target[2];
    var len5 = z0 * z0 + z1 * z1 + z2 * z2;
    if (len5 > 0) {
      len5 = 1 / Math.sqrt(len5);
      z0 *= len5;
      z1 *= len5;
      z2 *= len5;
    }
    var x0 = upy * z2 - upz * z1, x1 = upz * z0 - upx * z2, x2 = upx * z1 - upy * z0;
    len5 = x0 * x0 + x1 * x1 + x2 * x2;
    if (len5 > 0) {
      len5 = 1 / Math.sqrt(len5);
      x0 *= len5;
      x1 *= len5;
      x2 *= len5;
    }
    out[0] = x0;
    out[1] = x1;
    out[2] = x2;
    out[3] = 0;
    out[4] = z1 * x2 - z2 * x1;
    out[5] = z2 * x0 - z0 * x2;
    out[6] = z0 * x1 - z1 * x0;
    out[7] = 0;
    out[8] = z0;
    out[9] = z1;
    out[10] = z2;
    out[11] = 0;
    out[12] = eyex;
    out[13] = eyey;
    out[14] = eyez;
    out[15] = 1;
    return out;
  }
  function str(a) {
    return "mat4(" + a[0] + ", " + a[1] + ", " + a[2] + ", " + a[3] + ", " + a[4] + ", " + a[5] + ", " + a[6] + ", " + a[7] + ", " + a[8] + ", " + a[9] + ", " + a[10] + ", " + a[11] + ", " + a[12] + ", " + a[13] + ", " + a[14] + ", " + a[15] + ")";
  }
  function frob(a) {
    return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2] + a[3] * a[3] + a[4] * a[4] + a[5] * a[5] + a[6] * a[6] + a[7] * a[7] + a[8] * a[8] + a[9] * a[9] + a[10] * a[10] + a[11] * a[11] + a[12] * a[12] + a[13] * a[13] + a[14] * a[14] + a[15] * a[15]);
  }
  function add(out, a, b) {
    out[0] = a[0] + b[0];
    out[1] = a[1] + b[1];
    out[2] = a[2] + b[2];
    out[3] = a[3] + b[3];
    out[4] = a[4] + b[4];
    out[5] = a[5] + b[5];
    out[6] = a[6] + b[6];
    out[7] = a[7] + b[7];
    out[8] = a[8] + b[8];
    out[9] = a[9] + b[9];
    out[10] = a[10] + b[10];
    out[11] = a[11] + b[11];
    out[12] = a[12] + b[12];
    out[13] = a[13] + b[13];
    out[14] = a[14] + b[14];
    out[15] = a[15] + b[15];
    return out;
  }
  function subtract(out, a, b) {
    out[0] = a[0] - b[0];
    out[1] = a[1] - b[1];
    out[2] = a[2] - b[2];
    out[3] = a[3] - b[3];
    out[4] = a[4] - b[4];
    out[5] = a[5] - b[5];
    out[6] = a[6] - b[6];
    out[7] = a[7] - b[7];
    out[8] = a[8] - b[8];
    out[9] = a[9] - b[9];
    out[10] = a[10] - b[10];
    out[11] = a[11] - b[11];
    out[12] = a[12] - b[12];
    out[13] = a[13] - b[13];
    out[14] = a[14] - b[14];
    out[15] = a[15] - b[15];
    return out;
  }
  function multiplyScalar(out, a, b) {
    out[0] = a[0] * b;
    out[1] = a[1] * b;
    out[2] = a[2] * b;
    out[3] = a[3] * b;
    out[4] = a[4] * b;
    out[5] = a[5] * b;
    out[6] = a[6] * b;
    out[7] = a[7] * b;
    out[8] = a[8] * b;
    out[9] = a[9] * b;
    out[10] = a[10] * b;
    out[11] = a[11] * b;
    out[12] = a[12] * b;
    out[13] = a[13] * b;
    out[14] = a[14] * b;
    out[15] = a[15] * b;
    return out;
  }
  function multiplyScalarAndAdd(out, a, b, scale6) {
    out[0] = a[0] + b[0] * scale6;
    out[1] = a[1] + b[1] * scale6;
    out[2] = a[2] + b[2] * scale6;
    out[3] = a[3] + b[3] * scale6;
    out[4] = a[4] + b[4] * scale6;
    out[5] = a[5] + b[5] * scale6;
    out[6] = a[6] + b[6] * scale6;
    out[7] = a[7] + b[7] * scale6;
    out[8] = a[8] + b[8] * scale6;
    out[9] = a[9] + b[9] * scale6;
    out[10] = a[10] + b[10] * scale6;
    out[11] = a[11] + b[11] * scale6;
    out[12] = a[12] + b[12] * scale6;
    out[13] = a[13] + b[13] * scale6;
    out[14] = a[14] + b[14] * scale6;
    out[15] = a[15] + b[15] * scale6;
    return out;
  }
  function exactEquals(a, b) {
    return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3] && a[4] === b[4] && a[5] === b[5] && a[6] === b[6] && a[7] === b[7] && a[8] === b[8] && a[9] === b[9] && a[10] === b[10] && a[11] === b[11] && a[12] === b[12] && a[13] === b[13] && a[14] === b[14] && a[15] === b[15];
  }
  function equals(a, b) {
    var a0 = a[0], a1 = a[1], a2 = a[2], a3 = a[3];
    var a4 = a[4], a5 = a[5], a6 = a[6], a7 = a[7];
    var a8 = a[8], a9 = a[9], a10 = a[10], a11 = a[11];
    var a12 = a[12], a13 = a[13], a14 = a[14], a15 = a[15];
    var b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
    var b4 = b[4], b5 = b[5], b6 = b[6], b7 = b[7];
    var b8 = b[8], b9 = b[9], b10 = b[10], b11 = b[11];
    var b12 = b[12], b13 = b[13], b14 = b[14], b15 = b[15];
    return Math.abs(a0 - b0) <= EPSILON * Math.max(1, Math.abs(a0), Math.abs(b0)) && Math.abs(a1 - b1) <= EPSILON * Math.max(1, Math.abs(a1), Math.abs(b1)) && Math.abs(a2 - b2) <= EPSILON * Math.max(1, Math.abs(a2), Math.abs(b2)) && Math.abs(a3 - b3) <= EPSILON * Math.max(1, Math.abs(a3), Math.abs(b3)) && Math.abs(a4 - b4) <= EPSILON * Math.max(1, Math.abs(a4), Math.abs(b4)) && Math.abs(a5 - b5) <= EPSILON * Math.max(1, Math.abs(a5), Math.abs(b5)) && Math.abs(a6 - b6) <= EPSILON * Math.max(1, Math.abs(a6), Math.abs(b6)) && Math.abs(a7 - b7) <= EPSILON * Math.max(1, Math.abs(a7), Math.abs(b7)) && Math.abs(a8 - b8) <= EPSILON * Math.max(1, Math.abs(a8), Math.abs(b8)) && Math.abs(a9 - b9) <= EPSILON * Math.max(1, Math.abs(a9), Math.abs(b9)) && Math.abs(a10 - b10) <= EPSILON * Math.max(1, Math.abs(a10), Math.abs(b10)) && Math.abs(a11 - b11) <= EPSILON * Math.max(1, Math.abs(a11), Math.abs(b11)) && Math.abs(a12 - b12) <= EPSILON * Math.max(1, Math.abs(a12), Math.abs(b12)) && Math.abs(a13 - b13) <= EPSILON * Math.max(1, Math.abs(a13), Math.abs(b13)) && Math.abs(a14 - b14) <= EPSILON * Math.max(1, Math.abs(a14), Math.abs(b14)) && Math.abs(a15 - b15) <= EPSILON * Math.max(1, Math.abs(a15), Math.abs(b15));
  }
  var mul = multiply;
  var sub = subtract;

  // node_modules/gl-matrix/esm/quat.js
  var quat_exports = {};
  __export(quat_exports, {
    add: () => add4,
    calculateW: () => calculateW,
    clone: () => clone4,
    conjugate: () => conjugate,
    copy: () => copy4,
    create: () => create5,
    dot: () => dot3,
    equals: () => equals4,
    exactEquals: () => exactEquals4,
    exp: () => exp,
    fromEuler: () => fromEuler,
    fromMat3: () => fromMat3,
    fromValues: () => fromValues4,
    getAngle: () => getAngle,
    getAxisAngle: () => getAxisAngle,
    identity: () => identity2,
    invert: () => invert2,
    len: () => len3,
    length: () => length3,
    lerp: () => lerp3,
    ln: () => ln,
    mul: () => mul4,
    multiply: () => multiply4,
    normalize: () => normalize3,
    pow: () => pow,
    random: () => random3,
    rotateX: () => rotateX3,
    rotateY: () => rotateY3,
    rotateZ: () => rotateZ3,
    rotationTo: () => rotationTo,
    scale: () => scale4,
    set: () => set4,
    setAxes: () => setAxes,
    setAxisAngle: () => setAxisAngle,
    slerp: () => slerp2,
    sqlerp: () => sqlerp,
    sqrLen: () => sqrLen3,
    squaredLength: () => squaredLength3,
    str: () => str4
  });

  // node_modules/gl-matrix/esm/vec3.js
  var vec3_exports = {};
  __export(vec3_exports, {
    add: () => add2,
    angle: () => angle,
    bezier: () => bezier,
    ceil: () => ceil,
    clone: () => clone2,
    copy: () => copy2,
    create: () => create3,
    cross: () => cross,
    dist: () => dist,
    distance: () => distance,
    div: () => div,
    divide: () => divide,
    dot: () => dot,
    equals: () => equals2,
    exactEquals: () => exactEquals2,
    floor: () => floor,
    forEach: () => forEach,
    fromValues: () => fromValues2,
    hermite: () => hermite,
    inverse: () => inverse,
    len: () => len,
    length: () => length,
    lerp: () => lerp,
    max: () => max,
    min: () => min,
    mul: () => mul2,
    multiply: () => multiply2,
    negate: () => negate,
    normalize: () => normalize,
    random: () => random,
    rotateX: () => rotateX2,
    rotateY: () => rotateY2,
    rotateZ: () => rotateZ2,
    round: () => round2,
    scale: () => scale2,
    scaleAndAdd: () => scaleAndAdd,
    set: () => set2,
    slerp: () => slerp,
    sqrDist: () => sqrDist,
    sqrLen: () => sqrLen,
    squaredDistance: () => squaredDistance,
    squaredLength: () => squaredLength,
    str: () => str2,
    sub: () => sub2,
    subtract: () => subtract2,
    transformMat3: () => transformMat3,
    transformMat4: () => transformMat4,
    transformQuat: () => transformQuat,
    zero: () => zero
  });
  function create3() {
    var out = new ARRAY_TYPE(3);
    if (ARRAY_TYPE != Float32Array) {
      out[0] = 0;
      out[1] = 0;
      out[2] = 0;
    }
    return out;
  }
  function clone2(a) {
    var out = new ARRAY_TYPE(3);
    out[0] = a[0];
    out[1] = a[1];
    out[2] = a[2];
    return out;
  }
  function length(a) {
    var x = a[0];
    var y = a[1];
    var z = a[2];
    return Math.sqrt(x * x + y * y + z * z);
  }
  function fromValues2(x, y, z) {
    var out = new ARRAY_TYPE(3);
    out[0] = x;
    out[1] = y;
    out[2] = z;
    return out;
  }
  function copy2(out, a) {
    out[0] = a[0];
    out[1] = a[1];
    out[2] = a[2];
    return out;
  }
  function set2(out, x, y, z) {
    out[0] = x;
    out[1] = y;
    out[2] = z;
    return out;
  }
  function add2(out, a, b) {
    out[0] = a[0] + b[0];
    out[1] = a[1] + b[1];
    out[2] = a[2] + b[2];
    return out;
  }
  function subtract2(out, a, b) {
    out[0] = a[0] - b[0];
    out[1] = a[1] - b[1];
    out[2] = a[2] - b[2];
    return out;
  }
  function multiply2(out, a, b) {
    out[0] = a[0] * b[0];
    out[1] = a[1] * b[1];
    out[2] = a[2] * b[2];
    return out;
  }
  function divide(out, a, b) {
    out[0] = a[0] / b[0];
    out[1] = a[1] / b[1];
    out[2] = a[2] / b[2];
    return out;
  }
  function ceil(out, a) {
    out[0] = Math.ceil(a[0]);
    out[1] = Math.ceil(a[1]);
    out[2] = Math.ceil(a[2]);
    return out;
  }
  function floor(out, a) {
    out[0] = Math.floor(a[0]);
    out[1] = Math.floor(a[1]);
    out[2] = Math.floor(a[2]);
    return out;
  }
  function min(out, a, b) {
    out[0] = Math.min(a[0], b[0]);
    out[1] = Math.min(a[1], b[1]);
    out[2] = Math.min(a[2], b[2]);
    return out;
  }
  function max(out, a, b) {
    out[0] = Math.max(a[0], b[0]);
    out[1] = Math.max(a[1], b[1]);
    out[2] = Math.max(a[2], b[2]);
    return out;
  }
  function round2(out, a) {
    out[0] = round(a[0]);
    out[1] = round(a[1]);
    out[2] = round(a[2]);
    return out;
  }
  function scale2(out, a, b) {
    out[0] = a[0] * b;
    out[1] = a[1] * b;
    out[2] = a[2] * b;
    return out;
  }
  function scaleAndAdd(out, a, b, scale6) {
    out[0] = a[0] + b[0] * scale6;
    out[1] = a[1] + b[1] * scale6;
    out[2] = a[2] + b[2] * scale6;
    return out;
  }
  function distance(a, b) {
    var x = b[0] - a[0];
    var y = b[1] - a[1];
    var z = b[2] - a[2];
    return Math.sqrt(x * x + y * y + z * z);
  }
  function squaredDistance(a, b) {
    var x = b[0] - a[0];
    var y = b[1] - a[1];
    var z = b[2] - a[2];
    return x * x + y * y + z * z;
  }
  function squaredLength(a) {
    var x = a[0];
    var y = a[1];
    var z = a[2];
    return x * x + y * y + z * z;
  }
  function negate(out, a) {
    out[0] = -a[0];
    out[1] = -a[1];
    out[2] = -a[2];
    return out;
  }
  function inverse(out, a) {
    out[0] = 1 / a[0];
    out[1] = 1 / a[1];
    out[2] = 1 / a[2];
    return out;
  }
  function normalize(out, a) {
    var x = a[0];
    var y = a[1];
    var z = a[2];
    var len5 = x * x + y * y + z * z;
    if (len5 > 0) {
      len5 = 1 / Math.sqrt(len5);
    }
    out[0] = a[0] * len5;
    out[1] = a[1] * len5;
    out[2] = a[2] * len5;
    return out;
  }
  function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }
  function cross(out, a, b) {
    var ax = a[0], ay = a[1], az = a[2];
    var bx = b[0], by = b[1], bz = b[2];
    out[0] = ay * bz - az * by;
    out[1] = az * bx - ax * bz;
    out[2] = ax * by - ay * bx;
    return out;
  }
  function lerp(out, a, b, t) {
    var ax = a[0];
    var ay = a[1];
    var az = a[2];
    out[0] = ax + t * (b[0] - ax);
    out[1] = ay + t * (b[1] - ay);
    out[2] = az + t * (b[2] - az);
    return out;
  }
  function slerp(out, a, b, t) {
    var angle2 = Math.acos(Math.min(Math.max(dot(a, b), -1), 1));
    var sinTotal = Math.sin(angle2);
    var ratioA = Math.sin((1 - t) * angle2) / sinTotal;
    var ratioB = Math.sin(t * angle2) / sinTotal;
    out[0] = ratioA * a[0] + ratioB * b[0];
    out[1] = ratioA * a[1] + ratioB * b[1];
    out[2] = ratioA * a[2] + ratioB * b[2];
    return out;
  }
  function hermite(out, a, b, c, d, t) {
    var factorTimes2 = t * t;
    var factor1 = factorTimes2 * (2 * t - 3) + 1;
    var factor2 = factorTimes2 * (t - 2) + t;
    var factor3 = factorTimes2 * (t - 1);
    var factor4 = factorTimes2 * (3 - 2 * t);
    out[0] = a[0] * factor1 + b[0] * factor2 + c[0] * factor3 + d[0] * factor4;
    out[1] = a[1] * factor1 + b[1] * factor2 + c[1] * factor3 + d[1] * factor4;
    out[2] = a[2] * factor1 + b[2] * factor2 + c[2] * factor3 + d[2] * factor4;
    return out;
  }
  function bezier(out, a, b, c, d, t) {
    var inverseFactor = 1 - t;
    var inverseFactorTimesTwo = inverseFactor * inverseFactor;
    var factorTimes2 = t * t;
    var factor1 = inverseFactorTimesTwo * inverseFactor;
    var factor2 = 3 * t * inverseFactorTimesTwo;
    var factor3 = 3 * factorTimes2 * inverseFactor;
    var factor4 = factorTimes2 * t;
    out[0] = a[0] * factor1 + b[0] * factor2 + c[0] * factor3 + d[0] * factor4;
    out[1] = a[1] * factor1 + b[1] * factor2 + c[1] * factor3 + d[1] * factor4;
    out[2] = a[2] * factor1 + b[2] * factor2 + c[2] * factor3 + d[2] * factor4;
    return out;
  }
  function random(out, scale6) {
    scale6 = scale6 === void 0 ? 1 : scale6;
    var r = RANDOM() * 2 * Math.PI;
    var z = RANDOM() * 2 - 1;
    var zScale = Math.sqrt(1 - z * z) * scale6;
    out[0] = Math.cos(r) * zScale;
    out[1] = Math.sin(r) * zScale;
    out[2] = z * scale6;
    return out;
  }
  function transformMat4(out, a, m) {
    var x = a[0], y = a[1], z = a[2];
    var w = m[3] * x + m[7] * y + m[11] * z + m[15];
    w = w || 1;
    out[0] = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w;
    out[1] = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
    out[2] = (m[2] * x + m[6] * y + m[10] * z + m[14]) / w;
    return out;
  }
  function transformMat3(out, a, m) {
    var x = a[0], y = a[1], z = a[2];
    out[0] = x * m[0] + y * m[3] + z * m[6];
    out[1] = x * m[1] + y * m[4] + z * m[7];
    out[2] = x * m[2] + y * m[5] + z * m[8];
    return out;
  }
  function transformQuat(out, a, q) {
    var qx = q[0], qy = q[1], qz = q[2], qw = q[3];
    var vx = a[0], vy = a[1], vz = a[2];
    var tx = qy * vz - qz * vy;
    var ty = qz * vx - qx * vz;
    var tz = qx * vy - qy * vx;
    tx = tx + tx;
    ty = ty + ty;
    tz = tz + tz;
    out[0] = vx + qw * tx + qy * tz - qz * ty;
    out[1] = vy + qw * ty + qz * tx - qx * tz;
    out[2] = vz + qw * tz + qx * ty - qy * tx;
    return out;
  }
  function rotateX2(out, a, b, rad) {
    var p = [], r = [];
    p[0] = a[0] - b[0];
    p[1] = a[1] - b[1];
    p[2] = a[2] - b[2];
    r[0] = p[0];
    r[1] = p[1] * Math.cos(rad) - p[2] * Math.sin(rad);
    r[2] = p[1] * Math.sin(rad) + p[2] * Math.cos(rad);
    out[0] = r[0] + b[0];
    out[1] = r[1] + b[1];
    out[2] = r[2] + b[2];
    return out;
  }
  function rotateY2(out, a, b, rad) {
    var p = [], r = [];
    p[0] = a[0] - b[0];
    p[1] = a[1] - b[1];
    p[2] = a[2] - b[2];
    r[0] = p[2] * Math.sin(rad) + p[0] * Math.cos(rad);
    r[1] = p[1];
    r[2] = p[2] * Math.cos(rad) - p[0] * Math.sin(rad);
    out[0] = r[0] + b[0];
    out[1] = r[1] + b[1];
    out[2] = r[2] + b[2];
    return out;
  }
  function rotateZ2(out, a, b, rad) {
    var p = [], r = [];
    p[0] = a[0] - b[0];
    p[1] = a[1] - b[1];
    p[2] = a[2] - b[2];
    r[0] = p[0] * Math.cos(rad) - p[1] * Math.sin(rad);
    r[1] = p[0] * Math.sin(rad) + p[1] * Math.cos(rad);
    r[2] = p[2];
    out[0] = r[0] + b[0];
    out[1] = r[1] + b[1];
    out[2] = r[2] + b[2];
    return out;
  }
  function angle(a, b) {
    var ax = a[0], ay = a[1], az = a[2], bx = b[0], by = b[1], bz = b[2], mag = Math.sqrt((ax * ax + ay * ay + az * az) * (bx * bx + by * by + bz * bz)), cosine = mag && dot(a, b) / mag;
    return Math.acos(Math.min(Math.max(cosine, -1), 1));
  }
  function zero(out) {
    out[0] = 0;
    out[1] = 0;
    out[2] = 0;
    return out;
  }
  function str2(a) {
    return "vec3(" + a[0] + ", " + a[1] + ", " + a[2] + ")";
  }
  function exactEquals2(a, b) {
    return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  }
  function equals2(a, b) {
    var a0 = a[0], a1 = a[1], a2 = a[2];
    var b0 = b[0], b1 = b[1], b2 = b[2];
    return Math.abs(a0 - b0) <= EPSILON * Math.max(1, Math.abs(a0), Math.abs(b0)) && Math.abs(a1 - b1) <= EPSILON * Math.max(1, Math.abs(a1), Math.abs(b1)) && Math.abs(a2 - b2) <= EPSILON * Math.max(1, Math.abs(a2), Math.abs(b2));
  }
  var sub2 = subtract2;
  var mul2 = multiply2;
  var div = divide;
  var dist = distance;
  var sqrDist = squaredDistance;
  var len = length;
  var sqrLen = squaredLength;
  var forEach = function() {
    var vec = create3();
    return function(a, stride, offset2, count, fn, arg) {
      var i, l;
      if (!stride) {
        stride = 3;
      }
      if (!offset2) {
        offset2 = 0;
      }
      if (count) {
        l = Math.min(count * stride + offset2, a.length);
      } else {
        l = a.length;
      }
      for (i = offset2; i < l; i += stride) {
        vec[0] = a[i];
        vec[1] = a[i + 1];
        vec[2] = a[i + 2];
        fn(vec, vec, arg);
        a[i] = vec[0];
        a[i + 1] = vec[1];
        a[i + 2] = vec[2];
      }
      return a;
    };
  }();

  // node_modules/gl-matrix/esm/vec4.js
  var vec4_exports = {};
  __export(vec4_exports, {
    add: () => add3,
    ceil: () => ceil2,
    clone: () => clone3,
    copy: () => copy3,
    create: () => create4,
    cross: () => cross2,
    dist: () => dist2,
    distance: () => distance2,
    div: () => div2,
    divide: () => divide2,
    dot: () => dot2,
    equals: () => equals3,
    exactEquals: () => exactEquals3,
    floor: () => floor2,
    forEach: () => forEach2,
    fromValues: () => fromValues3,
    inverse: () => inverse2,
    len: () => len2,
    length: () => length2,
    lerp: () => lerp2,
    max: () => max2,
    min: () => min2,
    mul: () => mul3,
    multiply: () => multiply3,
    negate: () => negate2,
    normalize: () => normalize2,
    random: () => random2,
    round: () => round3,
    scale: () => scale3,
    scaleAndAdd: () => scaleAndAdd2,
    set: () => set3,
    sqrDist: () => sqrDist2,
    sqrLen: () => sqrLen2,
    squaredDistance: () => squaredDistance2,
    squaredLength: () => squaredLength2,
    str: () => str3,
    sub: () => sub3,
    subtract: () => subtract3,
    transformMat4: () => transformMat42,
    transformQuat: () => transformQuat2,
    zero: () => zero2
  });
  function create4() {
    var out = new ARRAY_TYPE(4);
    if (ARRAY_TYPE != Float32Array) {
      out[0] = 0;
      out[1] = 0;
      out[2] = 0;
      out[3] = 0;
    }
    return out;
  }
  function clone3(a) {
    var out = new ARRAY_TYPE(4);
    out[0] = a[0];
    out[1] = a[1];
    out[2] = a[2];
    out[3] = a[3];
    return out;
  }
  function fromValues3(x, y, z, w) {
    var out = new ARRAY_TYPE(4);
    out[0] = x;
    out[1] = y;
    out[2] = z;
    out[3] = w;
    return out;
  }
  function copy3(out, a) {
    out[0] = a[0];
    out[1] = a[1];
    out[2] = a[2];
    out[3] = a[3];
    return out;
  }
  function set3(out, x, y, z, w) {
    out[0] = x;
    out[1] = y;
    out[2] = z;
    out[3] = w;
    return out;
  }
  function add3(out, a, b) {
    out[0] = a[0] + b[0];
    out[1] = a[1] + b[1];
    out[2] = a[2] + b[2];
    out[3] = a[3] + b[3];
    return out;
  }
  function subtract3(out, a, b) {
    out[0] = a[0] - b[0];
    out[1] = a[1] - b[1];
    out[2] = a[2] - b[2];
    out[3] = a[3] - b[3];
    return out;
  }
  function multiply3(out, a, b) {
    out[0] = a[0] * b[0];
    out[1] = a[1] * b[1];
    out[2] = a[2] * b[2];
    out[3] = a[3] * b[3];
    return out;
  }
  function divide2(out, a, b) {
    out[0] = a[0] / b[0];
    out[1] = a[1] / b[1];
    out[2] = a[2] / b[2];
    out[3] = a[3] / b[3];
    return out;
  }
  function ceil2(out, a) {
    out[0] = Math.ceil(a[0]);
    out[1] = Math.ceil(a[1]);
    out[2] = Math.ceil(a[2]);
    out[3] = Math.ceil(a[3]);
    return out;
  }
  function floor2(out, a) {
    out[0] = Math.floor(a[0]);
    out[1] = Math.floor(a[1]);
    out[2] = Math.floor(a[2]);
    out[3] = Math.floor(a[3]);
    return out;
  }
  function min2(out, a, b) {
    out[0] = Math.min(a[0], b[0]);
    out[1] = Math.min(a[1], b[1]);
    out[2] = Math.min(a[2], b[2]);
    out[3] = Math.min(a[3], b[3]);
    return out;
  }
  function max2(out, a, b) {
    out[0] = Math.max(a[0], b[0]);
    out[1] = Math.max(a[1], b[1]);
    out[2] = Math.max(a[2], b[2]);
    out[3] = Math.max(a[3], b[3]);
    return out;
  }
  function round3(out, a) {
    out[0] = round(a[0]);
    out[1] = round(a[1]);
    out[2] = round(a[2]);
    out[3] = round(a[3]);
    return out;
  }
  function scale3(out, a, b) {
    out[0] = a[0] * b;
    out[1] = a[1] * b;
    out[2] = a[2] * b;
    out[3] = a[3] * b;
    return out;
  }
  function scaleAndAdd2(out, a, b, scale6) {
    out[0] = a[0] + b[0] * scale6;
    out[1] = a[1] + b[1] * scale6;
    out[2] = a[2] + b[2] * scale6;
    out[3] = a[3] + b[3] * scale6;
    return out;
  }
  function distance2(a, b) {
    var x = b[0] - a[0];
    var y = b[1] - a[1];
    var z = b[2] - a[2];
    var w = b[3] - a[3];
    return Math.sqrt(x * x + y * y + z * z + w * w);
  }
  function squaredDistance2(a, b) {
    var x = b[0] - a[0];
    var y = b[1] - a[1];
    var z = b[2] - a[2];
    var w = b[3] - a[3];
    return x * x + y * y + z * z + w * w;
  }
  function length2(a) {
    var x = a[0];
    var y = a[1];
    var z = a[2];
    var w = a[3];
    return Math.sqrt(x * x + y * y + z * z + w * w);
  }
  function squaredLength2(a) {
    var x = a[0];
    var y = a[1];
    var z = a[2];
    var w = a[3];
    return x * x + y * y + z * z + w * w;
  }
  function negate2(out, a) {
    out[0] = -a[0];
    out[1] = -a[1];
    out[2] = -a[2];
    out[3] = -a[3];
    return out;
  }
  function inverse2(out, a) {
    out[0] = 1 / a[0];
    out[1] = 1 / a[1];
    out[2] = 1 / a[2];
    out[3] = 1 / a[3];
    return out;
  }
  function normalize2(out, a) {
    var x = a[0];
    var y = a[1];
    var z = a[2];
    var w = a[3];
    var len5 = x * x + y * y + z * z + w * w;
    if (len5 > 0) {
      len5 = 1 / Math.sqrt(len5);
    }
    out[0] = x * len5;
    out[1] = y * len5;
    out[2] = z * len5;
    out[3] = w * len5;
    return out;
  }
  function dot2(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  }
  function cross2(out, u, v, w) {
    var A = v[0] * w[1] - v[1] * w[0], B = v[0] * w[2] - v[2] * w[0], C = v[0] * w[3] - v[3] * w[0], D = v[1] * w[2] - v[2] * w[1], E = v[1] * w[3] - v[3] * w[1], F = v[2] * w[3] - v[3] * w[2];
    var G = u[0];
    var H = u[1];
    var I = u[2];
    var J = u[3];
    out[0] = H * F - I * E + J * D;
    out[1] = -(G * F) + I * C - J * B;
    out[2] = G * E - H * C + J * A;
    out[3] = -(G * D) + H * B - I * A;
    return out;
  }
  function lerp2(out, a, b, t) {
    var ax = a[0];
    var ay = a[1];
    var az = a[2];
    var aw = a[3];
    out[0] = ax + t * (b[0] - ax);
    out[1] = ay + t * (b[1] - ay);
    out[2] = az + t * (b[2] - az);
    out[3] = aw + t * (b[3] - aw);
    return out;
  }
  function random2(out, scale6) {
    scale6 = scale6 === void 0 ? 1 : scale6;
    var v1, v2, v3, v4;
    var s1, s2;
    var rand;
    rand = RANDOM();
    v1 = rand * 2 - 1;
    v2 = (4 * RANDOM() - 2) * Math.sqrt(rand * -rand + rand);
    s1 = v1 * v1 + v2 * v2;
    rand = RANDOM();
    v3 = rand * 2 - 1;
    v4 = (4 * RANDOM() - 2) * Math.sqrt(rand * -rand + rand);
    s2 = v3 * v3 + v4 * v4;
    var d = Math.sqrt((1 - s1) / s2);
    out[0] = scale6 * v1;
    out[1] = scale6 * v2;
    out[2] = scale6 * v3 * d;
    out[3] = scale6 * v4 * d;
    return out;
  }
  function transformMat42(out, a, m) {
    var x = a[0], y = a[1], z = a[2], w = a[3];
    out[0] = m[0] * x + m[4] * y + m[8] * z + m[12] * w;
    out[1] = m[1] * x + m[5] * y + m[9] * z + m[13] * w;
    out[2] = m[2] * x + m[6] * y + m[10] * z + m[14] * w;
    out[3] = m[3] * x + m[7] * y + m[11] * z + m[15] * w;
    return out;
  }
  function transformQuat2(out, a, q) {
    var qx = q[0], qy = q[1], qz = q[2], qw = q[3];
    var vx = a[0], vy = a[1], vz = a[2];
    var tx = qy * vz - qz * vy;
    var ty = qz * vx - qx * vz;
    var tz = qx * vy - qy * vx;
    tx = tx + tx;
    ty = ty + ty;
    tz = tz + tz;
    out[0] = vx + qw * tx + qy * tz - qz * ty;
    out[1] = vy + qw * ty + qz * tx - qx * tz;
    out[2] = vz + qw * tz + qx * ty - qy * tx;
    out[3] = a[3];
    return out;
  }
  function zero2(out) {
    out[0] = 0;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    return out;
  }
  function str3(a) {
    return "vec4(" + a[0] + ", " + a[1] + ", " + a[2] + ", " + a[3] + ")";
  }
  function exactEquals3(a, b) {
    return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3];
  }
  function equals3(a, b) {
    var a0 = a[0], a1 = a[1], a2 = a[2], a3 = a[3];
    var b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
    return Math.abs(a0 - b0) <= EPSILON * Math.max(1, Math.abs(a0), Math.abs(b0)) && Math.abs(a1 - b1) <= EPSILON * Math.max(1, Math.abs(a1), Math.abs(b1)) && Math.abs(a2 - b2) <= EPSILON * Math.max(1, Math.abs(a2), Math.abs(b2)) && Math.abs(a3 - b3) <= EPSILON * Math.max(1, Math.abs(a3), Math.abs(b3));
  }
  var sub3 = subtract3;
  var mul3 = multiply3;
  var div2 = divide2;
  var dist2 = distance2;
  var sqrDist2 = squaredDistance2;
  var len2 = length2;
  var sqrLen2 = squaredLength2;
  var forEach2 = function() {
    var vec = create4();
    return function(a, stride, offset2, count, fn, arg) {
      var i, l;
      if (!stride) {
        stride = 4;
      }
      if (!offset2) {
        offset2 = 0;
      }
      if (count) {
        l = Math.min(count * stride + offset2, a.length);
      } else {
        l = a.length;
      }
      for (i = offset2; i < l; i += stride) {
        vec[0] = a[i];
        vec[1] = a[i + 1];
        vec[2] = a[i + 2];
        vec[3] = a[i + 3];
        fn(vec, vec, arg);
        a[i] = vec[0];
        a[i + 1] = vec[1];
        a[i + 2] = vec[2];
        a[i + 3] = vec[3];
      }
      return a;
    };
  }();

  // node_modules/gl-matrix/esm/quat.js
  function create5() {
    var out = new ARRAY_TYPE(4);
    if (ARRAY_TYPE != Float32Array) {
      out[0] = 0;
      out[1] = 0;
      out[2] = 0;
    }
    out[3] = 1;
    return out;
  }
  function identity2(out) {
    out[0] = 0;
    out[1] = 0;
    out[2] = 0;
    out[3] = 1;
    return out;
  }
  function setAxisAngle(out, axis2, rad) {
    rad = rad * 0.5;
    var s = Math.sin(rad);
    out[0] = s * axis2[0];
    out[1] = s * axis2[1];
    out[2] = s * axis2[2];
    out[3] = Math.cos(rad);
    return out;
  }
  function getAxisAngle(out_axis, q) {
    var rad = Math.acos(q[3]) * 2;
    var s = Math.sin(rad / 2);
    if (s > EPSILON) {
      out_axis[0] = q[0] / s;
      out_axis[1] = q[1] / s;
      out_axis[2] = q[2] / s;
    } else {
      out_axis[0] = 1;
      out_axis[1] = 0;
      out_axis[2] = 0;
    }
    return rad;
  }
  function getAngle(a, b) {
    var dotproduct = dot3(a, b);
    return Math.acos(2 * dotproduct * dotproduct - 1);
  }
  function multiply4(out, a, b) {
    var ax = a[0], ay = a[1], az = a[2], aw = a[3];
    var bx = b[0], by = b[1], bz = b[2], bw = b[3];
    out[0] = ax * bw + aw * bx + ay * bz - az * by;
    out[1] = ay * bw + aw * by + az * bx - ax * bz;
    out[2] = az * bw + aw * bz + ax * by - ay * bx;
    out[3] = aw * bw - ax * bx - ay * by - az * bz;
    return out;
  }
  function rotateX3(out, a, rad) {
    rad *= 0.5;
    var ax = a[0], ay = a[1], az = a[2], aw = a[3];
    var bx = Math.sin(rad), bw = Math.cos(rad);
    out[0] = ax * bw + aw * bx;
    out[1] = ay * bw + az * bx;
    out[2] = az * bw - ay * bx;
    out[3] = aw * bw - ax * bx;
    return out;
  }
  function rotateY3(out, a, rad) {
    rad *= 0.5;
    var ax = a[0], ay = a[1], az = a[2], aw = a[3];
    var by = Math.sin(rad), bw = Math.cos(rad);
    out[0] = ax * bw - az * by;
    out[1] = ay * bw + aw * by;
    out[2] = az * bw + ax * by;
    out[3] = aw * bw - ay * by;
    return out;
  }
  function rotateZ3(out, a, rad) {
    rad *= 0.5;
    var ax = a[0], ay = a[1], az = a[2], aw = a[3];
    var bz = Math.sin(rad), bw = Math.cos(rad);
    out[0] = ax * bw + ay * bz;
    out[1] = ay * bw - ax * bz;
    out[2] = az * bw + aw * bz;
    out[3] = aw * bw - az * bz;
    return out;
  }
  function calculateW(out, a) {
    var x = a[0], y = a[1], z = a[2];
    out[0] = x;
    out[1] = y;
    out[2] = z;
    out[3] = Math.sqrt(Math.abs(1 - x * x - y * y - z * z));
    return out;
  }
  function exp(out, a) {
    var x = a[0], y = a[1], z = a[2], w = a[3];
    var r = Math.sqrt(x * x + y * y + z * z);
    var et = Math.exp(w);
    var s = r > 0 ? et * Math.sin(r) / r : 0;
    out[0] = x * s;
    out[1] = y * s;
    out[2] = z * s;
    out[3] = et * Math.cos(r);
    return out;
  }
  function ln(out, a) {
    var x = a[0], y = a[1], z = a[2], w = a[3];
    var r = Math.sqrt(x * x + y * y + z * z);
    var t = r > 0 ? Math.atan2(r, w) / r : 0;
    out[0] = x * t;
    out[1] = y * t;
    out[2] = z * t;
    out[3] = 0.5 * Math.log(x * x + y * y + z * z + w * w);
    return out;
  }
  function pow(out, a, b) {
    ln(out, a);
    scale4(out, out, b);
    exp(out, out);
    return out;
  }
  function slerp2(out, a, b, t) {
    var ax = a[0], ay = a[1], az = a[2], aw = a[3];
    var bx = b[0], by = b[1], bz = b[2], bw = b[3];
    var omega, cosom, sinom, scale0, scale1;
    cosom = ax * bx + ay * by + az * bz + aw * bw;
    if (cosom < 0) {
      cosom = -cosom;
      bx = -bx;
      by = -by;
      bz = -bz;
      bw = -bw;
    }
    if (1 - cosom > EPSILON) {
      omega = Math.acos(cosom);
      sinom = Math.sin(omega);
      scale0 = Math.sin((1 - t) * omega) / sinom;
      scale1 = Math.sin(t * omega) / sinom;
    } else {
      scale0 = 1 - t;
      scale1 = t;
    }
    out[0] = scale0 * ax + scale1 * bx;
    out[1] = scale0 * ay + scale1 * by;
    out[2] = scale0 * az + scale1 * bz;
    out[3] = scale0 * aw + scale1 * bw;
    return out;
  }
  function random3(out) {
    var u1 = RANDOM();
    var u2 = RANDOM();
    var u3 = RANDOM();
    var sqrt1MinusU1 = Math.sqrt(1 - u1);
    var sqrtU1 = Math.sqrt(u1);
    out[0] = sqrt1MinusU1 * Math.sin(2 * Math.PI * u2);
    out[1] = sqrt1MinusU1 * Math.cos(2 * Math.PI * u2);
    out[2] = sqrtU1 * Math.sin(2 * Math.PI * u3);
    out[3] = sqrtU1 * Math.cos(2 * Math.PI * u3);
    return out;
  }
  function invert2(out, a) {
    var a0 = a[0], a1 = a[1], a2 = a[2], a3 = a[3];
    var dot5 = a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3;
    var invDot = dot5 ? 1 / dot5 : 0;
    out[0] = -a0 * invDot;
    out[1] = -a1 * invDot;
    out[2] = -a2 * invDot;
    out[3] = a3 * invDot;
    return out;
  }
  function conjugate(out, a) {
    out[0] = -a[0];
    out[1] = -a[1];
    out[2] = -a[2];
    out[3] = a[3];
    return out;
  }
  function fromMat3(out, m) {
    var fTrace = m[0] + m[4] + m[8];
    var fRoot;
    if (fTrace > 0) {
      fRoot = Math.sqrt(fTrace + 1);
      out[3] = 0.5 * fRoot;
      fRoot = 0.5 / fRoot;
      out[0] = (m[5] - m[7]) * fRoot;
      out[1] = (m[6] - m[2]) * fRoot;
      out[2] = (m[1] - m[3]) * fRoot;
    } else {
      var i = 0;
      if (m[4] > m[0])
        i = 1;
      if (m[8] > m[i * 3 + i])
        i = 2;
      var j = (i + 1) % 3;
      var k = (i + 2) % 3;
      fRoot = Math.sqrt(m[i * 3 + i] - m[j * 3 + j] - m[k * 3 + k] + 1);
      out[i] = 0.5 * fRoot;
      fRoot = 0.5 / fRoot;
      out[3] = (m[j * 3 + k] - m[k * 3 + j]) * fRoot;
      out[j] = (m[j * 3 + i] + m[i * 3 + j]) * fRoot;
      out[k] = (m[k * 3 + i] + m[i * 3 + k]) * fRoot;
    }
    return out;
  }
  function fromEuler(out, x, y, z) {
    var order = arguments.length > 4 && arguments[4] !== void 0 ? arguments[4] : ANGLE_ORDER;
    var halfToRad = Math.PI / 360;
    x *= halfToRad;
    z *= halfToRad;
    y *= halfToRad;
    var sx = Math.sin(x);
    var cx = Math.cos(x);
    var sy = Math.sin(y);
    var cy = Math.cos(y);
    var sz = Math.sin(z);
    var cz = Math.cos(z);
    switch (order) {
      case "xyz":
        out[0] = sx * cy * cz + cx * sy * sz;
        out[1] = cx * sy * cz - sx * cy * sz;
        out[2] = cx * cy * sz + sx * sy * cz;
        out[3] = cx * cy * cz - sx * sy * sz;
        break;
      case "xzy":
        out[0] = sx * cy * cz - cx * sy * sz;
        out[1] = cx * sy * cz - sx * cy * sz;
        out[2] = cx * cy * sz + sx * sy * cz;
        out[3] = cx * cy * cz + sx * sy * sz;
        break;
      case "yxz":
        out[0] = sx * cy * cz + cx * sy * sz;
        out[1] = cx * sy * cz - sx * cy * sz;
        out[2] = cx * cy * sz - sx * sy * cz;
        out[3] = cx * cy * cz + sx * sy * sz;
        break;
      case "yzx":
        out[0] = sx * cy * cz + cx * sy * sz;
        out[1] = cx * sy * cz + sx * cy * sz;
        out[2] = cx * cy * sz - sx * sy * cz;
        out[3] = cx * cy * cz - sx * sy * sz;
        break;
      case "zxy":
        out[0] = sx * cy * cz - cx * sy * sz;
        out[1] = cx * sy * cz + sx * cy * sz;
        out[2] = cx * cy * sz + sx * sy * cz;
        out[3] = cx * cy * cz - sx * sy * sz;
        break;
      case "zyx":
        out[0] = sx * cy * cz - cx * sy * sz;
        out[1] = cx * sy * cz + sx * cy * sz;
        out[2] = cx * cy * sz - sx * sy * cz;
        out[3] = cx * cy * cz + sx * sy * sz;
        break;
      default:
        throw new Error("Unknown angle order " + order);
    }
    return out;
  }
  function str4(a) {
    return "quat(" + a[0] + ", " + a[1] + ", " + a[2] + ", " + a[3] + ")";
  }
  var clone4 = clone3;
  var fromValues4 = fromValues3;
  var copy4 = copy3;
  var set4 = set3;
  var add4 = add3;
  var mul4 = multiply4;
  var scale4 = scale3;
  var dot3 = dot2;
  var lerp3 = lerp2;
  var length3 = length2;
  var len3 = length3;
  var squaredLength3 = squaredLength2;
  var sqrLen3 = squaredLength3;
  var normalize3 = normalize2;
  var exactEquals4 = exactEquals3;
  function equals4(a, b) {
    return Math.abs(dot2(a, b)) >= 1 - EPSILON;
  }
  var rotationTo = function() {
    var tmpvec3 = create3();
    var xUnitVec3 = fromValues2(1, 0, 0);
    var yUnitVec3 = fromValues2(0, 1, 0);
    return function(out, a, b) {
      var dot5 = dot(a, b);
      if (dot5 < -0.999999) {
        cross(tmpvec3, xUnitVec3, a);
        if (len(tmpvec3) < 1e-6)
          cross(tmpvec3, yUnitVec3, a);
        normalize(tmpvec3, tmpvec3);
        setAxisAngle(out, tmpvec3, Math.PI);
        return out;
      } else if (dot5 > 0.999999) {
        out[0] = 0;
        out[1] = 0;
        out[2] = 0;
        out[3] = 1;
        return out;
      } else {
        cross(tmpvec3, a, b);
        out[0] = tmpvec3[0];
        out[1] = tmpvec3[1];
        out[2] = tmpvec3[2];
        out[3] = 1 + dot5;
        return normalize3(out, out);
      }
    };
  }();
  var sqlerp = function() {
    var temp1 = create5();
    var temp2 = create5();
    return function(out, a, b, c, d, t) {
      slerp2(temp1, a, d, t);
      slerp2(temp2, b, c, t);
      slerp2(out, temp1, temp2, 2 * t * (1 - t));
      return out;
    };
  }();
  var setAxes = function() {
    var matr = create();
    return function(out, view, right, up) {
      matr[0] = right[0];
      matr[3] = right[1];
      matr[6] = right[2];
      matr[1] = up[0];
      matr[4] = up[1];
      matr[7] = up[2];
      matr[2] = -view[0];
      matr[5] = -view[1];
      matr[8] = -view[2];
      return normalize3(out, fromMat3(out, matr));
    };
  }();

  // node_modules/gl-matrix/esm/quat2.js
  var quat2_exports = {};
  __export(quat2_exports, {
    add: () => add5,
    clone: () => clone5,
    conjugate: () => conjugate2,
    copy: () => copy5,
    create: () => create6,
    dot: () => dot4,
    equals: () => equals5,
    exactEquals: () => exactEquals5,
    fromMat4: () => fromMat4,
    fromRotation: () => fromRotation2,
    fromRotationTranslation: () => fromRotationTranslation2,
    fromRotationTranslationValues: () => fromRotationTranslationValues,
    fromTranslation: () => fromTranslation2,
    fromValues: () => fromValues5,
    getDual: () => getDual,
    getReal: () => getReal,
    getTranslation: () => getTranslation2,
    identity: () => identity3,
    invert: () => invert3,
    len: () => len4,
    length: () => length4,
    lerp: () => lerp4,
    mul: () => mul5,
    multiply: () => multiply5,
    normalize: () => normalize4,
    rotateAroundAxis: () => rotateAroundAxis,
    rotateByQuatAppend: () => rotateByQuatAppend,
    rotateByQuatPrepend: () => rotateByQuatPrepend,
    rotateX: () => rotateX4,
    rotateY: () => rotateY4,
    rotateZ: () => rotateZ4,
    scale: () => scale5,
    set: () => set5,
    setDual: () => setDual,
    setReal: () => setReal,
    sqrLen: () => sqrLen4,
    squaredLength: () => squaredLength4,
    str: () => str5,
    translate: () => translate2
  });
  function create6() {
    var dq = new ARRAY_TYPE(8);
    if (ARRAY_TYPE != Float32Array) {
      dq[0] = 0;
      dq[1] = 0;
      dq[2] = 0;
      dq[4] = 0;
      dq[5] = 0;
      dq[6] = 0;
      dq[7] = 0;
    }
    dq[3] = 1;
    return dq;
  }
  function clone5(a) {
    var dq = new ARRAY_TYPE(8);
    dq[0] = a[0];
    dq[1] = a[1];
    dq[2] = a[2];
    dq[3] = a[3];
    dq[4] = a[4];
    dq[5] = a[5];
    dq[6] = a[6];
    dq[7] = a[7];
    return dq;
  }
  function fromValues5(x1, y1, z1, w1, x2, y2, z2, w2) {
    var dq = new ARRAY_TYPE(8);
    dq[0] = x1;
    dq[1] = y1;
    dq[2] = z1;
    dq[3] = w1;
    dq[4] = x2;
    dq[5] = y2;
    dq[6] = z2;
    dq[7] = w2;
    return dq;
  }
  function fromRotationTranslationValues(x1, y1, z1, w1, x2, y2, z2) {
    var dq = new ARRAY_TYPE(8);
    dq[0] = x1;
    dq[1] = y1;
    dq[2] = z1;
    dq[3] = w1;
    var ax = x2 * 0.5, ay = y2 * 0.5, az = z2 * 0.5;
    dq[4] = ax * w1 + ay * z1 - az * y1;
    dq[5] = ay * w1 + az * x1 - ax * z1;
    dq[6] = az * w1 + ax * y1 - ay * x1;
    dq[7] = -ax * x1 - ay * y1 - az * z1;
    return dq;
  }
  function fromRotationTranslation2(out, q, t) {
    var ax = t[0] * 0.5, ay = t[1] * 0.5, az = t[2] * 0.5, bx = q[0], by = q[1], bz = q[2], bw = q[3];
    out[0] = bx;
    out[1] = by;
    out[2] = bz;
    out[3] = bw;
    out[4] = ax * bw + ay * bz - az * by;
    out[5] = ay * bw + az * bx - ax * bz;
    out[6] = az * bw + ax * by - ay * bx;
    out[7] = -ax * bx - ay * by - az * bz;
    return out;
  }
  function fromTranslation2(out, t) {
    out[0] = 0;
    out[1] = 0;
    out[2] = 0;
    out[3] = 1;
    out[4] = t[0] * 0.5;
    out[5] = t[1] * 0.5;
    out[6] = t[2] * 0.5;
    out[7] = 0;
    return out;
  }
  function fromRotation2(out, q) {
    out[0] = q[0];
    out[1] = q[1];
    out[2] = q[2];
    out[3] = q[3];
    out[4] = 0;
    out[5] = 0;
    out[6] = 0;
    out[7] = 0;
    return out;
  }
  function fromMat4(out, a) {
    var outer = create5();
    getRotation(outer, a);
    var t = new ARRAY_TYPE(3);
    getTranslation(t, a);
    fromRotationTranslation2(out, outer, t);
    return out;
  }
  function copy5(out, a) {
    out[0] = a[0];
    out[1] = a[1];
    out[2] = a[2];
    out[3] = a[3];
    out[4] = a[4];
    out[5] = a[5];
    out[6] = a[6];
    out[7] = a[7];
    return out;
  }
  function identity3(out) {
    out[0] = 0;
    out[1] = 0;
    out[2] = 0;
    out[3] = 1;
    out[4] = 0;
    out[5] = 0;
    out[6] = 0;
    out[7] = 0;
    return out;
  }
  function set5(out, x1, y1, z1, w1, x2, y2, z2, w2) {
    out[0] = x1;
    out[1] = y1;
    out[2] = z1;
    out[3] = w1;
    out[4] = x2;
    out[5] = y2;
    out[6] = z2;
    out[7] = w2;
    return out;
  }
  var getReal = copy4;
  function getDual(out, a) {
    out[0] = a[4];
    out[1] = a[5];
    out[2] = a[6];
    out[3] = a[7];
    return out;
  }
  var setReal = copy4;
  function setDual(out, q) {
    out[4] = q[0];
    out[5] = q[1];
    out[6] = q[2];
    out[7] = q[3];
    return out;
  }
  function getTranslation2(out, a) {
    var ax = a[4], ay = a[5], az = a[6], aw = a[7], bx = -a[0], by = -a[1], bz = -a[2], bw = a[3];
    out[0] = (ax * bw + aw * bx + ay * bz - az * by) * 2;
    out[1] = (ay * bw + aw * by + az * bx - ax * bz) * 2;
    out[2] = (az * bw + aw * bz + ax * by - ay * bx) * 2;
    return out;
  }
  function translate2(out, a, v) {
    var ax1 = a[0], ay1 = a[1], az1 = a[2], aw1 = a[3], bx1 = v[0] * 0.5, by1 = v[1] * 0.5, bz1 = v[2] * 0.5, ax2 = a[4], ay2 = a[5], az2 = a[6], aw2 = a[7];
    out[0] = ax1;
    out[1] = ay1;
    out[2] = az1;
    out[3] = aw1;
    out[4] = aw1 * bx1 + ay1 * bz1 - az1 * by1 + ax2;
    out[5] = aw1 * by1 + az1 * bx1 - ax1 * bz1 + ay2;
    out[6] = aw1 * bz1 + ax1 * by1 - ay1 * bx1 + az2;
    out[7] = -ax1 * bx1 - ay1 * by1 - az1 * bz1 + aw2;
    return out;
  }
  function rotateX4(out, a, rad) {
    var bx = -a[0], by = -a[1], bz = -a[2], bw = a[3], ax = a[4], ay = a[5], az = a[6], aw = a[7], ax1 = ax * bw + aw * bx + ay * bz - az * by, ay1 = ay * bw + aw * by + az * bx - ax * bz, az1 = az * bw + aw * bz + ax * by - ay * bx, aw1 = aw * bw - ax * bx - ay * by - az * bz;
    rotateX3(out, a, rad);
    bx = out[0];
    by = out[1];
    bz = out[2];
    bw = out[3];
    out[4] = ax1 * bw + aw1 * bx + ay1 * bz - az1 * by;
    out[5] = ay1 * bw + aw1 * by + az1 * bx - ax1 * bz;
    out[6] = az1 * bw + aw1 * bz + ax1 * by - ay1 * bx;
    out[7] = aw1 * bw - ax1 * bx - ay1 * by - az1 * bz;
    return out;
  }
  function rotateY4(out, a, rad) {
    var bx = -a[0], by = -a[1], bz = -a[2], bw = a[3], ax = a[4], ay = a[5], az = a[6], aw = a[7], ax1 = ax * bw + aw * bx + ay * bz - az * by, ay1 = ay * bw + aw * by + az * bx - ax * bz, az1 = az * bw + aw * bz + ax * by - ay * bx, aw1 = aw * bw - ax * bx - ay * by - az * bz;
    rotateY3(out, a, rad);
    bx = out[0];
    by = out[1];
    bz = out[2];
    bw = out[3];
    out[4] = ax1 * bw + aw1 * bx + ay1 * bz - az1 * by;
    out[5] = ay1 * bw + aw1 * by + az1 * bx - ax1 * bz;
    out[6] = az1 * bw + aw1 * bz + ax1 * by - ay1 * bx;
    out[7] = aw1 * bw - ax1 * bx - ay1 * by - az1 * bz;
    return out;
  }
  function rotateZ4(out, a, rad) {
    var bx = -a[0], by = -a[1], bz = -a[2], bw = a[3], ax = a[4], ay = a[5], az = a[6], aw = a[7], ax1 = ax * bw + aw * bx + ay * bz - az * by, ay1 = ay * bw + aw * by + az * bx - ax * bz, az1 = az * bw + aw * bz + ax * by - ay * bx, aw1 = aw * bw - ax * bx - ay * by - az * bz;
    rotateZ3(out, a, rad);
    bx = out[0];
    by = out[1];
    bz = out[2];
    bw = out[3];
    out[4] = ax1 * bw + aw1 * bx + ay1 * bz - az1 * by;
    out[5] = ay1 * bw + aw1 * by + az1 * bx - ax1 * bz;
    out[6] = az1 * bw + aw1 * bz + ax1 * by - ay1 * bx;
    out[7] = aw1 * bw - ax1 * bx - ay1 * by - az1 * bz;
    return out;
  }
  function rotateByQuatAppend(out, a, q) {
    var qx = q[0], qy = q[1], qz = q[2], qw = q[3], ax = a[0], ay = a[1], az = a[2], aw = a[3];
    out[0] = ax * qw + aw * qx + ay * qz - az * qy;
    out[1] = ay * qw + aw * qy + az * qx - ax * qz;
    out[2] = az * qw + aw * qz + ax * qy - ay * qx;
    out[3] = aw * qw - ax * qx - ay * qy - az * qz;
    ax = a[4];
    ay = a[5];
    az = a[6];
    aw = a[7];
    out[4] = ax * qw + aw * qx + ay * qz - az * qy;
    out[5] = ay * qw + aw * qy + az * qx - ax * qz;
    out[6] = az * qw + aw * qz + ax * qy - ay * qx;
    out[7] = aw * qw - ax * qx - ay * qy - az * qz;
    return out;
  }
  function rotateByQuatPrepend(out, q, a) {
    var qx = q[0], qy = q[1], qz = q[2], qw = q[3], bx = a[0], by = a[1], bz = a[2], bw = a[3];
    out[0] = qx * bw + qw * bx + qy * bz - qz * by;
    out[1] = qy * bw + qw * by + qz * bx - qx * bz;
    out[2] = qz * bw + qw * bz + qx * by - qy * bx;
    out[3] = qw * bw - qx * bx - qy * by - qz * bz;
    bx = a[4];
    by = a[5];
    bz = a[6];
    bw = a[7];
    out[4] = qx * bw + qw * bx + qy * bz - qz * by;
    out[5] = qy * bw + qw * by + qz * bx - qx * bz;
    out[6] = qz * bw + qw * bz + qx * by - qy * bx;
    out[7] = qw * bw - qx * bx - qy * by - qz * bz;
    return out;
  }
  function rotateAroundAxis(out, a, axis2, rad) {
    if (Math.abs(rad) < EPSILON) {
      return copy5(out, a);
    }
    var axisLength = Math.sqrt(axis2[0] * axis2[0] + axis2[1] * axis2[1] + axis2[2] * axis2[2]);
    rad = rad * 0.5;
    var s = Math.sin(rad);
    var bx = s * axis2[0] / axisLength;
    var by = s * axis2[1] / axisLength;
    var bz = s * axis2[2] / axisLength;
    var bw = Math.cos(rad);
    var ax1 = a[0], ay1 = a[1], az1 = a[2], aw1 = a[3];
    out[0] = ax1 * bw + aw1 * bx + ay1 * bz - az1 * by;
    out[1] = ay1 * bw + aw1 * by + az1 * bx - ax1 * bz;
    out[2] = az1 * bw + aw1 * bz + ax1 * by - ay1 * bx;
    out[3] = aw1 * bw - ax1 * bx - ay1 * by - az1 * bz;
    var ax = a[4], ay = a[5], az = a[6], aw = a[7];
    out[4] = ax * bw + aw * bx + ay * bz - az * by;
    out[5] = ay * bw + aw * by + az * bx - ax * bz;
    out[6] = az * bw + aw * bz + ax * by - ay * bx;
    out[7] = aw * bw - ax * bx - ay * by - az * bz;
    return out;
  }
  function add5(out, a, b) {
    out[0] = a[0] + b[0];
    out[1] = a[1] + b[1];
    out[2] = a[2] + b[2];
    out[3] = a[3] + b[3];
    out[4] = a[4] + b[4];
    out[5] = a[5] + b[5];
    out[6] = a[6] + b[6];
    out[7] = a[7] + b[7];
    return out;
  }
  function multiply5(out, a, b) {
    var ax0 = a[0], ay0 = a[1], az0 = a[2], aw0 = a[3], bx1 = b[4], by1 = b[5], bz1 = b[6], bw1 = b[7], ax1 = a[4], ay1 = a[5], az1 = a[6], aw1 = a[7], bx0 = b[0], by0 = b[1], bz0 = b[2], bw0 = b[3];
    out[0] = ax0 * bw0 + aw0 * bx0 + ay0 * bz0 - az0 * by0;
    out[1] = ay0 * bw0 + aw0 * by0 + az0 * bx0 - ax0 * bz0;
    out[2] = az0 * bw0 + aw0 * bz0 + ax0 * by0 - ay0 * bx0;
    out[3] = aw0 * bw0 - ax0 * bx0 - ay0 * by0 - az0 * bz0;
    out[4] = ax0 * bw1 + aw0 * bx1 + ay0 * bz1 - az0 * by1 + ax1 * bw0 + aw1 * bx0 + ay1 * bz0 - az1 * by0;
    out[5] = ay0 * bw1 + aw0 * by1 + az0 * bx1 - ax0 * bz1 + ay1 * bw0 + aw1 * by0 + az1 * bx0 - ax1 * bz0;
    out[6] = az0 * bw1 + aw0 * bz1 + ax0 * by1 - ay0 * bx1 + az1 * bw0 + aw1 * bz0 + ax1 * by0 - ay1 * bx0;
    out[7] = aw0 * bw1 - ax0 * bx1 - ay0 * by1 - az0 * bz1 + aw1 * bw0 - ax1 * bx0 - ay1 * by0 - az1 * bz0;
    return out;
  }
  var mul5 = multiply5;
  function scale5(out, a, b) {
    out[0] = a[0] * b;
    out[1] = a[1] * b;
    out[2] = a[2] * b;
    out[3] = a[3] * b;
    out[4] = a[4] * b;
    out[5] = a[5] * b;
    out[6] = a[6] * b;
    out[7] = a[7] * b;
    return out;
  }
  var dot4 = dot3;
  function lerp4(out, a, b, t) {
    var mt = 1 - t;
    if (dot4(a, b) < 0)
      t = -t;
    out[0] = a[0] * mt + b[0] * t;
    out[1] = a[1] * mt + b[1] * t;
    out[2] = a[2] * mt + b[2] * t;
    out[3] = a[3] * mt + b[3] * t;
    out[4] = a[4] * mt + b[4] * t;
    out[5] = a[5] * mt + b[5] * t;
    out[6] = a[6] * mt + b[6] * t;
    out[7] = a[7] * mt + b[7] * t;
    return out;
  }
  function invert3(out, a) {
    var sqlen = squaredLength4(a);
    out[0] = -a[0] / sqlen;
    out[1] = -a[1] / sqlen;
    out[2] = -a[2] / sqlen;
    out[3] = a[3] / sqlen;
    out[4] = -a[4] / sqlen;
    out[5] = -a[5] / sqlen;
    out[6] = -a[6] / sqlen;
    out[7] = a[7] / sqlen;
    return out;
  }
  function conjugate2(out, a) {
    out[0] = -a[0];
    out[1] = -a[1];
    out[2] = -a[2];
    out[3] = a[3];
    out[4] = -a[4];
    out[5] = -a[5];
    out[6] = -a[6];
    out[7] = a[7];
    return out;
  }
  var length4 = length3;
  var len4 = length4;
  var squaredLength4 = squaredLength3;
  var sqrLen4 = squaredLength4;
  function normalize4(out, a) {
    var magnitude = squaredLength4(a);
    if (magnitude > 0) {
      magnitude = Math.sqrt(magnitude);
      var a0 = a[0] / magnitude;
      var a1 = a[1] / magnitude;
      var a2 = a[2] / magnitude;
      var a3 = a[3] / magnitude;
      var b0 = a[4];
      var b1 = a[5];
      var b2 = a[6];
      var b3 = a[7];
      var a_dot_b = a0 * b0 + a1 * b1 + a2 * b2 + a3 * b3;
      out[0] = a0;
      out[1] = a1;
      out[2] = a2;
      out[3] = a3;
      out[4] = (b0 - a0 * a_dot_b) / magnitude;
      out[5] = (b1 - a1 * a_dot_b) / magnitude;
      out[6] = (b2 - a2 * a_dot_b) / magnitude;
      out[7] = (b3 - a3 * a_dot_b) / magnitude;
    }
    return out;
  }
  function str5(a) {
    return "quat2(" + a[0] + ", " + a[1] + ", " + a[2] + ", " + a[3] + ", " + a[4] + ", " + a[5] + ", " + a[6] + ", " + a[7] + ")";
  }
  function exactEquals5(a, b) {
    return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3] && a[4] === b[4] && a[5] === b[5] && a[6] === b[6] && a[7] === b[7];
  }
  function equals5(a, b) {
    var a0 = a[0], a1 = a[1], a2 = a[2], a3 = a[3], a4 = a[4], a5 = a[5], a6 = a[6], a7 = a[7];
    var b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3], b4 = b[4], b5 = b[5], b6 = b[6], b7 = b[7];
    return Math.abs(a0 - b0) <= EPSILON * Math.max(1, Math.abs(a0), Math.abs(b0)) && Math.abs(a1 - b1) <= EPSILON * Math.max(1, Math.abs(a1), Math.abs(b1)) && Math.abs(a2 - b2) <= EPSILON * Math.max(1, Math.abs(a2), Math.abs(b2)) && Math.abs(a3 - b3) <= EPSILON * Math.max(1, Math.abs(a3), Math.abs(b3)) && Math.abs(a4 - b4) <= EPSILON * Math.max(1, Math.abs(a4), Math.abs(b4)) && Math.abs(a5 - b5) <= EPSILON * Math.max(1, Math.abs(a5), Math.abs(b5)) && Math.abs(a6 - b6) <= EPSILON * Math.max(1, Math.abs(a6), Math.abs(b6)) && Math.abs(a7 - b7) <= EPSILON * Math.max(1, Math.abs(a7), Math.abs(b7));
  }

  // node_modules/@wonderlandengine/components/dist/hit-test-location.js
  var __decorate3 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var HitTestLocation = class extends Component3 {
    tempScaling = new Float32Array(3);
    visible = false;
    xrHitTestSource = null;
    /** Reference space for creating the hit test when the session starts */
    xrReferenceSpace = null;
    /**
     * For maintaining backwards compatibility: Whether to scale the object to 0 and back.
     * @deprecated Use onHitLost and onHitFound instead.
     */
    scaleObject = true;
    /** Emits an event when the hit test switches from visible to invisible */
    onHitLost = new Emitter();
    /** Emits an event when the hit test switches from invisible to visible */
    onHitFound = new Emitter();
    onSessionStartCallback = null;
    onSessionEndCallback = null;
    start() {
      this.onSessionStartCallback = this.onXRSessionStart.bind(this);
      this.onSessionEndCallback = this.onXRSessionEnd.bind(this);
      if (this.scaleObject) {
        this.tempScaling.set(this.object.scalingLocal);
        this.object.scale([0, 0, 0]);
        this.onHitLost.add(() => {
          this.tempScaling.set(this.object.scalingLocal);
          this.object.scale([0, 0, 0]);
        });
        this.onHitFound.add(() => {
          this.object.scalingLocal.set(this.tempScaling);
          this.object.setDirty();
        });
      }
    }
    onActivate() {
      this.engine.onXRSessionStart.add(this.onSessionStartCallback);
      this.engine.onXRSessionEnd.add(this.onSessionEndCallback);
    }
    onDeactivate() {
      this.engine.onXRSessionStart.remove(this.onSessionStartCallback);
      this.engine.onXRSessionEnd.remove(this.onSessionEndCallback);
    }
    update() {
      const wasVisible = this.visible;
      if (this.xrHitTestSource) {
        const frame = this.engine.xrFrame;
        if (!frame)
          return;
        let hitTestResults = frame.getHitTestResults(this.xrHitTestSource);
        if (hitTestResults.length > 0) {
          let pose = hitTestResults[0].getPose(this.engine.xr.currentReferenceSpace);
          this.visible = !!pose;
          if (pose) {
            setXRRigidTransformLocal(this.object, pose.transform);
          }
        } else {
          this.visible = false;
        }
      }
      if (this.visible != wasVisible) {
        (this.visible ? this.onHitFound : this.onHitLost).notify(this);
      }
    }
    getHitTestResults(frame = this.engine.xr?.frame ?? null) {
      if (!frame)
        return [];
      if (!this.xrHitTestSource)
        return [];
      return frame.getHitTestResults(this.xrHitTestSource);
    }
    onXRSessionStart(session) {
      if (session.requestHitTestSource === void 0) {
        console.error("hit-test-location: hit test feature not available. Deactivating component.");
        this.active = false;
        return;
      }
      session.requestHitTestSource({
        space: this.xrReferenceSpace ?? this.engine.xr.referenceSpaceForType("viewer")
      }).then((hitTestSource) => {
        this.xrHitTestSource = hitTestSource;
      }).catch(console.error);
    }
    onXRSessionEnd() {
      if (!this.xrHitTestSource)
        return;
      this.xrHitTestSource.cancel();
      this.xrHitTestSource = null;
    }
  };
  __publicField(HitTestLocation, "TypeName", "hit-test-location");
  __decorate3([
    property.bool(true)
  ], HitTestLocation.prototype, "scaleObject", void 0);

  // node_modules/@wonderlandengine/components/dist/cursor.js
  var __decorate4 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var tempVec2 = new Float32Array(3);
  var ZERO = [0, 0, 0];
  var CursorTargetEmitters = class {
    /** Emitter for events when the target is hovered */
    onHover = new Emitter();
    /** Emitter for events when the target is unhovered */
    onUnhover = new Emitter();
    /** Emitter for events when the target is clicked */
    onClick = new Emitter();
    /** Emitter for events when the cursor moves on the target */
    onMove = new Emitter();
    /** Emitter for events when the user pressed the select button on the target */
    onDown = new Emitter();
    /** Emitter for events when the user unpressed the select button on the target */
    onUp = new Emitter();
  };
  var Cursor = class extends Component3 {
    static onRegister(engine) {
      engine.registerComponent(HitTestLocation);
    }
    _collisionMask = 0;
    _onDeactivateCallbacks = [];
    _input = null;
    _origin = new Float32Array(3);
    _cursorObjScale = new Float32Array(3);
    _direction = new Float32Array(3);
    _projectionMatrix = new Float32Array(16);
    _viewComponent = null;
    _isDown = false;
    _lastIsDown = false;
    _arTouchDown = false;
    _lastPointerPos = new Float32Array(2);
    _lastCursorPosOnTarget = new Float32Array(3);
    _hitTestLocation = null;
    _hitTestObject = null;
    _onSessionStartCallback = null;
    /**
     * Whether the cursor (and cursorObject) is visible, i.e. pointing at an object
     * that matches the collision group
     */
    visible = true;
    /** Currently hovered object */
    hoveringObject = null;
    /** CursorTarget component of the currently hovered object */
    hoveringObjectTarget = null;
    /** Whether the cursor is hovering reality via hit-test */
    hoveringReality = false;
    /**
     * Global target lets you receive global cursor events on any object.
     */
    globalTarget = new CursorTargetEmitters();
    /**
     * Hit test target lets you receive cursor events for "reality", if
     * `useWebXRHitTest` is set to `true`.
     *
     * @example
     * ```js
     * cursor.hitTestTarget.onClick.add((hit, cursor) => {
     *     // User clicked on reality
     * });
     * ```
     */
    hitTestTarget = new CursorTargetEmitters();
    /** World position of the cursor */
    cursorPos = new Float32Array(3);
    /** Collision group for the ray cast. Only objects in this group will be affected by this cursor. */
    collisionGroup = 1;
    /** (optional) Object that visualizes the cursor's ray. */
    cursorRayObject = null;
    /** Axis along which to scale the `cursorRayObject`. */
    cursorRayScalingAxis = 2;
    /** (optional) Object that visualizes the cursor's hit location. */
    cursorObject = null;
    /** Handedness for VR cursors to accept trigger events only from respective controller. */
    handedness = 0;
    /** Object that has an input component. */
    inputObject = null;
    /** Object that has a view component. */
    viewObject = null;
    /** Mode for raycasting, whether to use PhysX or simple collision components */
    rayCastMode = 0;
    /** Maximum distance for the cursor's ray cast. */
    maxDistance = 100;
    /** Whether to set the CSS style of the mouse cursor on desktop */
    styleCursor = true;
    /**
     * Use WebXR hit-test if available.
     *
     * Attaches a hit-test-location component to the cursorObject, which will be used
     * by the cursor to send events to the hitTestTarget with HitTestResult.
     */
    useWebXRHitTest = false;
    _onViewportResize = () => {
      if (!this._viewComponent)
        return;
      mat4_exports.invert(this._projectionMatrix, this._viewComponent.projectionMatrix);
    };
    start() {
      this._collisionMask = 1 << this.collisionGroup;
      if (this.handedness == 0) {
        const inputCompObj = this.inputObject || this.object;
        const inputComp = inputCompObj.getComponent(InputComponent);
        if (!inputComp) {
          console.warn("cursor component on object", this.object.name, 'was configured with handedness "input component", but object has no input component.');
        } else {
          this.handedness = inputComp.handedness || "none";
          this._input = inputComp;
        }
      } else {
        this.handedness = ["left", "right", "none"][this.handedness - 1];
      }
      const viewObject = this.viewObject || this.object;
      this._viewComponent = viewObject.getComponent(ViewComponent);
      if (this.useWebXRHitTest) {
        this._hitTestObject = this.engine.scene.addObject(this.object);
        this._hitTestLocation = this._hitTestObject.addComponent(HitTestLocation, {
          scaleObject: false
        }) ?? null;
      }
      this._onSessionStartCallback = this.setupVREvents.bind(this);
    }
    onActivate() {
      this.engine.onXRSessionStart.add(this._onSessionStartCallback);
      this.engine.onResize.add(this._onViewportResize);
      this._setCursorVisibility(true);
      if (this._viewComponent != null) {
        const canvas2 = this.engine.canvas;
        const onClick = this.onClick.bind(this);
        const onPointerMove = this.onPointerMove.bind(this);
        const onPointerDown = this.onPointerDown.bind(this);
        const onPointerUp = this.onPointerUp.bind(this);
        canvas2.addEventListener("click", onClick);
        canvas2.addEventListener("pointermove", onPointerMove);
        canvas2.addEventListener("pointerdown", onPointerDown);
        canvas2.addEventListener("pointerup", onPointerUp);
        this._onDeactivateCallbacks.push(() => {
          canvas2.removeEventListener("click", onClick);
          canvas2.removeEventListener("pointermove", onPointerMove);
          canvas2.removeEventListener("pointerdown", onPointerDown);
          canvas2.removeEventListener("pointerup", onPointerUp);
        });
      }
      this._onViewportResize();
    }
    _setCursorRayTransform(hitPosition) {
      if (!this.cursorRayObject)
        return;
      const dist3 = vec3_exports.dist(this._origin, hitPosition);
      this.cursorRayObject.setPositionLocal([0, 0, -dist3 / 2]);
      if (this.cursorRayScalingAxis != 4) {
        tempVec2.fill(1);
        tempVec2[this.cursorRayScalingAxis] = dist3 / 2;
        this.cursorRayObject.setScalingLocal(tempVec2);
      }
    }
    _setCursorVisibility(visible) {
      if (this.visible == visible)
        return;
      this.visible = visible;
      if (!this.cursorObject)
        return;
      if (visible) {
        this.cursorObject.setScalingWorld(this._cursorObjScale);
      } else {
        this.cursorObject.getScalingWorld(this._cursorObjScale);
        this.cursorObject.scaleLocal([0, 0, 0]);
      }
    }
    update() {
      if (this.engine.xr && this._arTouchDown && this._input && this.engine.xr.session.inputSources[0].handedness === "none" && this.engine.xr.session.inputSources[0].gamepad) {
        const p = this.engine.xr.session.inputSources[0].gamepad.axes;
        this._direction[0] = p[0];
        this._direction[1] = -p[1];
        this._direction[2] = -1;
        this.applyTransformAndProjectDirection();
      } else if (this.engine.xr && this._input && this._input.xrInputSource) {
        this._direction[0] = 0;
        this._direction[1] = 0;
        this._direction[2] = -1;
        this.applyTransformToDirection();
      } else if (this._viewComponent) {
        this.updateDirection();
      }
      this.rayCast(null, this.engine.xr?.frame);
      if (this.cursorObject) {
        if (this.hoveringObject && (this.cursorPos[0] != 0 || this.cursorPos[1] != 0 || this.cursorPos[2] != 0)) {
          this._setCursorVisibility(true);
          this.cursorObject.setPositionWorld(this.cursorPos);
          this._setCursorRayTransform(this.cursorPos);
        } else {
          this._setCursorVisibility(false);
        }
      }
    }
    /* Returns the hovered cursor target, if available */
    notify(event, originalEvent) {
      const target = this.hoveringObject;
      if (target) {
        const cursorTarget = this.hoveringObjectTarget;
        if (cursorTarget)
          cursorTarget[event].notify(target, this, originalEvent ?? void 0);
        this.globalTarget[event].notify(target, this, originalEvent ?? void 0);
      }
    }
    hoverBehaviour(rayHit, hitTestResult, doClick, originalEvent) {
      const hit = !this.hoveringReality && rayHit.hitCount > 0 ? rayHit.objects[0] : null;
      if (hit) {
        if (!this.hoveringObject || !this.hoveringObject.equals(hit)) {
          if (this.hoveringObject) {
            this.notify("onUnhover", originalEvent);
          }
          this.hoveringObject = hit;
          this.hoveringObjectTarget = this.hoveringObject.getComponent(CursorTarget);
          if (this.styleCursor)
            this.engine.canvas.style.cursor = "pointer";
          this.notify("onHover", originalEvent);
        }
      } else if (this.hoveringObject) {
        this.notify("onUnhover", originalEvent);
        this.hoveringObject = null;
        this.hoveringObjectTarget = null;
        if (this.styleCursor)
          this.engine.canvas.style.cursor = "default";
      }
      if (this.hoveringObject) {
        if (this._isDown !== this._lastIsDown) {
          this.notify(this._isDown ? "onDown" : "onUp", originalEvent);
        }
        if (doClick)
          this.notify("onClick", originalEvent);
      } else if (this.hoveringReality) {
        if (this._isDown !== this._lastIsDown) {
          (this._isDown ? this.hitTestTarget.onDown : this.hitTestTarget.onUp).notify(hitTestResult, this, originalEvent ?? void 0);
        }
        if (doClick)
          this.hitTestTarget.onClick.notify(hitTestResult, this, originalEvent ?? void 0);
      }
      if (hit) {
        if (this.hoveringObject) {
          this.hoveringObject.transformPointInverseWorld(tempVec2, this.cursorPos);
        } else {
          tempVec2.set(this.cursorPos);
        }
        if (!vec3_exports.equals(this._lastCursorPosOnTarget, tempVec2)) {
          this.notify("onMove", originalEvent);
          this._lastCursorPosOnTarget.set(tempVec2);
        }
      } else if (this.hoveringReality) {
        if (!vec3_exports.equals(this._lastCursorPosOnTarget, this.cursorPos)) {
          this.hitTestTarget.onMove.notify(hitTestResult, this, originalEvent ?? void 0);
          this._lastCursorPosOnTarget.set(this.cursorPos);
        }
      } else {
        this._lastCursorPosOnTarget.set(this.cursorPos);
      }
      this._lastIsDown = this._isDown;
    }
    /**
     * Setup event listeners on session object
     * @param s WebXR session
     *
     * Sets up 'select' and 'end' events.
     */
    setupVREvents(s) {
      if (!s)
        console.error("setupVREvents called without a valid session");
      if (!this.active)
        return;
      const onSelect = this.onSelect.bind(this);
      s.addEventListener("select", onSelect);
      const onSelectStart = this.onSelectStart.bind(this);
      s.addEventListener("selectstart", onSelectStart);
      const onSelectEnd = this.onSelectEnd.bind(this);
      s.addEventListener("selectend", onSelectEnd);
      this._onDeactivateCallbacks.push(() => {
        if (!this.engine.xr)
          return;
        s.removeEventListener("select", onSelect);
        s.removeEventListener("selectstart", onSelectStart);
        s.removeEventListener("selectend", onSelectEnd);
      });
      this._onViewportResize();
    }
    onDeactivate() {
      this.engine.onXRSessionStart.remove(this._onSessionStartCallback);
      this.engine.onResize.remove(this._onViewportResize);
      this._setCursorVisibility(false);
      if (this.hoveringObject)
        this.notify("onUnhover", null);
      if (this.cursorRayObject)
        this.cursorRayObject.setScalingLocal(ZERO);
      for (const f of this._onDeactivateCallbacks)
        f();
      this._onDeactivateCallbacks.length = 0;
    }
    onDestroy() {
      this._hitTestObject?.destroy();
    }
    /** 'select' event listener */
    onSelect(e) {
      if (e.inputSource.handedness != this.handedness)
        return;
      this.rayCast(e, e.frame, true);
    }
    /** 'selectstart' event listener */
    onSelectStart(e) {
      this._arTouchDown = true;
      if (e.inputSource.handedness == this.handedness) {
        this._isDown = true;
        this.rayCast(e, e.frame);
      }
    }
    /** 'selectend' event listener */
    onSelectEnd(e) {
      this._arTouchDown = false;
      if (e.inputSource.handedness == this.handedness) {
        this._isDown = false;
        this.rayCast(e, e.frame);
      }
    }
    /** 'pointermove' event listener */
    onPointerMove(e) {
      if (!e.isPrimary)
        return;
      this.updateMousePos(e);
      this.rayCast(e, null);
    }
    /** 'click' event listener */
    onClick(e) {
      this.updateMousePos(e);
      this.rayCast(e, null, true);
    }
    /** 'pointerdown' event listener */
    onPointerDown(e) {
      if (!e.isPrimary || e.button !== 0)
        return;
      this.updateMousePos(e);
      this._isDown = true;
      this.rayCast(e);
    }
    /** 'pointerup' event listener */
    onPointerUp(e) {
      if (!e.isPrimary || e.button !== 0)
        return;
      this.updateMousePos(e);
      this._isDown = false;
      this.rayCast(e);
    }
    /**
     * Update mouse position in non-VR mode and raycast for new position
     * @returns @ref RayHit for new position.
     */
    updateMousePos(e) {
      this._lastPointerPos[0] = e.clientX;
      this._lastPointerPos[1] = e.clientY;
      this.updateDirection();
    }
    updateDirection() {
      const bounds = this.engine.canvas.getBoundingClientRect();
      const left = this._lastPointerPos[0] / bounds.width;
      const top = this._lastPointerPos[1] / bounds.height;
      this._direction[0] = left * 2 - 1;
      this._direction[1] = -top * 2 + 1;
      this._direction[2] = -1;
      this.applyTransformAndProjectDirection();
    }
    applyTransformAndProjectDirection() {
      vec3_exports.transformMat4(this._direction, this._direction, this._projectionMatrix);
      vec3_exports.normalize(this._direction, this._direction);
      this.applyTransformToDirection();
    }
    applyTransformToDirection() {
      this.object.transformVectorWorld(this._direction, this._direction);
      this.object.getPositionWorld(this._origin);
    }
    rayCast(originalEvent, frame = null, doClick = false) {
      const rayHit = this.rayCastMode == 0 ? this.engine.scene.rayCast(this._origin, this._direction, this._collisionMask) : this.engine.physics.rayCast(this._origin, this._direction, this._collisionMask, this.maxDistance);
      let hitResultDistance = Infinity;
      let hitTestResult = null;
      if (this._hitTestLocation?.visible) {
        this._hitTestObject.getPositionWorld(this.cursorPos);
        hitResultDistance = vec3_exports.distance(this.object.getPositionWorld(tempVec2), this.cursorPos);
        hitTestResult = this._hitTestLocation?.getHitTestResults(frame)[0];
      }
      let hoveringReality = false;
      if (rayHit.hitCount > 0) {
        const d = rayHit.distances[0];
        if (hitResultDistance >= d) {
          this.cursorPos.set(rayHit.locations[0]);
        } else {
          hoveringReality = true;
        }
      } else if (hitResultDistance < Infinity) {
      } else {
        this.cursorPos.fill(0);
      }
      if (hoveringReality && !this.hoveringReality) {
        this.hitTestTarget.onHover.notify(hitTestResult, this);
      } else if (!hoveringReality && this.hoveringReality) {
        this.hitTestTarget.onUnhover.notify(hitTestResult, this);
      }
      this.hoveringReality = hoveringReality;
      this.hoverBehaviour(rayHit, hitTestResult, doClick, originalEvent);
      return rayHit;
    }
  };
  __publicField(Cursor, "TypeName", "cursor");
  /* Dependencies is deprecated, but we keep it here for compatibility
   * with 1.0.0-rc2 until 1.0.0 is released */
  __publicField(Cursor, "Dependencies", [HitTestLocation]);
  __decorate4([
    property.int(1)
  ], Cursor.prototype, "collisionGroup", void 0);
  __decorate4([
    property.object()
  ], Cursor.prototype, "cursorRayObject", void 0);
  __decorate4([
    property.enum(["x", "y", "z", "none"], "z")
  ], Cursor.prototype, "cursorRayScalingAxis", void 0);
  __decorate4([
    property.object()
  ], Cursor.prototype, "cursorObject", void 0);
  __decorate4([
    property.enum(["input component", "left", "right", "none"], "input component")
  ], Cursor.prototype, "handedness", void 0);
  __decorate4([
    property.object()
  ], Cursor.prototype, "inputObject", void 0);
  __decorate4([
    property.object()
  ], Cursor.prototype, "viewObject", void 0);
  __decorate4([
    property.enum(["collision", "physx"], "collision")
  ], Cursor.prototype, "rayCastMode", void 0);
  __decorate4([
    property.float(100)
  ], Cursor.prototype, "maxDistance", void 0);
  __decorate4([
    property.bool(true)
  ], Cursor.prototype, "styleCursor", void 0);
  __decorate4([
    property.bool(false)
  ], Cursor.prototype, "useWebXRHitTest", void 0);

  // node_modules/@wonderlandengine/components/dist/debug-object.js
  var __decorate5 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var DebugObject = class extends Component3 {
    /** A second object to print the name of */
    obj = null;
    start() {
      let origin = new Float32Array(3);
      quat2_exports.getTranslation(origin, this.object.transformWorld);
      console.log("Debug object:", this.object.name);
      console.log("Other object:", this.obj?.name);
      console.log("	translation", origin);
      console.log("	transformWorld", this.object.transformWorld);
      console.log("	transformLocal", this.object.transformLocal);
    }
  };
  __publicField(DebugObject, "TypeName", "debug-object");
  __decorate5([
    property.object()
  ], DebugObject.prototype, "obj", void 0);

  // node_modules/@wonderlandengine/components/dist/device-orientation-look.js
  function quatFromEulerYXZDeg(out, x, y, z) {
    const halfToRad = 0.5 * Math.PI / 180;
    x *= halfToRad;
    y *= halfToRad;
    z *= halfToRad;
    const c1 = Math.cos(x);
    const c2 = Math.cos(y);
    const c3 = Math.cos(z);
    const s1 = Math.sin(x);
    const s2 = Math.sin(y);
    const s3 = Math.sin(z);
    out[0] = s1 * c2 * c3 + c1 * s2 * s3;
    out[1] = c1 * s2 * c3 - s1 * c2 * s3;
    out[2] = c1 * c2 * s3 - s1 * s2 * c3;
    out[3] = c1 * c2 * c3 + s1 * s2 * s3;
  }
  var DeviceOrientationLook = class extends Component3 {
    rotationX = 0;
    rotationY = 0;
    lastClientX = -1;
    lastClientY = -1;
    /* Initialize device orientation with Identity Quaternion */
    deviceOrientation = [0, 0, 0, 1];
    screenOrientation = 0;
    _origin = [0, 0, 0];
    onActivate() {
      this.screenOrientation = window.innerHeight > window.innerWidth ? 0 : 90;
      window.addEventListener("deviceorientation", this.onDeviceOrientation);
      window.addEventListener("orientationchange", this.onOrientationChange, false);
    }
    onDeactivate() {
      window.removeEventListener("deviceorientation", this.onDeviceOrientation);
      window.removeEventListener("orientationchange", this.onOrientationChange);
    }
    update() {
      if (this.engine.xr)
        return;
      this.object.getPositionLocal(this._origin);
      this.object.resetTransform();
      if (this.screenOrientation != 0) {
        this.object.rotateAxisAngleDegLocal([0, 0, -1], this.screenOrientation);
      }
      this.object.rotateLocal([-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)]);
      this.object.rotateLocal(this.deviceOrientation);
      this.object.translateLocal(this._origin);
    }
    onDeviceOrientation = (e) => {
      let alpha = e.alpha ?? 0;
      let beta = e.beta ?? 0;
      let gamma = e.gamma ?? 0;
      quatFromEulerYXZDeg(this.deviceOrientation, beta, alpha, -gamma);
    };
    onOrientationChange = () => {
      this.screenOrientation = window.screen?.orientation.angle ?? window.orientation ?? 0;
    };
  };
  __publicField(DeviceOrientationLook, "TypeName", "device-orientation-look");
  __publicField(DeviceOrientationLook, "Properties", {});

  // node_modules/@wonderlandengine/components/dist/finger-cursor.js
  var FingerCursor = class extends Component3 {
    lastTarget = null;
    tip;
    start() {
      const collisionComponent = this.object.getComponent(CollisionComponent);
      if (!collisionComponent) {
        throw new Error(`Finger-cursor component on object '${this.object.name}' requires a collision component to work properly.`);
      }
      this.tip = collisionComponent;
    }
    update() {
      const overlaps = this.tip.queryOverlaps();
      let overlapFound = null;
      for (let i = 0; i < overlaps.length; ++i) {
        const o = overlaps[i].object;
        const target = o.getComponent(CursorTarget);
        if (target) {
          if (!target.equals(this.lastTarget)) {
            target.onHover.notify(o, this);
            target.onClick.notify(o, this);
          }
          overlapFound = target;
          break;
        }
      }
      if (!overlapFound) {
        if (this.lastTarget)
          this.lastTarget.onUnhover.notify(this.lastTarget.object, this);
        this.lastTarget = null;
        return;
      } else {
        this.lastTarget = overlapFound;
      }
    }
  };
  __publicField(FingerCursor, "TypeName", "finger-cursor");

  // node_modules/@wonderlandengine/components/dist/fixed-foveation.js
  var __decorate6 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var FixedFoveation = class extends Component3 {
    /** Amount to apply from 0 (none) to 1 (full) */
    fixedFoveation;
    onActivate() {
      this.engine.onXRSessionStart.add(this.setFixedFoveation);
    }
    onDeactivate() {
      this.engine.onXRSessionStart.remove(this.setFixedFoveation);
    }
    setFixedFoveation = () => {
      this.engine.xr.baseLayer.fixedFoveation = this.fixedFoveation;
    };
  };
  __publicField(FixedFoveation, "TypeName", "fixed-foveation");
  __decorate6([
    property.float(0.5)
  ], FixedFoveation.prototype, "fixedFoveation", void 0);

  // node_modules/@wonderlandengine/components/dist/hand-tracking.js
  var __decorate7 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var ORDERED_JOINTS = [
    "wrist",
    "thumb-metacarpal",
    "thumb-phalanx-proximal",
    "thumb-phalanx-distal",
    "thumb-tip",
    "index-finger-metacarpal",
    "index-finger-phalanx-proximal",
    "index-finger-phalanx-intermediate",
    "index-finger-phalanx-distal",
    "index-finger-tip",
    "middle-finger-metacarpal",
    "middle-finger-phalanx-proximal",
    "middle-finger-phalanx-intermediate",
    "middle-finger-phalanx-distal",
    "middle-finger-tip",
    "ring-finger-metacarpal",
    "ring-finger-phalanx-proximal",
    "ring-finger-phalanx-intermediate",
    "ring-finger-phalanx-distal",
    "ring-finger-tip",
    "pinky-finger-metacarpal",
    "pinky-finger-phalanx-proximal",
    "pinky-finger-phalanx-intermediate",
    "pinky-finger-phalanx-distal",
    "pinky-finger-tip"
  ];
  var invTranslation = vec3_exports.create();
  var invRotation = quat_exports.create();
  var tempVec0 = vec3_exports.create();
  var tempVec1 = vec3_exports.create();
  var HandTracking = class extends Component3 {
    /** Handedness determining whether to receive tracking input from right or left hand */
    handedness = 0;
    /** (optional) Mesh to use to visualize joints */
    jointMesh = null;
    /** Material to use for display. Applied to either the spawned skinned mesh or the joint spheres. */
    jointMaterial = null;
    /** (optional) Skin to apply tracked joint poses to. If not present,
     * joint spheres will be used for display instead. */
    handSkin = null;
    /** Deactivate children if no pose was tracked */
    deactivateChildrenWithoutPose = true;
    /** Controller objects to activate including children if no pose is available */
    controllerToDeactivate = null;
    init() {
      this.handedness = ["left", "right"][this.handedness];
    }
    joints = {};
    session = null;
    /* Whether last update had a hand pose */
    hasPose = false;
    _childrenActive = true;
    start() {
      if (!("XRHand" in window)) {
        console.warn("WebXR Hand Tracking not supported by this browser.");
        this.active = false;
        return;
      }
      if (this.handSkin) {
        const skin = this.handSkin;
        const jointIds = skin.jointIds;
        this.joints[ORDERED_JOINTS[0]] = this.engine.wrapObject(jointIds[0]);
        for (let j = 0; j < jointIds.length; ++j) {
          const joint = this.engine.wrapObject(jointIds[j]);
          this.joints[joint.name] = joint;
        }
        return;
      }
      const jointObjects = this.engine.scene.addObjects(ORDERED_JOINTS.length, this.object, ORDERED_JOINTS.length);
      for (let j = 0; j < ORDERED_JOINTS.length; ++j) {
        const joint = jointObjects[j];
        joint.addComponent(MeshComponent, {
          mesh: this.jointMesh,
          material: this.jointMaterial
        });
        this.joints[ORDERED_JOINTS[j]] = joint;
        joint.name = ORDERED_JOINTS[j];
      }
    }
    update(dt) {
      if (!this.engine.xr)
        return;
      this.hasPose = false;
      if (this.engine.xr.session.inputSources) {
        for (let i = 0; i < this.engine.xr.session.inputSources.length; ++i) {
          const inputSource = this.engine.xr.session.inputSources[i];
          if (!inputSource?.hand || inputSource?.handedness != this.handedness)
            continue;
          const wristSpace = inputSource.hand.get("wrist");
          if (wristSpace) {
            const p = this.engine.xr.frame.getJointPose(wristSpace, this.engine.xr.currentReferenceSpace);
            if (p) {
              setXRRigidTransformLocal(this.object, p.transform);
            }
          }
          this.object.getRotationLocal(invRotation);
          quat_exports.conjugate(invRotation, invRotation);
          this.object.getPositionLocal(invTranslation);
          this.joints["wrist"].resetTransform();
          for (let j = 0; j < ORDERED_JOINTS.length; ++j) {
            const jointName = ORDERED_JOINTS[j];
            const joint = this.joints[jointName];
            if (!joint)
              continue;
            let jointPose = null;
            const jointSpace = inputSource.hand.get(jointName);
            if (jointSpace) {
              jointPose = this.engine.xr.frame.getJointPose(jointSpace, this.engine.xr.currentReferenceSpace);
            }
            if (jointPose) {
              this.hasPose = true;
              joint.resetPositionRotation();
              joint.translateLocal([
                jointPose.transform.position.x - invTranslation[0],
                jointPose.transform.position.y - invTranslation[1],
                jointPose.transform.position.z - invTranslation[2]
              ]);
              joint.rotateLocal(invRotation);
              joint.rotateObject([
                jointPose.transform.orientation.x,
                jointPose.transform.orientation.y,
                jointPose.transform.orientation.z,
                jointPose.transform.orientation.w
              ]);
              if (!this.handSkin) {
                const r = jointPose.radius || 7e-3;
                joint.setScalingLocal([r, r, r]);
              }
            }
          }
        }
      }
      if (!this.hasPose && this._childrenActive) {
        this._childrenActive = false;
        if (this.deactivateChildrenWithoutPose) {
          this.setChildrenActive(false);
        }
        if (this.controllerToDeactivate) {
          this.controllerToDeactivate.active = true;
          this.setChildrenActive(true, this.controllerToDeactivate);
        }
      } else if (this.hasPose && !this._childrenActive) {
        this._childrenActive = true;
        if (this.deactivateChildrenWithoutPose) {
          this.setChildrenActive(true);
        }
        if (this.controllerToDeactivate) {
          this.controllerToDeactivate.active = false;
          this.setChildrenActive(false, this.controllerToDeactivate);
        }
      }
    }
    setChildrenActive(active, object) {
      object = object || this.object;
      const children = object.children;
      for (const o of children) {
        o.active = active;
        this.setChildrenActive(active, o);
      }
    }
    isGrabbing() {
      this.joints["index-finger-tip"].getPositionLocal(tempVec0);
      this.joints["thumb-tip"].getPositionLocal(tempVec1);
      return vec3_exports.sqrDist(tempVec0, tempVec1) < 1e-3;
    }
  };
  __publicField(HandTracking, "TypeName", "hand-tracking");
  __decorate7([
    property.enum(["left", "right"])
  ], HandTracking.prototype, "handedness", void 0);
  __decorate7([
    property.mesh()
  ], HandTracking.prototype, "jointMesh", void 0);
  __decorate7([
    property.material()
  ], HandTracking.prototype, "jointMaterial", void 0);
  __decorate7([
    property.skin()
  ], HandTracking.prototype, "handSkin", void 0);
  __decorate7([
    property.bool(true)
  ], HandTracking.prototype, "deactivateChildrenWithoutPose", void 0);
  __decorate7([
    property.object()
  ], HandTracking.prototype, "controllerToDeactivate", void 0);

  // node_modules/@wonderlandengine/spatial-audio/dist/audio-listener.js
  var SAMPLE_RATE = 48e3;
  var FADE_DURATION = 5 / 1e3;
  var tempVec4 = new Float32Array(3);
  var tempVec22 = new Float32Array(3);
  var _audioContext = null;
  if (window.AudioContext !== void 0) {
    _audioContext = new AudioContext({
      latencyHint: "interactive",
      sampleRate: SAMPLE_RATE
    });
  }
  async function _unlockAudioContext() {
    return new Promise((resolve) => {
      const unlockHandler = () => {
        _audioContext.resume().then(() => {
          window.removeEventListener("click", unlockHandler);
          window.removeEventListener("touch", unlockHandler);
          window.removeEventListener("keydown", unlockHandler);
          window.removeEventListener("mousedown", unlockHandler);
          resolve();
        });
      };
      window.addEventListener("click", unlockHandler);
      window.addEventListener("touch", unlockHandler);
      window.addEventListener("keydown", unlockHandler);
      window.addEventListener("mousedown", unlockHandler);
    });
  }
  var AudioListener = class extends Component3 {
    /**
     * The WebAudio listener instance associated with this component.
     */
    listener = _audioContext.listener;
    /**
     * The time in which the last position update will be done.
     */
    time = 0;
    start() {
      if ("positionX" in this.listener) {
        this.update = this._updateRecommended.bind(this);
      } else {
        this.update = this._updateDeprecated.bind(this);
      }
    }
    _updateDeprecated() {
      this.object.getPositionWorld(tempVec4);
      this.listener.setPosition(tempVec4[0], tempVec4[2], -tempVec4[1]);
      this.object.getForwardWorld(tempVec4);
      this.object.getUpWorld(tempVec22);
      this.listener.setOrientation(tempVec4[0], tempVec4[2], -tempVec4[1], tempVec22[0], tempVec22[2], -tempVec22[1]);
    }
    _updateRecommended() {
      this.time = _audioContext.currentTime + FADE_DURATION;
      this.object.getPositionWorld(tempVec4);
      this.listener.positionX.linearRampToValueAtTime(tempVec4[0], this.time);
      this.listener.positionY.linearRampToValueAtTime(tempVec4[2], this.time);
      this.listener.positionZ.linearRampToValueAtTime(-tempVec4[1], this.time);
      this.object.getForwardWorld(tempVec4);
      this.listener.forwardX.linearRampToValueAtTime(tempVec4[0], this.time);
      this.listener.forwardY.linearRampToValueAtTime(tempVec4[2], this.time);
      this.listener.forwardZ.linearRampToValueAtTime(-tempVec4[1], this.time);
      this.object.getUpWorld(tempVec4);
      this.listener.upX.linearRampToValueAtTime(tempVec4[0], this.time);
      this.listener.upY.linearRampToValueAtTime(tempVec4[2], this.time);
      this.listener.upZ.linearRampToValueAtTime(-tempVec4[1], this.time);
    }
  };
  __publicField(AudioListener, "TypeName", "audio-listener");
  __publicField(AudioListener, "Properties", {});

  // node_modules/@wonderlandengine/spatial-audio/dist/audio-players.js
  var MIN_RAMP_TIME = 5 / 1e3;
  var MIN_VOLUME = 1e-3;
  var DEF_VOL = 1;
  var DEFAULT_PANNER_CONFIG = {
    coneInnerAngle: 360,
    coneOuterAngle: 0,
    coneOuterGain: 0,
    distanceModel: "exponential",
    maxDistance: 1e4,
    refDistance: 1,
    rolloffFactor: 1,
    panningModel: "HRTF",
    positionX: 0,
    positionY: 0,
    positionZ: 1,
    orientationX: 0,
    orientationY: 0,
    orientationZ: 1
  };
  var BufferPlayer = class {
    playId = -1;
    buffer = _audioContext.createBuffer(1, _audioContext.sampleRate, _audioContext.sampleRate);
    looping = false;
    position;
    priority = false;
    playOffset = 0;
    channel = AudioChannel.Sfx;
    volume = DEF_VOL;
    oneShot = false;
    _gainNode = new GainNode(_audioContext);
    _pannerNode = new PannerNode(_audioContext, DEFAULT_PANNER_CONFIG);
    _audioNode = new AudioBufferSourceNode(_audioContext);
    _pannerOptions = DEFAULT_PANNER_CONFIG;
    _playState = PlayState.Stopped;
    _timeStamp = 0;
    _audioManager;
    /**
     * Constructs a BufferPlayer.
     *
     * @warning This is for internal use only. BufferPlayer's should only be created and used inside the AudioManager.
     * @param audioManager Manager that manages this player.
     */
    constructor(audioManager) {
      this._audioManager = audioManager;
    }
    play() {
      if (this._playState === PlayState.Playing) {
        this.stop();
      }
      switch (this.channel) {
        case AudioChannel.Music:
          this._gainNode.connect(this._audioManager["_musicGain"]);
          break;
        case AudioChannel.Master:
          this._gainNode.connect(this._audioManager["_masterGain"]);
          break;
        default:
          this._gainNode.connect(this._audioManager["_sfxGain"]);
      }
      this._gainNode.gain.value = this.volume;
      this._audioNode.buffer = this.buffer;
      this._audioNode.loop = this.looping;
      if (this.position) {
        this._pannerOptions.positionX = this.position[0];
        this._pannerOptions.positionY = this.position[2];
        this._pannerOptions.positionZ = -this.position[1];
        this._pannerNode = new PannerNode(_audioContext, this._pannerOptions);
        this._audioNode.connect(this._pannerNode).connect(this._gainNode);
      } else {
        this._audioNode.connect(this._gainNode);
      }
      this._audioNode.start(0, this.playOffset);
      this._timeStamp = _audioContext.currentTime - this.playOffset;
      this._audioNode.onended = () => this.stop();
      this._playState = PlayState.Playing;
      this.emitState();
    }
    emitState() {
      this._audioManager.emitter.notify({ id: this.playId, state: this._playState });
    }
    /**
     * Stops current playback and sends notification on the audio managers emitter.
     */
    stop() {
      if (this._playState === PlayState.Stopped)
        return;
      this._resetWebAudioNodes();
      if (this.priority) {
        this._audioManager._returnPriorityPlayer(this);
      }
      this._playState = PlayState.Stopped;
      this.emitState();
    }
    pause() {
      if (this._playState !== PlayState.Playing)
        return;
      this.playOffset = (_audioContext.currentTime - this._timeStamp) % this.buffer.duration;
      this._resetWebAudioNodes();
      this._playState = PlayState.Paused;
      this.emitState();
    }
    resume() {
      if (this._playState !== PlayState.Paused)
        return;
      this.play();
    }
    _resetWebAudioNodes() {
      this._audioNode.onended = null;
      this._audioNode.stop();
      this._audioNode.disconnect();
      this._pannerNode.disconnect();
      this._gainNode.disconnect();
      this._audioNode = new AudioBufferSourceNode(_audioContext);
    }
  };

  // node_modules/@wonderlandengine/spatial-audio/dist/audio-manager.js
  var AudioChannel;
  (function(AudioChannel2) {
    AudioChannel2[AudioChannel2["Sfx"] = 0] = "Sfx";
    AudioChannel2[AudioChannel2["Music"] = 1] = "Music";
    AudioChannel2[AudioChannel2["Master"] = 2] = "Master";
  })(AudioChannel || (AudioChannel = {}));
  var PlayState;
  (function(PlayState2) {
    PlayState2[PlayState2["Ready"] = 0] = "Ready";
    PlayState2[PlayState2["Playing"] = 1] = "Playing";
    PlayState2[PlayState2["Stopped"] = 2] = "Stopped";
    PlayState2[PlayState2["Paused"] = 3] = "Paused";
  })(PlayState || (PlayState = {}));
  var DEF_PLAYER_COUNT = 32;
  var SHIFT_AMOUNT = 16;
  var MAX_NUMBER_OF_INSTANCES = (1 << SHIFT_AMOUNT) - 1;
  var AudioManager = class {
    /** The emitter will notify all listeners about the PlayState of a unique ID.
     *
     * @remarks
     * - READY will be emitted if all sources of a given source ID have loaded.
     * - PLAYING / STOPPED / PAUSED are only emitted for play IDs that are returned by the play() method.
     * - If you want to check the status for a source ID, convert the play ID of the message using the
     *   getSourceIdFromPlayId() method.
     *
     * @see getSourceIdFromPlayId
     * @example
     * ```js
     * const music = audioManager.play(Sounds.Music);
     * audioManager.emitter.add((msg) => {
     *    if (msg.id === music) {
     *          console.log(msg.state);
     *    }
     * });
     * ```
     */
    emitter = new Emitter();
    /**
     * Sets the random function the manager will use for selecting buffers.
     *
     * @remarks Default random function is Math.random()
     * @param func Function that should be used for select the buffer.
     */
    randomBufferSelectFunction = Math.random;
    /* Cache for decoded audio buffers */
    _bufferCache = [];
    /* Simple, fast cache for players */
    _playerCache = [];
    _playerCacheIndex = 0;
    _amountOfFreePlayers = DEF_PLAYER_COUNT;
    /* Counts how many times a sourceId has played. Resets to 0 after {@link MAX_NUMBER_OF_INSTANCES }. */
    _instanceCounter = [];
    _masterGain;
    _musicGain;
    _sfxGain;
    _unlocked = false;
    _autoplayStorage = [];
    /**
     * Constructs a AudioManager.
     *
     * Uses the default amount of players.
     * @see DEF_PLAYER_COUNT
     * @example
     * ```js
     * // AudioManager can't be constructed in a non-browser environment!
     * export const am = window.AudioContext ? new AudioManager() : null!;
     * ```
     */
    constructor() {
      this._unlockAudioContext();
      this._sfxGain = new GainNode(_audioContext);
      this._masterGain = new GainNode(_audioContext);
      this._musicGain = new GainNode(_audioContext);
      this._sfxGain.connect(this._masterGain);
      this._musicGain.connect(this._masterGain);
      this._masterGain.connect(_audioContext.destination);
      for (let i = 0; i < DEF_PLAYER_COUNT; i++) {
        this._playerCache.push(new BufferPlayer(this));
      }
    }
    async load(path, id) {
      if (id < 0) {
        console.error("audio-manager: Negative IDs are not valid! Skipping ${path}.");
        return;
      }
      const paths = Array.isArray(path) ? path : [path];
      if (!this._bufferCache[id]) {
        this._bufferCache[id] = [];
      }
      this._instanceCounter[id] = -1;
      for (let i = 0; i < paths.length; i++) {
        const response = await fetch(paths[i]);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await _audioContext.decodeAudioData(arrayBuffer);
        this._bufferCache[id].push(audioBuffer);
      }
      this._instanceCounter[id] = 0;
      this.emitter.notify({ id, state: PlayState.Ready });
    }
    async loadBatch(...pair) {
      return Promise.all(pair.map((p) => this.load(p[0], p[1])));
    }
    play(id, config) {
      if (this._instanceCounter[id] == -1) {
        console.warn(`audio-manager: Tried to play audio that is still decoding: ${id}`);
        return -1;
      }
      const bufferList = this._bufferCache[id];
      if (!bufferList) {
        console.error(`audio-manager: No audio source is associated with identifier: ${id}`);
        return -1;
      }
      if (!this._unlocked) {
        return -1;
      }
      const player = this._getAvailablePlayer();
      if (!player) {
        console.warn(`audio-manager: All players are busy and no low priority player could be found to free up to play ${id}.`);
        return -1;
      }
      const unique_id = this._generateUniqueId(id);
      if (config?.priority) {
        this._amountOfFreePlayers--;
        let index = this._playerCache.indexOf(player);
        this._playerCache.splice(index, 1);
        this._playerCache.push(player);
        player.priority = true;
      } else {
        player.priority = false;
      }
      player.playId = unique_id;
      player.buffer = this._selectRandomBuffer(bufferList);
      player.looping = config?.loop ?? false;
      player.position = config?.position;
      player.playOffset = config?.playOffset ?? 0;
      player.channel = config?.channel ?? AudioChannel.Sfx;
      player.volume = config?.volume ?? DEF_VOL;
      player.play();
      return unique_id;
    }
    _playWithUniqueId(uniqueId, config) {
      const id = this.getSourceIdFromPlayId(uniqueId);
      const bufferList = this._bufferCache[id];
      if (!bufferList) {
        console.error(`audio-manager: No audio source is associated with identifier: ${id}`);
        return;
      }
      const player = this._getAvailablePlayer();
      if (!player) {
        console.warn(`audio-manager: All players are busy and no low priority player could be found to free up.`);
        return;
      }
      if (config?.priority) {
        this._amountOfFreePlayers--;
        let index = this._playerCache.indexOf(player);
        this._playerCache.splice(index, 1);
        this._playerCache.push(player);
        player.priority = true;
      } else {
        player.priority = false;
      }
      player.playId = uniqueId;
      player.buffer = this._selectRandomBuffer(bufferList);
      player.looping = config?.loop ?? false;
      player.oneShot = config?.oneShot ?? false;
      player.position = config?.position;
      player.playOffset = config?.playOffset ?? 0;
      player.channel = config?.channel ?? AudioChannel.Sfx;
      player.volume = config?.volume ?? DEF_VOL;
      player.play();
    }
    playOneShot(id, config) {
      if (!config)
        this.play(id, { oneShot: true });
      config.loop = false;
      config.priority = false;
      config.oneShot = true;
      this.play(id, config);
    }
    /**
     * Advances the _playerCacheIndex and stops the player on that position.
     *
     * @returns A BufferPlayer with PlayState.Stopped, or undefined if no player can be stopped.
     */
    _getAvailablePlayer() {
      if (this._amountOfFreePlayers < 1)
        return;
      this._playerCacheIndex = (this._playerCacheIndex + 1) % this._amountOfFreePlayers;
      const player = this._playerCache[this._playerCacheIndex];
      player.stop();
      return player;
    }
    autoplay(id, config) {
      if (this._unlocked) {
        return this.play(id, config);
      }
      const uniqueId = this._generateUniqueId(id);
      this._autoplayStorage.push([uniqueId, config]);
      return uniqueId;
    }
    stop(playId) {
      this._playerCache.forEach((player) => {
        if (player.playId === playId) {
          player.stop();
          return;
        }
      });
    }
    pause(playId) {
      this._playerCache.forEach((player) => {
        if (player.playId === playId) {
          player.pause();
          return;
        }
      });
    }
    resume(playId) {
      this._playerCache.forEach((player) => {
        if (player.playId === playId) {
          player.resume();
          return;
        }
      });
    }
    stopOneShots() {
      this._playerCache.forEach((player) => {
        if (player.oneShot) {
          player.stop();
          return;
        }
      });
    }
    resumeAll() {
      this._playerCache.forEach((player) => {
        player.resume();
      });
    }
    pauseAll() {
      this._playerCache.forEach((player) => {
        player.pause();
      });
    }
    stopAll() {
      this._playerCache.forEach((player) => {
        player.stop();
      });
    }
    setGlobalVolume(channel, volume, time = 0) {
      volume = Math.max(MIN_VOLUME, volume);
      time = _audioContext.currentTime + Math.max(MIN_RAMP_TIME, time);
      switch (channel) {
        case AudioChannel.Music:
          this._musicGain.gain.linearRampToValueAtTime(volume, time);
          break;
        case AudioChannel.Sfx:
          this._sfxGain.gain.linearRampToValueAtTime(volume, time);
          break;
        case AudioChannel.Master:
          this._masterGain.gain.linearRampToValueAtTime(volume, time);
          break;
        default:
          return;
      }
    }
    remove(id) {
      if (id < 0)
        return;
      this.stop(id);
      this._bufferCache[id] = void 0;
      this._instanceCounter[id] = -1;
    }
    removeAll() {
      this.stopAll();
      this._bufferCache.length = 0;
      this._instanceCounter.length = 0;
    }
    getSourceIdFromPlayId(playId) {
      return playId >> SHIFT_AMOUNT;
    }
    get amountOfFreePlayers() {
      return this._amountOfFreePlayers;
    }
    _selectRandomBuffer(bufferList) {
      return bufferList[Math.floor(this.randomBufferSelectFunction() * bufferList.length)];
    }
    _generateUniqueId(id) {
      let instanceCount = this._instanceCounter[id];
      if (!instanceCount)
        instanceCount = 0;
      else if (instanceCount === -1)
        return -1;
      const unique_id = (id << SHIFT_AMOUNT) + instanceCount;
      this._instanceCounter[id] = (instanceCount + 1) % MAX_NUMBER_OF_INSTANCES;
      return unique_id;
    }
    /**
     * @warning This function is for internal use only!
     */
    _returnPriorityPlayer(player) {
      if (!player.priority)
        return;
      for (let i = this._playerCache.length - 1; i >= 0; i--) {
        if (this._playerCache[i] === player) {
          this._playerCache.splice(i, 1);
          this._playerCache.unshift(player);
          this._amountOfFreePlayers++;
          return;
        }
      }
    }
    _unlockAudioContext() {
      const unlockHandler = () => {
        _audioContext.resume().then(() => {
          window.removeEventListener("click", unlockHandler);
          window.removeEventListener("touch", unlockHandler);
          window.removeEventListener("keydown", unlockHandler);
          window.removeEventListener("mousedown", unlockHandler);
          this._unlocked = true;
          for (const audio of this._autoplayStorage) {
            this._playWithUniqueId(audio[0], audio[1]);
          }
          this._autoplayStorage.length = 0;
        });
      };
      window.addEventListener("click", unlockHandler);
      window.addEventListener("touch", unlockHandler);
      window.addEventListener("keydown", unlockHandler);
      window.addEventListener("mousedown", unlockHandler);
    }
  };
  var EmptyAudioManager = class {
    async load(path, id) {
    }
    async loadBatch(...pair) {
    }
    play(id, config) {
      return -1;
    }
    playOneShot(id, config) {
    }
    autoplay(id, config) {
      return -1;
    }
    stop(playId) {
    }
    pause(playId) {
    }
    resume(playId) {
    }
    stopOneShots() {
    }
    resumeAll() {
    }
    pauseAll() {
    }
    stopAll() {
    }
    setGlobalVolume(channel, volume, time) {
    }
    remove(id) {
    }
    removeAll() {
    }
    getSourceIdFromPlayId(playId) {
      return -1;
    }
    get amountOfFreePlayers() {
      return -1;
    }
  };
  var globalAudioManager = window.AudioContext ? new AudioManager() : new EmptyAudioManager();

  // node_modules/@wonderlandengine/spatial-audio/dist/audio-source.js
  var __decorate8 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var PanningType;
  (function(PanningType2) {
    PanningType2[PanningType2["None"] = 0] = "None";
    PanningType2[PanningType2["Regular"] = 1] = "Regular";
    PanningType2[PanningType2["Hrtf"] = 2] = "Hrtf";
  })(PanningType || (PanningType = {}));
  var posVec = new Float32Array(3);
  var oriVec = new Float32Array(3);
  var distanceModels = ["linear", "exponential", "inverse"];
  var bufferCache = /* @__PURE__ */ new Map();
  async function loadAudio(source) {
    const response = await fetch(source);
    const arrayBuffer = await response.arrayBuffer();
    const buffer = await _audioContext.decodeAudioData(arrayBuffer);
    return buffer;
  }
  async function addBufferToCache(source) {
    let audio;
    if (bufferCache.has(source)) {
      audio = bufferCache.get(source);
      audio.referenceCount += 1;
    } else {
      audio = {
        referenceCount: 1,
        buffer: loadAudio(source)
        // Delay await until bufferCache is set, to avoid subsequent calls with same source to start decoding
      };
      bufferCache.set(source, audio);
    }
    return await audio.buffer;
  }
  function removeBufferFromCache(source) {
    if (!bufferCache.has(source)) {
      return;
    }
    const audioFile = bufferCache.get(source);
    if (audioFile.referenceCount > 1) {
      audioFile.referenceCount -= 1;
    } else {
      bufferCache.delete(source);
    }
  }
  var AudioSource = class extends Component3 {
    static onRegister(engine) {
      engine.registerComponent(AudioListener);
    }
    /** Path to the audio file that should be played. */
    src;
    /**
     * Volume of the audio source.
     *
     * @remarks This will only take effect audio that has not started playing yet. Is the audio already playing, use
     * setVolumeDuringPlayback()
     * @see setVolumeDuringPlayback
     */
    volume;
    /** Whether to loop the sound. */
    loop;
    /** Whether to autoplay the sound. */
    autoplay;
    /**
     * Select the panning method.
     *
     * @warning Enabling HRTF (Head-Related Transfer Function) is computationally more intensive than regular panning!
     */
    spatial;
    /**
     * Set this property if the object will never move.
     * Disabling position updates each frame saves CPU time.
     */
    isStationary;
    /** The distance model used for spatial audio. */
    distanceModel;
    /** The maximum distance for audio falloff. */
    maxDistance;
    /** The reference distance for audio falloff. */
    refDistance;
    /** The rolloff factor for audio falloff. */
    rolloffFactor;
    /** The inner angle of the audio cone. */
    coneInnerAngle;
    /** The outer angle of the audio cone. */
    coneOuterAngle;
    /** The outer gain of the audio cone. */
    coneOuterGain;
    /**
     * The emitter will notify all subscribers when a state change occurs.
     * @see PlayState
     */
    emitter = new Emitter();
    _pannerOptions = {};
    _buffer;
    _pannerNode = new PannerNode(_audioContext);
    _audioNode = new AudioBufferSourceNode(_audioContext);
    _playState = PlayState.Ready;
    _time = 0;
    _lastPlayStartTime = 0;
    _playOffset = 0;
    _gainNode = new GainNode(_audioContext);
    /**
     * Initializes the audio src component.
     * If `autoplay` is enabled, the audio will start playing as soon as the file is loaded.
     */
    async start() {
      this._gainNode.connect(_audioContext.destination);
      if (this.src !== "") {
        this._buffer = await addBufferToCache(this.src);
        this.emitter.notify(PlayState.Ready);
        if (this.autoplay) {
          this.play();
        }
      }
    }
    setAudioChannel(am, channel) {
      this.stop();
      switch (channel) {
        case AudioChannel.Music:
          this._gainNode.disconnect();
          this._gainNode.connect(am["_musicGain"]);
          break;
        case AudioChannel.Sfx:
          this._gainNode.disconnect();
          this._gainNode.connect(am["_sfxGain"]);
          break;
        case AudioChannel.Master:
          this._gainNode.disconnect();
          this._gainNode.connect(am["_masterGain"]);
          break;
        default:
          return;
      }
    }
    /**
     * Plays the audio associated with this audio src.
     *
     * @param buffer Optional parameter that will set the raw audio buffer that should be played. Defaults to internal audio buffer that is set with given audio path.
     * @remarks Is this audio-source currently playing, playback will be restarted.
     */
    async play(buffer = this._buffer) {
      if (this._playState == PlayState.Playing) {
        this.stop();
      } else if (_audioContext.state === "suspended") {
        await _unlockAudioContext();
      }
      this._gainNode.gain.value = this.volume;
      this._audioNode.buffer = buffer;
      this._audioNode.loop = this.loop;
      if (!this.spatial) {
        this._audioNode.connect(this._gainNode);
      } else {
        this._updateSettings();
        this._pannerNode = new PannerNode(_audioContext, this._pannerOptions);
        this._audioNode.connect(this._pannerNode).connect(this._gainNode);
      }
      this._audioNode.start(0, this._playOffset);
      this._lastPlayStartTime = _audioContext.currentTime;
      this._audioNode.onended = () => this.stop();
      this._playState = PlayState.Playing;
      if (!this.isStationary) {
        this.update = this._update.bind(this);
      }
      this.emitter.notify(PlayState.Playing);
    }
    /**
     * Stops the audio associated with this audio src.
     */
    stop() {
      if (this._playState != PlayState.Playing)
        return;
      this._playState = PlayState.Stopped;
      this._audioNode.onended = null;
      this._audioNode.stop();
      this.update = void 0;
      this._audioNode.disconnect();
      this._pannerNode.disconnect();
      this._audioNode = new AudioBufferSourceNode(_audioContext);
      this._playOffset = 0;
      this.emitter.notify(PlayState.Stopped);
    }
    /**
     * Pauses the audio associated with this audio src.
     */
    pause() {
      if (this._playState !== PlayState.Playing)
        return;
      this._playOffset += _audioContext.currentTime - this._lastPlayStartTime;
      this._audioNode.onended = null;
      this._audioNode.stop();
      this._audioNode.disconnect();
      this._pannerNode.disconnect();
      this._audioNode = new AudioBufferSourceNode(_audioContext);
      this._playState = PlayState.Paused;
      this.emitter.notify(PlayState.Paused);
    }
    /**
     * Resumes the audio associated with this audio src.
     */
    resume() {
      if (this._playState == PlayState.Paused) {
        this.play();
      }
    }
    /**
     * Checks if the audio src is currently playing.
     */
    get isPlaying() {
      return this._playState == PlayState.Playing;
    }
    /**
     * Changes the volume during playback.
     * @param v Volume that source should have.
     * @param t Optional parameter that specifies the time it takes for the volume to reach its specified value in
     * seconds (Default is 0).
     */
    setVolumeDuringPlayback(v, t = 0) {
      const volume = Math.max(MIN_VOLUME, v);
      const time = _audioContext.currentTime + Math.max(MIN_RAMP_TIME, t);
      this._gainNode.gain.linearRampToValueAtTime(volume, time);
    }
    /**
     * Change out the source.
     *
     * @param path Path to the audio file.
     */
    async changeAudioSource(path) {
      this._buffer = await addBufferToCache(path);
      removeBufferFromCache(this.src);
      this.src = path;
    }
    /**
     * Called when the component is deactivated.
     * Stops the audio playback.
     */
    onDeactivate() {
      this.stop();
    }
    /**
     * Called when the component is destroyed.
     * Stops the audio playback and removes the src from cache.
     */
    onDestroy() {
      this.stop();
      this._gainNode.disconnect();
      removeBufferFromCache(this.src);
    }
    _update(dt) {
      this.object.getPositionWorld(posVec);
      this.object.getForwardWorld(oriVec);
      this._time = _audioContext.currentTime + dt;
      this._pannerNode.positionX.linearRampToValueAtTime(posVec[0], this._time);
      this._pannerNode.positionY.linearRampToValueAtTime(posVec[2], this._time);
      this._pannerNode.positionZ.linearRampToValueAtTime(-posVec[1], this._time);
      this._pannerNode.orientationX.linearRampToValueAtTime(oriVec[0], this._time);
      this._pannerNode.orientationY.linearRampToValueAtTime(oriVec[2], this._time);
      this._pannerNode.orientationZ.linearRampToValueAtTime(-oriVec[1], this._time);
    }
    /**
     * @deprecated Use {@link #volume} instead
     */
    set maxVolume(v) {
      this.volume = v;
    }
    /**
     * @deprecated Use {@link #volume} instead
     */
    get maxVolume() {
      return this.volume;
    }
    _updateSettings() {
      this.object.getPositionWorld(posVec);
      this.object.getForwardWorld(oriVec);
      this._pannerOptions = {
        coneInnerAngle: this.coneInnerAngle,
        coneOuterAngle: this.coneOuterAngle,
        coneOuterGain: this.coneOuterGain,
        distanceModel: this._distanceModelSelector(),
        maxDistance: this.maxDistance,
        refDistance: this.refDistance,
        rolloffFactor: this.rolloffFactor,
        panningModel: this.spatial === PanningType.Hrtf ? "HRTF" : "equalpower",
        positionX: posVec[0],
        positionY: posVec[2],
        positionZ: -posVec[1],
        orientationX: oriVec[0],
        orientationY: oriVec[2],
        orientationZ: -oriVec[1]
      };
    }
    _distanceModelSelector() {
      if (distanceModels.includes(this.distanceModel)) {
        return this.distanceModel;
      }
      return "exponential";
    }
  };
  /**
   * The type name for this component.
   */
  __publicField(AudioSource, "TypeName", "audio-source");
  __decorate8([
    property.string()
  ], AudioSource.prototype, "src", void 0);
  __decorate8([
    property.float(1)
  ], AudioSource.prototype, "volume", void 0);
  __decorate8([
    property.bool(false)
  ], AudioSource.prototype, "loop", void 0);
  __decorate8([
    property.bool(false)
  ], AudioSource.prototype, "autoplay", void 0);
  __decorate8([
    property.enum(["none", "panning", "hrtf"], PanningType.Regular)
  ], AudioSource.prototype, "spatial", void 0);
  __decorate8([
    property.bool(false)
  ], AudioSource.prototype, "isStationary", void 0);
  __decorate8([
    property.enum(["linear", "inverse", "exponential"], "exponential")
  ], AudioSource.prototype, "distanceModel", void 0);
  __decorate8([
    property.float(1e4)
  ], AudioSource.prototype, "maxDistance", void 0);
  __decorate8([
    property.float(1)
  ], AudioSource.prototype, "refDistance", void 0);
  __decorate8([
    property.float(1)
  ], AudioSource.prototype, "rolloffFactor", void 0);
  __decorate8([
    property.float(360)
  ], AudioSource.prototype, "coneInnerAngle", void 0);
  __decorate8([
    property.float(0)
  ], AudioSource.prototype, "coneOuterAngle", void 0);
  __decorate8([
    property.float(0)
  ], AudioSource.prototype, "coneOuterGain", void 0);

  // node_modules/@wonderlandengine/components/dist/howler-audio-listener.js
  var HowlerAudioListener = class extends AudioListener {
  };
  __publicField(HowlerAudioListener, "TypeName", "howler-audio-listener");

  // node_modules/@wonderlandengine/components/dist/howler-audio-source.js
  var HowlerAudioSource = class extends AudioSource {
  };
  __publicField(HowlerAudioSource, "TypeName", "howler-audio-source");

  // node_modules/@wonderlandengine/components/dist/utils/utils.js
  function setFirstMaterialTexture(mat, texture, customTextureProperty) {
    if (customTextureProperty !== "auto") {
      mat[customTextureProperty] = texture;
      return true;
    }
    const shader = mat.shader;
    if (shader === "Flat Opaque Textured") {
      mat.flatTexture = texture;
      return true;
    } else if (shader === "Phong Opaque Textured" || shader === "Foliage" || shader === "Phong Normalmapped" || shader === "Phong Lightmapped") {
      mat.diffuseTexture = texture;
      return true;
    } else if (shader === "Particle") {
      mat.mainTexture = texture;
      return true;
    } else if (shader === "DistanceFieldVector") {
      mat.vectorTexture = texture;
      return true;
    } else if (shader === "Background" || shader === "Sky") {
      mat.texture = texture;
      return true;
    } else if (shader === "Physical Opaque Textured") {
      mat.albedoTexture = texture;
      return true;
    }
    return false;
  }
  function deg2rad(value) {
    return value * Math.PI / 180;
  }
  function rad2deg(value) {
    return value * 180 / Math.PI;
  }

  // node_modules/@wonderlandengine/components/dist/image-texture.js
  var __decorate9 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var ImageTexture = class extends Component3 {
    /** URL to download the image from */
    url;
    /** Material to apply the video texture to */
    material;
    /** Name of the texture property to set */
    textureProperty;
    texture;
    start() {
      this.engine.textures.load(this.url, "anonymous").then((texture) => {
        this.texture = texture;
        const mat = this.material;
        if (!setFirstMaterialTexture(mat, texture, this.textureProperty)) {
          console.error("Pipeline", mat.pipeline, "not supported by image-texture");
        }
      }).catch(console.error);
    }
    onDestroy() {
      this.texture?.destroy();
    }
  };
  __publicField(ImageTexture, "TypeName", "image-texture");
  __decorate9([
    property.string()
  ], ImageTexture.prototype, "url", void 0);
  __decorate9([
    property.material({ required: true })
  ], ImageTexture.prototype, "material", void 0);
  __decorate9([
    property.string("auto")
  ], ImageTexture.prototype, "textureProperty", void 0);

  // node_modules/@wonderlandengine/components/dist/mouse-look.js
  var __decorate10 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var preventDefault = (e) => {
    e.preventDefault();
  };
  var TEMP_ROT = new Float32Array(4);
  var ROT_MUL = 180 / Math.PI / 100;
  var DOWN_EVENT = "pointerdown";
  var UP_EVENT = "pointerup";
  var MOVE_EVENT = "pointermove";
  var MouseLookComponent = class extends Component3 {
    /** Mouse look sensitivity */
    sensitity = 0.25;
    /** Require a mouse button to be pressed to control view.
     * Otherwise view will allways follow mouse movement */
    requireMouseDown = true;
    /** If "moveOnClick" is enabled, mouse button which should
     * be held down to control view */
    mouseButtonIndex = 0;
    /** Enables pointer lock on "mousedown" event on canvas */
    pointerLockOnClick = false;
    currentRotationY = 0;
    currentRotationX = 0;
    mouseDown = false;
    onActivate() {
      document.addEventListener(MOVE_EVENT, this.onMouseMove);
      const canvas2 = this.engine.canvas;
      if (this.pointerLockOnClick) {
        canvas2.addEventListener(DOWN_EVENT, this.requestPointerLock);
      }
      if (this.mouseButtonIndex === 2) {
        canvas2.addEventListener("contextmenu", preventDefault, false);
      }
      canvas2.addEventListener(DOWN_EVENT, this.onMouseDown);
      canvas2.addEventListener(UP_EVENT, this.onMouseUp);
    }
    onDeactivate() {
      document.removeEventListener(MOVE_EVENT, this.onMouseMove);
      const canvas2 = this.engine.canvas;
      if (this.pointerLockOnClick) {
        canvas2.removeEventListener(DOWN_EVENT, this.requestPointerLock);
      }
      if (this.mouseButtonIndex === 2) {
        canvas2.removeEventListener("contextmenu", preventDefault, false);
      }
      canvas2.removeEventListener(DOWN_EVENT, this.onMouseDown);
      canvas2.removeEventListener(UP_EVENT, this.onMouseUp);
    }
    requestPointerLock = () => {
      const canvas2 = this.engine.canvas;
      canvas2.requestPointerLock = canvas2.requestPointerLock || canvas2.mozRequestPointerLock || canvas2.webkitRequestPointerLock;
      canvas2.requestPointerLock();
    };
    onMouseDown = (e) => {
      if (e.button === this.mouseButtonIndex) {
        this.mouseDown = true;
        document.body.style.cursor = "grabbing";
        if (e.button === 1) {
          e.preventDefault();
          return false;
        }
      }
    };
    onMouseUp = (e) => {
      if (e.button === this.mouseButtonIndex) {
        this.mouseDown = false;
        document.body.style.cursor = "initial";
      }
    };
    onMouseMove = (e) => {
      if (this.active && (this.mouseDown || !this.requireMouseDown)) {
        this.currentRotationX += -this.sensitity * e.movementY * ROT_MUL;
        this.currentRotationY += -this.sensitity * e.movementX * ROT_MUL;
        this.currentRotationX = Math.max(-89, Math.min(89, this.currentRotationX));
        quat_exports.fromEuler(TEMP_ROT, this.currentRotationX, this.currentRotationY, 0);
        this.object.setRotationLocal(TEMP_ROT);
      }
    };
  };
  __publicField(MouseLookComponent, "TypeName", "mouse-look");
  __decorate10([
    property.float(0.25)
  ], MouseLookComponent.prototype, "sensitity", void 0);
  __decorate10([
    property.bool(true)
  ], MouseLookComponent.prototype, "requireMouseDown", void 0);
  __decorate10([
    property.int()
  ], MouseLookComponent.prototype, "mouseButtonIndex", void 0);
  __decorate10([
    property.bool(false)
  ], MouseLookComponent.prototype, "pointerLockOnClick", void 0);

  // node_modules/@wonderlandengine/components/dist/player-height.js
  var __decorate11 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var PlayerHeight = class extends Component3 {
    height = 1.75;
    onSessionStartCallback;
    onSessionEndCallback;
    start() {
      this.object.resetPositionRotation();
      this.object.translateLocal([0, this.height, 0]);
      this.onSessionStartCallback = this.onXRSessionStart.bind(this);
      this.onSessionEndCallback = this.onXRSessionEnd.bind(this);
    }
    onActivate() {
      this.engine.onXRSessionStart.add(this.onSessionStartCallback);
      this.engine.onXRSessionEnd.add(this.onSessionEndCallback);
    }
    onDeactivate() {
      this.engine.onXRSessionStart.remove(this.onSessionStartCallback);
      this.engine.onXRSessionEnd.remove(this.onSessionEndCallback);
    }
    onXRSessionStart() {
      const type = this.engine.xr?.currentReferenceSpaceType;
      if (type !== "local" && type !== "viewer") {
        this.object.resetPositionRotation();
      }
    }
    onXRSessionEnd() {
      const type = this.engine.xr?.currentReferenceSpaceType;
      if (type !== "local" && type !== "viewer") {
        this.object.resetPositionRotation();
        this.object.translateLocal([0, this.height, 0]);
      }
    }
  };
  __publicField(PlayerHeight, "TypeName", "player-height");
  __decorate11([
    property.float(1.75)
  ], PlayerHeight.prototype, "height", void 0);

  // node_modules/@wonderlandengine/components/dist/target-framerate.js
  var __decorate12 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var TargetFramerate = class extends Component3 {
    framerate;
    onActivate() {
      this.engine.onXRSessionStart.add(this.setTargetFramerate);
    }
    onDeactivate() {
      this.engine.onXRSessionStart.remove(this.setTargetFramerate);
    }
    setTargetFramerate = (s) => {
      if (s.supportedFrameRates) {
        const a = s.supportedFrameRates;
        a.sort((a2, b) => Math.abs(a2 - this.framerate) - Math.abs(b - this.framerate));
        s.updateTargetFrameRate(a[0]);
      }
    };
  };
  __publicField(TargetFramerate, "TypeName", "target-framerate");
  __decorate12([
    property.float(90)
  ], TargetFramerate.prototype, "framerate", void 0);

  // node_modules/@wonderlandengine/components/dist/teleport.js
  var TeleportComponent = class extends Component3 {
    init() {
      this._prevThumbstickAxis = new Float32Array(2);
      this._tempVec = new Float32Array(3);
      this._tempVec0 = new Float32Array(3);
      this._currentIndicatorRotation = 0;
      this.input = this.object.getComponent("input");
      if (!this.input) {
        console.error(this.object.name, "generic-teleport-component.js: input component is required on the object");
        return;
      }
      if (!this.teleportIndicatorMeshObject) {
        console.error(this.object.name, "generic-teleport-component.js: Teleport indicator mesh is missing");
        return;
      }
      if (!this.camRoot) {
        console.error(this.object.name, "generic-teleport-component.js: camRoot not set");
        return;
      }
      this.isIndicating = false;
      this.indicatorHidden = true;
      this.hitSpot = new Float32Array(3);
      this._hasHit = false;
      this._extraRotation = 0;
      this._currentStickAxes = new Float32Array(2);
    }
    start() {
      if (this.handedness == 0) {
        const inputComp = this.object.getComponent("input");
        if (!inputComp) {
          console.warn("teleport component on object", this.object.name, 'was configured with handedness "input component", but object has no input component.');
        } else {
          this.handedness = inputComp.handedness;
          this.input = inputComp;
        }
      } else {
        this.handedness = ["left", "right"][this.handedness - 1];
      }
      this.onSessionStartCallback = this.setupVREvents.bind(this);
      this.teleportIndicatorMeshObject.active = false;
    }
    onActivate() {
      if (this.cam) {
        this.isMouseIndicating = false;
        canvas.addEventListener("mousedown", this.onMouseDown);
        canvas.addEventListener("mouseup", this.onMouseUp);
      }
      this.engine.onXRSessionStart.add(this.onSessionStartCallback);
    }
    onDeactivate() {
      canvas.removeEventListener("mousedown", this.onMouseDown);
      canvas.removeEventListener("mouseup", this.onMouseUp);
      this.engine.onXRSessionStart.remove(this.onSessionStartCallback);
    }
    /* Get current camera Y rotation */
    _getCamRotation() {
      this.eyeLeft.getForward(this._tempVec);
      this._tempVec[1] = 0;
      vec3_exports.normalize(this._tempVec, this._tempVec);
      return Math.atan2(this._tempVec[0], this._tempVec[2]);
    }
    update() {
      let inputLength = 0;
      if (this.gamepad && this.gamepad.axes) {
        this._currentStickAxes[0] = this.gamepad.axes[2];
        this._currentStickAxes[1] = this.gamepad.axes[3];
        inputLength = Math.abs(this._currentStickAxes[0]) + Math.abs(this._currentStickAxes[1]);
      }
      if (!this.isIndicating && this._prevThumbstickAxis[1] >= this.thumbstickActivationThreshhold && this._currentStickAxes[1] < this.thumbstickActivationThreshhold) {
        this.isIndicating = true;
      } else if (this.isIndicating && inputLength < this.thumbstickDeactivationThreshhold) {
        this.isIndicating = false;
        this.teleportIndicatorMeshObject.active = false;
        if (this._hasHit) {
          this._teleportPlayer(this.hitSpot, this._extraRotation);
        }
      }
      if (this.isIndicating && this.teleportIndicatorMeshObject && this.input) {
        const origin = this._tempVec0;
        this.object.getPositionWorld(origin);
        const direction2 = this.object.getForwardWorld(this._tempVec);
        let rayHit = this.rayHit = this.rayCastMode == 0 ? this.engine.scene.rayCast(origin, direction2, 1 << this.floorGroup) : this.engine.physics.rayCast(origin, direction2, 1 << this.floorGroup, this.maxDistance);
        if (rayHit.hitCount > 0) {
          this.indicatorHidden = false;
          this._extraRotation = Math.PI + Math.atan2(this._currentStickAxes[0], this._currentStickAxes[1]);
          this._currentIndicatorRotation = this._getCamRotation() + (this._extraRotation - Math.PI);
          this.teleportIndicatorMeshObject.resetPositionRotation();
          this.teleportIndicatorMeshObject.rotateAxisAngleRad([0, 1, 0], this._currentIndicatorRotation);
          this.teleportIndicatorMeshObject.translate(rayHit.locations[0]);
          this.teleportIndicatorMeshObject.translate([
            0,
            this.indicatorYOffset,
            0
          ]);
          this.teleportIndicatorMeshObject.active = true;
          this.hitSpot.set(rayHit.locations[0]);
          this._hasHit = true;
        } else {
          if (!this.indicatorHidden) {
            this.teleportIndicatorMeshObject.active = false;
            this.indicatorHidden = true;
          }
          this._hasHit = false;
        }
      } else if (this.teleportIndicatorMeshObject && this.isMouseIndicating) {
        this.onMousePressed();
      }
      this._prevThumbstickAxis.set(this._currentStickAxes);
    }
    setupVREvents(s) {
      this.session = s;
      s.addEventListener("end", function() {
        this.gamepad = null;
        this.session = null;
      }.bind(this));
      if (s.inputSources && s.inputSources.length) {
        for (let i = 0; i < s.inputSources.length; i++) {
          let inputSource = s.inputSources[i];
          if (inputSource.handedness == this.handedness) {
            this.gamepad = inputSource.gamepad;
          }
        }
      }
      s.addEventListener("inputsourceschange", function(e) {
        if (e.added && e.added.length) {
          for (let i = 0; i < e.added.length; i++) {
            let inputSource = e.added[i];
            if (inputSource.handedness == this.handedness) {
              this.gamepad = inputSource.gamepad;
            }
          }
        }
      }.bind(this));
    }
    onMouseDown = () => {
      this.isMouseIndicating = true;
    };
    onMouseUp = () => {
      this.isMouseIndicating = false;
      this.teleportIndicatorMeshObject.active = false;
      if (this._hasHit) {
        this._teleportPlayer(this.hitSpot, 0);
      }
    };
    onMousePressed() {
      let origin = [0, 0, 0];
      this.cam.getPositionWorld(origin);
      const direction2 = this.cam.getForward(this._tempVec);
      let rayHit = this.rayHit = this.rayCastMode == 0 ? this.engine.scene.rayCast(origin, direction2, 1 << this.floorGroup) : this.engine.physics.rayCast(origin, direction2, 1 << this.floorGroup, this.maxDistance);
      if (rayHit.hitCount > 0) {
        this.indicatorHidden = false;
        direction2[1] = 0;
        vec3_exports.normalize(direction2, direction2);
        this._currentIndicatorRotation = -Math.sign(direction2[2]) * Math.acos(direction2[0]) - Math.PI * 0.5;
        this.teleportIndicatorMeshObject.resetPositionRotation();
        this.teleportIndicatorMeshObject.rotateAxisAngleRad([0, 1, 0], this._currentIndicatorRotation);
        this.teleportIndicatorMeshObject.translate(rayHit.locations[0]);
        this.teleportIndicatorMeshObject.active = true;
        this.hitSpot = rayHit.locations[0];
        this._hasHit = true;
      } else {
        if (!this.indicatorHidden) {
          this.teleportIndicatorMeshObject.active = false;
          this.indicatorHidden = true;
        }
        this._hasHit = false;
      }
    }
    _teleportPlayer(newPosition, rotationToAdd) {
      this.camRoot.rotateAxisAngleRad([0, 1, 0], rotationToAdd);
      const p = this._tempVec;
      const p1 = this._tempVec0;
      if (this.session) {
        this.eyeLeft.getPositionWorld(p);
        this.eyeRight.getPositionWorld(p1);
        vec3_exports.add(p, p, p1);
        vec3_exports.scale(p, p, 0.5);
      } else {
        this.cam.getPositionWorld(p);
      }
      this.camRoot.getPositionWorld(p1);
      vec3_exports.sub(p, p1, p);
      p[0] += newPosition[0];
      p[1] = newPosition[1];
      p[2] += newPosition[2];
      this.camRoot.setPositionWorld(p);
    }
  };
  __publicField(TeleportComponent, "TypeName", "teleport");
  __publicField(TeleportComponent, "Properties", {
    /** Object that will be placed as indiciation forwhere the player will teleport to. */
    teleportIndicatorMeshObject: { type: Type.Object },
    /** Root of the player, the object that will be positioned on teleportation. */
    camRoot: { type: Type.Object },
    /** Non-vr camera for use outside of VR */
    cam: { type: Type.Object },
    /** Left eye for use in VR*/
    eyeLeft: { type: Type.Object },
    /** Right eye for use in VR*/
    eyeRight: { type: Type.Object },
    /** Handedness for VR cursors to accept trigger events only from respective controller. */
    handedness: {
      type: Type.Enum,
      values: ["input component", "left", "right", "none"],
      default: "input component"
    },
    /** Collision group of valid "floor" objects that can be teleported on */
    floorGroup: { type: Type.Int, default: 1 },
    /** How far the thumbstick needs to be pushed to have the teleport target indicator show up */
    thumbstickActivationThreshhold: { type: Type.Float, default: -0.7 },
    /** How far the thumbstick needs to be released to execute the teleport */
    thumbstickDeactivationThreshhold: { type: Type.Float, default: 0.3 },
    /** Offset to apply to the indicator object, e.g. to avoid it from Z-fighting with the floor */
    indicatorYOffset: { type: Type.Float, default: 0.01 },
    /** Mode for raycasting, whether to use PhysX or simple collision components */
    rayCastMode: {
      type: Type.Enum,
      values: ["collision", "physx"],
      default: "collision"
    },
    /** Max distance for PhysX raycast */
    maxDistance: { type: Type.Float, default: 100 }
  });

  // node_modules/@wonderlandengine/components/dist/trail.js
  var __decorate13 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var direction = vec3_exports.create();
  var offset = vec3_exports.create();
  var normal = vec3_exports.create();
  var UP = vec3_exports.fromValues(0, 1, 0);
  var Trail = class extends Component3 {
    /** The material to apply to the trail mesh */
    material = null;
    /** The number of segments in the trail mesh */
    segments = 50;
    /** The time interval before recording a new point */
    interval = 0.1;
    /** The width of the trail (in world space) */
    width = 1;
    /** Whether or not the trail should taper off */
    taper = true;
    /**
     * The maximum delta time in seconds, above which the trail resets.
     * This prevents the trail from jumping around when updates happen
     * infrequently (e.g. when the tab doesn't have focus).
     */
    resetThreshold = 0.5;
    _currentPointIndex = 0;
    _timeTillNext = 0;
    _points = [];
    _trailContainer = null;
    _meshComp = null;
    _mesh = null;
    _indexData = null;
    start() {
      this._points = new Array(this.segments + 1);
      for (let i = 0; i < this._points.length; ++i) {
        this._points[i] = vec3_exports.create();
      }
      this._timeTillNext = this.interval;
      this._trailContainer = this.engine.scene.addObject();
      this._trailContainer.setDirty();
      this._meshComp = this._trailContainer.addComponent("mesh");
      this._meshComp.material = this.material;
      const vertexCount = 2 * this._points.length;
      this._indexData = new Uint32Array(6 * this.segments);
      for (let i = 0, v = 0; i < vertexCount - 2; i += 2, v += 6) {
        this._indexData.subarray(v, v + 6).set([i + 1, i + 0, i + 2, i + 2, i + 3, i + 1]);
      }
      this._mesh = new Mesh(this.engine, {
        vertexCount,
        indexData: this._indexData,
        indexType: MeshIndexType.UnsignedInt
      });
      this._meshComp.mesh = this._mesh;
    }
    updateVertices() {
      if (!this._mesh)
        return;
      const positions = this._mesh.attribute(MeshAttribute.Position);
      const texCoords = this._mesh.attribute(MeshAttribute.TextureCoordinate);
      const normals = this._mesh.attribute(MeshAttribute.Normal);
      vec3_exports.set(direction, 0, 0, 0);
      for (let i = 0; i < this._points.length; ++i) {
        const curr = this._points[(this._currentPointIndex + i + 1) % this._points.length];
        const next = this._points[(this._currentPointIndex + i + 2) % this._points.length];
        if (i !== this._points.length - 1) {
          vec3_exports.sub(direction, next, curr);
        }
        vec3_exports.cross(offset, UP, direction);
        vec3_exports.normalize(offset, offset);
        const timeFraction = 1 - this._timeTillNext / this.interval;
        const fraction = (i - timeFraction) / this.segments;
        vec3_exports.scale(offset, offset, (this.taper ? fraction : 1) * this.width / 2);
        positions.set(i * 2, [
          curr[0] - offset[0],
          curr[1] - offset[1],
          curr[2] - offset[2]
        ]);
        positions.set(i * 2 + 1, [
          curr[0] + offset[0],
          curr[1] + offset[1],
          curr[2] + offset[2]
        ]);
        if (normals) {
          vec3_exports.cross(normal, direction, offset);
          vec3_exports.normalize(normal, normal);
          normals.set(i * 2, normal);
          normals.set(i * 2 + 1, normal);
        }
        if (texCoords) {
          texCoords.set(i * 2, [0, fraction]);
          texCoords.set(i * 2 + 1, [1, fraction]);
        }
      }
      this._mesh.update();
    }
    resetTrail() {
      this.object.getPositionWorld(this._points[0]);
      for (let i = 1; i < this._points.length; ++i) {
        vec3_exports.copy(this._points[i], this._points[0]);
      }
      this._currentPointIndex = 0;
      this._timeTillNext = this.interval;
    }
    update(dt) {
      this._timeTillNext -= dt;
      if (dt > this.resetThreshold) {
        this.resetTrail();
      }
      if (this._timeTillNext < 0) {
        this._currentPointIndex = (this._currentPointIndex + 1) % this._points.length;
        this._timeTillNext = this._timeTillNext % this.interval + this.interval;
      }
      this.object.getPositionWorld(this._points[this._currentPointIndex]);
      this.updateVertices();
    }
    onActivate() {
      this.resetTrail();
      if (this._meshComp)
        this._meshComp.active = true;
    }
    onDeactivate() {
      if (this._meshComp)
        this._meshComp.active = false;
    }
    onDestroy() {
      if (this._trailContainer)
        this._trailContainer.destroy();
      if (this._mesh)
        this._mesh.destroy();
    }
  };
  __publicField(Trail, "TypeName", "trail");
  __decorate13([
    property.material()
  ], Trail.prototype, "material", void 0);
  __decorate13([
    property.int(50)
  ], Trail.prototype, "segments", void 0);
  __decorate13([
    property.float(0.1)
  ], Trail.prototype, "interval", void 0);
  __decorate13([
    property.float(1)
  ], Trail.prototype, "width", void 0);
  __decorate13([
    property.bool(true)
  ], Trail.prototype, "taper", void 0);
  __decorate13([
    property.float(1)
  ], Trail.prototype, "resetThreshold", void 0);

  // node_modules/@wonderlandengine/components/dist/two-joint-ik-solver.js
  function clamp2(v, a, b) {
    return Math.max(a, Math.min(v, b));
  }
  var rootScaling = new Float32Array(3);
  var tempQuat3 = new Float32Array(4);
  var twoJointIK = function() {
    const ta = new Float32Array(3);
    const ca = new Float32Array(3);
    const ba = new Float32Array(3);
    const ab = new Float32Array(3);
    const cb = new Float32Array(3);
    const axis0 = new Float32Array(3);
    const axis1 = new Float32Array(3);
    const temp = new Float32Array(3);
    return function(root, middle, b, c, targetPos, eps, helper) {
      ba.set(b);
      const lab = vec3_exports.length(ba);
      vec3_exports.sub(ta, b, c);
      const lcb = vec3_exports.length(ta);
      ta.set(targetPos);
      const lat = clamp2(vec3_exports.length(ta), eps, lab + lcb - eps);
      ca.set(c);
      vec3_exports.scale(ab, b, -1);
      vec3_exports.sub(cb, c, b);
      vec3_exports.normalize(ca, ca);
      vec3_exports.normalize(ba, ba);
      vec3_exports.normalize(ab, ab);
      vec3_exports.normalize(cb, cb);
      vec3_exports.normalize(ta, ta);
      const ac_ab_0 = Math.acos(clamp2(vec3_exports.dot(ca, ba), -1, 1));
      const ba_bc_0 = Math.acos(clamp2(vec3_exports.dot(ab, cb), -1, 1));
      const ac_at_0 = Math.acos(clamp2(vec3_exports.dot(ca, ta), -1, 1));
      const ac_ab_1 = Math.acos(clamp2((lcb * lcb - lab * lab - lat * lat) / (-2 * lab * lat), -1, 1));
      const ba_bc_1 = Math.acos(clamp2((lat * lat - lab * lab - lcb * lcb) / (-2 * lab * lcb), -1, 1));
      if (helper) {
        vec3_exports.sub(ba, helper, b);
        vec3_exports.normalize(ba, ba);
      }
      vec3_exports.cross(axis0, ca, ba);
      vec3_exports.normalize(axis0, axis0);
      vec3_exports.cross(axis1, c, targetPos);
      vec3_exports.normalize(axis1, axis1);
      middle.transformVectorInverseLocal(temp, axis0);
      root.rotateAxisAngleRadObject(axis1, ac_at_0);
      root.rotateAxisAngleRadObject(axis0, ac_ab_1 - ac_ab_0);
      middle.rotateAxisAngleRadObject(axis0, ba_bc_1 - ba_bc_0);
    };
  }();
  var TwoJointIkSolver = class extends Component3 {
    time = 0;
    middlePos = new Float32Array(3);
    endPos = new Float32Array(3);
    targetPos = new Float32Array(3);
    helperPos = new Float32Array(3);
    rootTransform = new Float32Array(8);
    middleTransform = new Float32Array(8);
    endTransform = new Float32Array(8);
    start() {
      this.root.getTransformLocal(this.rootTransform);
      this.middle.getTransformLocal(this.middleTransform);
      this.end.getTransformLocal(this.endTransform);
    }
    update(dt) {
      this.time += dt;
      this.root.setTransformLocal(this.rootTransform);
      this.middle.setTransformLocal(this.middleTransform);
      this.end.setTransformLocal(this.endTransform);
      this.root.getScalingWorld(rootScaling);
      this.middle.getPositionLocal(this.middlePos);
      this.end.getPositionLocal(this.endPos);
      this.middle.transformPointLocal(this.endPos, this.endPos);
      if (this.helper) {
        this.helper.getPositionWorld(this.helperPos);
        this.root.transformPointInverseWorld(this.helperPos, this.helperPos);
        vec3_exports.div(this.helperPos, this.helperPos, rootScaling);
      }
      this.target.getPositionWorld(this.targetPos);
      this.root.transformPointInverseWorld(this.targetPos, this.targetPos);
      vec3_exports.div(this.targetPos, this.targetPos, rootScaling);
      twoJointIK(this.root, this.middle, this.middlePos, this.endPos, this.targetPos, 0.01, this.helper ? this.helperPos : null, this.time);
      if (this.copyTargetRotation) {
        this.end.setRotationWorld(this.target.getRotationWorld(tempQuat3));
      }
    }
  };
  __publicField(TwoJointIkSolver, "TypeName", "two-joint-ik-solver");
  __publicField(TwoJointIkSolver, "Properties", {
    /** Root bone, never moves */
    root: Property.object(),
    /** Bone attached to the root */
    middle: Property.object(),
    /** Bone attached to the middle */
    end: Property.object(),
    /** Target the joins should reach for */
    target: Property.object(),
    /** Flag for copying rotation from target to end */
    copyTargetRotation: Property.bool(true),
    /** Helper object to use to determine joint rotation axis */
    helper: Property.object()
  });

  // node_modules/@wonderlandengine/components/dist/video-texture.js
  var __decorate14 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var VideoTexture = class extends Component3 {
    /** URL to download video from */
    url;
    /** Material to apply the video texture to */
    material;
    /** Whether to loop the video */
    loop;
    /** Whether to automatically start playing the video */
    autoplay;
    /** Whether to mute sound */
    muted;
    /** Name of the texture property to set */
    textureProperty;
    loaded = false;
    frameUpdateRequested = true;
    video;
    texture;
    start() {
      this.video = document.createElement("video");
      this.video.src = this.url;
      this.video.crossOrigin = "anonymous";
      this.video.playsInline = true;
      this.video.loop = this.loop;
      this.video.muted = this.muted;
      this.video.addEventListener("playing", () => {
        this.loaded = true;
      });
      if (this.autoplay) {
        if (this.muted) {
          this.video?.play();
        } else {
          window.addEventListener("click", this.playAfterUserGesture);
          window.addEventListener("touchstart", this.playAfterUserGesture);
        }
      }
    }
    onDestroy() {
      this.video?.remove();
      this.texture?.destroy();
      if (this.autoplay && !this.muted) {
        window.removeEventListener("click", this.playAfterUserGesture);
        window.removeEventListener("touchstart", this.playAfterUserGesture);
      }
    }
    applyTexture() {
      const mat = this.material;
      const pipeline = mat.pipeline;
      const texture = this.texture = this.engine.textures.create(this.video);
      if (!setFirstMaterialTexture(mat, texture, this.textureProperty)) {
        console.error("Pipeline", pipeline, "not supported by video-texture");
      }
      if ("requestVideoFrameCallback" in this.video) {
        this.video.requestVideoFrameCallback(this.updateVideo.bind(this));
      } else {
        this.video.addEventListener("timeupdate", () => {
          this.frameUpdateRequested = true;
        });
      }
    }
    update(dt) {
      if (this.loaded && this.frameUpdateRequested) {
        if (this.texture) {
          this.texture.update();
        } else {
          this.applyTexture();
        }
        this.frameUpdateRequested = false;
      }
    }
    updateVideo() {
      this.frameUpdateRequested = true;
      this.video.requestVideoFrameCallback(this.updateVideo.bind(this));
    }
    playAfterUserGesture = () => {
      this.video?.play();
      window.removeEventListener("click", this.playAfterUserGesture);
      window.removeEventListener("touchstart", this.playAfterUserGesture);
    };
  };
  __publicField(VideoTexture, "TypeName", "video-texture");
  __decorate14([
    property.string()
  ], VideoTexture.prototype, "url", void 0);
  __decorate14([
    property.material({ required: true })
  ], VideoTexture.prototype, "material", void 0);
  __decorate14([
    property.bool(true)
  ], VideoTexture.prototype, "loop", void 0);
  __decorate14([
    property.bool(true)
  ], VideoTexture.prototype, "autoplay", void 0);
  __decorate14([
    property.bool(true)
  ], VideoTexture.prototype, "muted", void 0);
  __decorate14([
    property.string("auto")
  ], VideoTexture.prototype, "textureProperty", void 0);

  // node_modules/@wonderlandengine/components/dist/vr-mode-active-switch.js
  var VrModeActiveSwitch = class extends Component3 {
    start() {
      this.components = [];
      this.getComponents(this.object);
      this.onXRSessionEnd();
      this.onSessionStartCallback = this.onXRSessionStart.bind(this);
      this.onSessionEndCallback = this.onXRSessionEnd.bind(this);
    }
    onActivate() {
      this.engine.onXRSessionStart.add(this.onSessionStartCallback);
      this.engine.onXRSessionEnd.add(this.onSessionEndCallback);
    }
    onDeactivate() {
      this.engine.onXRSessionStart.remove(this.onSessionStartCallback);
      this.engine.onXRSessionEnd.remove(this.onSessionEndCallback);
    }
    getComponents(obj) {
      const comps = obj.getComponents().filter((c) => c.type !== "vr-mode-active-switch");
      this.components = this.components.concat(comps);
      if (this.affectChildren) {
        let children = obj.children;
        for (let i = 0; i < children.length; ++i) {
          this.getComponents(children[i]);
        }
      }
    }
    setComponentsActive(active) {
      const comps = this.components;
      for (let i = 0; i < comps.length; ++i) {
        comps[i].active = active;
      }
    }
    onXRSessionStart() {
      this.setComponentsActive(this.activateComponents == 0);
    }
    onXRSessionEnd() {
      this.setComponentsActive(this.activateComponents != 0);
    }
  };
  __publicField(VrModeActiveSwitch, "TypeName", "vr-mode-active-switch");
  __publicField(VrModeActiveSwitch, "Properties", {
    /** When components should be active: In VR or when not in VR */
    activateComponents: {
      type: Type.Enum,
      values: ["in VR", "in non-VR"],
      default: "in VR"
    },
    /** Whether child object's components should be affected */
    affectChildren: { type: Type.Bool, default: true }
  });

  // node_modules/@wonderlandengine/components/dist/plane-detection.js
  var import_earcut = __toESM(require_earcut(), 1);
  var __decorate15 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var tempVec32 = new Float32Array(3);
  function extentsFromContour(out, points) {
    if (points.length == 0)
      return out;
    let absMaxX = Math.abs(points[0].x);
    let absMaxZ = Math.abs(points[0].z);
    for (let i = 1; i < points.length; ++i) {
      absMaxX = Math.max(absMaxX, Math.abs(points[i].x));
      absMaxZ = Math.max(absMaxZ, Math.abs(points[i].z));
    }
    out[0] = absMaxX;
    out[1] = 0;
    out[2] = absMaxZ;
  }
  function within(x, a, b) {
    if (a > b)
      return x < a && x > b;
    return x > a && x < b;
  }
  function isPointLocalOnXRPlanePolygon(p, plane) {
    const points = plane.polygon;
    if (points.length < 3)
      return false;
    const pX = p[0];
    const pZ = p[2];
    let intersections = 0;
    for (let n = 0, l = points.length - 1; n < points.length; ++n) {
      const aX = points[l].x;
      const aZ = points[l].z;
      const s = (points[n].z - aZ) / (points[n].x - aX);
      const x = Math.abs((pZ - aZ) / s);
      if (x >= 0 && x <= 1 && within(x + pX, aX, points[n].x))
        ++intersections;
      l = n;
    }
    return (intersections & 1) == 0;
  }
  function isPointWorldOnXRPlanePolygon(object, p, plane) {
    if (plane.polygon.length < 3)
      return false;
    isPointLocalOnXRPlanePolygon(object.transformPointInverseWorld(tempVec32, p), plane);
  }
  function planeMeshFromContour(engine, points, meshToUpdate = null) {
    const vertexCount = points.length;
    const vertices = new Float32Array(vertexCount * 2);
    for (let i = 0, d = 0; i < vertexCount; ++i, d += 2) {
      vertices[d] = points[i].x;
      vertices[d + 1] = points[i].z;
    }
    const triangles = (0, import_earcut.default)(vertices);
    const mesh = meshToUpdate || new Mesh(engine, {
      vertexCount,
      /* Assumption here that we will never have more than 256 points
       * in the detected plane meshes! */
      indexType: MeshIndexType.UnsignedByte,
      indexData: triangles
    });
    if (mesh.vertexCount !== vertexCount) {
      console.warn("vertexCount of meshToUpdate did not match required vertexCount");
      return mesh;
    }
    const positions = mesh.attribute(MeshAttribute.Position);
    const textureCoords = mesh.attribute(MeshAttribute.TextureCoordinate);
    const normals = mesh.attribute(MeshAttribute.Normal);
    tempVec32[1] = 0;
    for (let i = 0, s = 0; i < vertexCount; ++i, s += 2) {
      tempVec32[0] = vertices[s];
      tempVec32[2] = vertices[s + 1];
      positions.set(i, tempVec32);
    }
    textureCoords?.set(0, vertices);
    if (normals) {
      tempVec32[0] = 0;
      tempVec32[1] = 1;
      tempVec32[2] = 0;
      for (let i = 0; i < vertexCount; ++i) {
        normals.set(i, tempVec32);
      }
    }
    if (meshToUpdate)
      mesh.update();
    return mesh;
  }
  var _planeLost, planeLost_fn, _planeFound, planeFound_fn, _planeUpdate, planeUpdate_fn, _planeUpdatePose, planeUpdatePose_fn;
  var PlaneDetection = class extends Component3 {
    constructor() {
      super(...arguments);
      __privateAdd(this, _planeLost);
      __privateAdd(this, _planeFound);
      __privateAdd(this, _planeUpdate);
      __privateAdd(this, _planeUpdatePose);
      /**
       * Material to assign to created plane meshes or `null` if meshes should not be created.
       */
      __publicField(this, "planeMaterial", null);
      /**
       * Collision mask to assign to newly created collision components or a negative value if
       * collision components should not be created.
       */
      __publicField(this, "collisionMask", -1);
      /** Map of all planes and their last updated timestamps */
      __publicField(this, "planes", /* @__PURE__ */ new Map());
      /** Objects generated for each XRPlane */
      __publicField(this, "planeObjects", /* @__PURE__ */ new Map());
      /** Called when a plane starts tracking */
      __publicField(this, "onPlaneFound", new Emitter());
      /** Called when a plane stops tracking */
      __publicField(this, "onPlaneLost", new Emitter());
    }
    update() {
      if (!this.engine.xr?.frame)
        return;
      if (this.engine.xr.frame.detectedPlanes === void 0) {
        console.error("plane-detection: WebXR feature not available.");
        this.active = false;
        return;
      }
      const detectedPlanes = this.engine.xr.frame.detectedPlanes;
      for (const [plane, _] of this.planes) {
        if (!detectedPlanes.has(plane)) {
          __privateMethod(this, _planeLost, planeLost_fn).call(this, plane);
        }
      }
      detectedPlanes.forEach((plane) => {
        if (this.planes.has(plane)) {
          if (plane.lastChangedTime > this.planes.get(plane)) {
            __privateMethod(this, _planeUpdate, planeUpdate_fn).call(this, plane);
          }
        } else {
          __privateMethod(this, _planeFound, planeFound_fn).call(this, plane);
        }
        __privateMethod(this, _planeUpdatePose, planeUpdatePose_fn).call(this, plane);
      });
    }
  };
  _planeLost = new WeakSet();
  planeLost_fn = function(plane) {
    this.planes.delete(plane);
    const o = this.planeObjects.get(plane);
    this.onPlaneLost.notify(plane, o);
    if (o.objectId > 0)
      o.destroy();
  };
  _planeFound = new WeakSet();
  planeFound_fn = function(plane) {
    this.planes.set(plane, plane.lastChangedTime);
    const o = this.engine.scene.addObject(this.object);
    this.planeObjects.set(plane, o);
    if (this.planeMaterial) {
      o.addComponent(MeshComponent, {
        mesh: planeMeshFromContour(this.engine, plane.polygon),
        material: this.planeMaterial
      });
    }
    if (this.collisionMask >= 0) {
      extentsFromContour(tempVec32, plane.polygon);
      tempVec32[1] = 0.025;
      o.addComponent(CollisionComponent, {
        group: this.collisionMask,
        collider: Collider.Box,
        extents: tempVec32
      });
    }
    this.onPlaneFound.notify(plane, o);
  };
  _planeUpdate = new WeakSet();
  planeUpdate_fn = function(plane) {
    this.planes.set(plane, plane.lastChangedTime);
    const planeMesh = this.planeObjects.get(plane).getComponent(MeshComponent);
    if (!planeMesh)
      return;
    planeMeshFromContour(this.engine, plane.polygon, planeMesh.mesh);
  };
  _planeUpdatePose = new WeakSet();
  planeUpdatePose_fn = function(plane) {
    const o = this.planeObjects.get(plane);
    const pose = this.engine.xr.frame.getPose(plane.planeSpace, this.engine.xr.currentReferenceSpace);
    if (!pose) {
      o.active = false;
      return;
    }
    setXRRigidTransformLocal(o, pose.transform);
  };
  __publicField(PlaneDetection, "TypeName", "plane-detection");
  __decorate15([
    property.material()
  ], PlaneDetection.prototype, "planeMaterial", void 0);
  __decorate15([
    property.int()
  ], PlaneDetection.prototype, "collisionMask", void 0);

  // node_modules/@wonderlandengine/components/dist/vrm.js
  var __decorate16 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var VRM_ROLL_AXES = {
    X: [1, 0, 0],
    Y: [0, 1, 0],
    Z: [0, 0, 1]
  };
  var VRM_AIM_AXES = {
    PositiveX: [1, 0, 0],
    NegativeX: [-1, 0, 0],
    PositiveY: [0, 1, 0],
    NegativeY: [0, -1, 0],
    PositiveZ: [0, 0, 1],
    NegativeZ: [0, 0, -1]
  };
  var Rad2Deg = 180 / Math.PI;
  var RightVector = vec3_exports.fromValues(1, 0, 0);
  var UpVector = vec3_exports.fromValues(0, 1, 0);
  var ForwardVector = vec3_exports.fromValues(0, 0, 1);
  var Vrm = class extends Component3 {
    /** URL to a VRM file to load */
    src;
    /** Object the VRM is looking at */
    lookAtTarget;
    /** Meta information about the VRM model */
    meta = null;
    /** The humanoid bones of the VRM model */
    bones = {
      /* Torso */
      hips: null,
      spine: null,
      chest: null,
      upperChest: null,
      neck: null,
      /* Head */
      head: null,
      leftEye: null,
      rightEye: null,
      jaw: null,
      /* Legs */
      leftUpperLeg: null,
      leftLowerLeg: null,
      leftFoot: null,
      leftToes: null,
      rightUpperLeg: null,
      rightLowerLeg: null,
      rightFoot: null,
      rightToes: null,
      /* Arms */
      leftShoulder: null,
      leftUpperArm: null,
      leftLowerArm: null,
      leftHand: null,
      rightShoulder: null,
      rightUpperArm: null,
      rightLowerArm: null,
      rightHand: null,
      /* Fingers */
      leftThumbMetacarpal: null,
      leftThumbProximal: null,
      leftThumbDistal: null,
      leftIndexProximal: null,
      leftIndexIntermediate: null,
      leftIndexDistal: null,
      leftMiddleProximal: null,
      leftMiddleIntermediate: null,
      leftMiddleDistal: null,
      leftRingProximal: null,
      leftRingIntermediate: null,
      leftRingDistal: null,
      leftLittleProximal: null,
      leftLittleIntermediate: null,
      leftLittleDistal: null,
      rightThumbMetacarpal: null,
      rightThumbProximal: null,
      rightThumbDistal: null,
      rightIndexProximal: null,
      rightIndexIntermediate: null,
      rightIndexDistal: null,
      rightMiddleProximal: null,
      rightMiddleIntermediate: null,
      rightMiddleDistal: null,
      rightRingProximal: null,
      rightRingIntermediate: null,
      rightRingDistal: null,
      rightLittleProximal: null,
      rightLittleIntermediate: null,
      rightLittleDistal: null
    };
    /** Rotations of the bones in the rest pose (T-pose) */
    restPose = {};
    /* All node constraints, ordered to deal with dependencies */
    _nodeConstraints = [];
    /* VRMC_springBone chains */
    _springChains = [];
    /* Spherical colliders for spring bones */
    _sphereColliders = [];
    /* Capsule shaped colliders for spring bones */
    _capsuleColliders = [];
    /* Indicates which meshes are rendered in first/third person views */
    _firstPersonAnnotations = [];
    /* Contains details for (bone type) lookAt behaviour */
    _lookAt = null;
    /* Whether or not the VRM component has been initialized with `initializeVrm` */
    _initialized = false;
    _tempV3 = vec3_exports.create();
    _tempV3A = vec3_exports.create();
    _tempV3B = vec3_exports.create();
    _tempQuat = quat_exports.create();
    _tempQuatA = quat_exports.create();
    _tempQuatB = quat_exports.create();
    _tempQuat2 = quat2_exports.create();
    _tailToShape = vec3_exports.create();
    _headToTail = vec3_exports.create();
    _inertia = vec3_exports.create();
    _stiffness = vec3_exports.create();
    _external = vec3_exports.create();
    _identityQuat = quat_exports.identity(quat_exports.create());
    async start() {
      if (!this.src) {
        console.error("vrm: src property not set");
        return;
      }
      const prefab = await this.engine.loadGLTF({ url: this.src, extensions: true });
      const { root, extensions } = this.engine.scene.instantiate(prefab);
      root.children.forEach((child) => child.parent = this.object);
      this._initializeVrm(prefab.extensions, extensions?.idMapping);
      root.destroy();
    }
    /**
     * Parses the VRM glTF extensions and initializes the vrm component.
     * @param extensions The glTF extensions for the VRM model
     */
    _initializeVrm(extensions, idMapping) {
      if (this._initialized) {
        throw new Error("VRM component has already been initialized");
      }
      const VRMC_vrm = extensions.root["VRMC_vrm"];
      if (!VRMC_vrm) {
        throw new Error("Missing VRM extensions");
      }
      if (VRMC_vrm.specVersion !== "1.0") {
        throw new Error(`Unsupported VRM version, only 1.0 is supported, but encountered '${VRMC_vrm.specVersion}'`);
      }
      this.meta = VRMC_vrm.meta;
      this._parseHumanoid(VRMC_vrm.humanoid, idMapping);
      if (VRMC_vrm.firstPerson) {
        this._parseFirstPerson(VRMC_vrm.firstPerson, extensions);
      }
      if (VRMC_vrm.lookAt) {
        this._parseLookAt(VRMC_vrm.lookAt);
      }
      this._findAndParseNodeConstraints(extensions, idMapping);
      const springBone = extensions.root["VRMC_springBone"];
      if (springBone) {
        this._parseAndInitializeSpringBones(springBone, idMapping);
      }
      this._initialized = true;
    }
    _parseHumanoid(humanoid, idMapping) {
      for (const boneName in humanoid.humanBones) {
        if (!(boneName in this.bones)) {
          console.warn(`Unrecognized bone '${boneName}'`);
          continue;
        }
        const node = humanoid.humanBones[boneName].node;
        const objectId = idMapping[node];
        this.bones[boneName] = this.engine.scene.wrap(objectId);
        this.restPose[boneName] = this.bones[boneName].getRotationLocal(quat_exports.create());
      }
    }
    _parseFirstPerson(firstPerson, idMapping) {
      for (const meshAnnotation of firstPerson.meshAnnotations) {
        const annotation = {
          node: this.engine.scene.wrap(idMapping[meshAnnotation.node]),
          firstPerson: true,
          thirdPerson: true
        };
        switch (meshAnnotation.type) {
          case "firstPersonOnly":
            annotation.thirdPerson = false;
            break;
          case "thirdPersonOnly":
            annotation.firstPerson = false;
            break;
          case "both":
            break;
          case "auto":
            console.warn("First person mesh annotation type 'auto' is not supported, treating as 'both'!");
            break;
          default:
            console.error(`Invalid mesh annotation type '${meshAnnotation.type}'`);
            break;
        }
        this._firstPersonAnnotations.push(annotation);
      }
    }
    _parseLookAt(lookAt2) {
      if (lookAt2.type !== "bone") {
        console.warn(`Unsupported lookAt type '${lookAt2.type}', only 'bone' is supported`);
        return;
      }
      const parseRangeMap = (rangeMap) => {
        return {
          inputMaxValue: rangeMap.inputMaxValue,
          outputScale: rangeMap.outputScale
        };
      };
      this._lookAt = {
        offsetFromHeadBone: lookAt2.offsetFromHeadBone || [0, 0, 0],
        horizontalInner: parseRangeMap(lookAt2.rangeMapHorizontalInner),
        horizontalOuter: parseRangeMap(lookAt2.rangeMapHorizontalOuter),
        verticalDown: parseRangeMap(lookAt2.rangeMapVerticalDown),
        verticalUp: parseRangeMap(lookAt2.rangeMapVerticalUp)
      };
    }
    _findAndParseNodeConstraints(extensions, idMapping) {
      const traverse = (object) => {
        const nodeExtensions = extensions.node[object.objectId];
        if (nodeExtensions && "VRMC_node_constraint" in nodeExtensions) {
          const nodeConstraintExtension = nodeExtensions["VRMC_node_constraint"];
          const constraint = nodeConstraintExtension.constraint;
          let type, axis2;
          if ("roll" in constraint) {
            type = "roll";
            axis2 = VRM_ROLL_AXES[constraint.roll.rollAxis];
          } else if ("aim" in constraint) {
            type = "aim";
            axis2 = VRM_AIM_AXES[constraint.aim.aimAxis];
          } else if ("rotation" in constraint) {
            type = "rotation";
          }
          if (type) {
            const source = this.engine.scene.wrap(idMapping[constraint[type].source]);
            this._nodeConstraints.push({
              type,
              source,
              destination: object,
              axis: axis2,
              weight: constraint[type].weight,
              /* Rest pose */
              destinationRestLocalRotation: object.getRotationLocal(quat_exports.create()),
              sourceRestLocalRotation: source.getRotationLocal(quat_exports.create()),
              sourceRestLocalRotationInv: quat_exports.invert(quat_exports.create(), source.getRotationLocal(this._tempQuat))
            });
          } else {
            console.warn("Unrecognized or invalid VRMC_node_constraint, ignoring it");
          }
        }
        for (const child of object.children) {
          traverse(child);
        }
      };
      traverse(this.object);
    }
    _parseAndInitializeSpringBones(springBone, idMapping) {
      const colliders = (springBone.colliders || []).map((collider, i) => {
        const shapeType = "capsule" in collider.shape ? "capsule" : "sphere";
        return {
          id: i,
          object: this.engine.scene.wrap(idMapping[collider.node]),
          shape: {
            isCapsule: shapeType === "capsule",
            radius: collider.shape[shapeType].radius,
            offset: collider.shape[shapeType].offset,
            tail: collider.shape[shapeType].tail
          },
          cache: {
            head: vec3_exports.create(),
            tail: vec3_exports.create()
          }
        };
      });
      this._sphereColliders = colliders.filter((c) => !c.shape.isCapsule);
      this._capsuleColliders = colliders.filter((c) => c.shape.isCapsule);
      const colliderGroups = (springBone.colliderGroups || []).map((group) => ({
        name: group.name,
        colliders: group.colliders.map((c) => colliders[c])
      }));
      for (const spring of springBone.springs) {
        const joints = [];
        for (const joint of spring.joints) {
          const springJoint = {
            hitRadius: 0,
            stiffness: 1,
            gravityPower: 0,
            gravityDir: [0, -1, 0],
            dragForce: 0.5,
            node: null,
            state: null
          };
          Object.assign(springJoint, joint);
          springJoint.node = this.engine.scene.wrap(idMapping[joint.node]);
          joints.push(springJoint);
        }
        const springChainColliders = (spring.colliderGroups || []).flatMap((cg) => colliderGroups[cg].colliders);
        this._springChains.push({
          name: spring.name,
          center: spring.center ? this.engine.scene.wrap(idMapping[spring.center]) : null,
          joints,
          sphereColliders: springChainColliders.filter((c) => !c.shape.isCapsule),
          capsuleColliders: springChainColliders.filter((c) => c.shape.isCapsule)
        });
      }
      for (const springChain of this._springChains) {
        for (let i = 0; i < springChain.joints.length - 1; ++i) {
          const springBoneJoint = springChain.joints[i];
          const childSpringBoneJoint = springChain.joints[i + 1];
          const springBonePosition = springBoneJoint.node.getPositionWorld(vec3_exports.create());
          const childSpringBonePosition = childSpringBoneJoint.node.getPositionWorld(vec3_exports.create());
          const boneDirection = vec3_exports.subtract(this._tempV3A, springBonePosition, childSpringBonePosition);
          const state = {
            prevTail: vec3_exports.copy(vec3_exports.create(), childSpringBonePosition),
            currentTail: vec3_exports.copy(vec3_exports.create(), childSpringBonePosition),
            initialLocalRotation: springBoneJoint.node.getRotationLocal(quat_exports.create()),
            initialLocalTransformInvert: quat2_exports.invert(quat2_exports.create(), springBoneJoint.node.getTransformLocal(this._tempQuat2)),
            boneAxis: vec3_exports.normalize(vec3_exports.create(), childSpringBoneJoint.node.getPositionLocal(this._tempV3)),
            /* Ensure bone length is at least 1cm to avoid jittery behaviour from zero-length bones */
            boneLength: Math.max(0.01, vec3_exports.length(boneDirection)),
            /* Tail positions in center space, if needed */
            prevTailCenter: null,
            currentTailCenter: null
          };
          if (springChain.center) {
            state.prevTailCenter = springChain.center.transformPointInverseWorld(vec3_exports.create(), childSpringBonePosition);
            state.currentTailCenter = vec3_exports.copy(vec3_exports.create(), childSpringBonePosition);
          }
          springBoneJoint.state = state;
        }
      }
    }
    update(dt) {
      if (!this._initialized) {
        return;
      }
      this._resolveLookAt();
      this._resolveConstraints();
      this._updateSpringBones(dt);
    }
    _rangeMap(rangeMap, input) {
      const maxValue = rangeMap.inputMaxValue;
      const outputScale = rangeMap.outputScale;
      return Math.min(input, maxValue) / maxValue * outputScale;
    }
    _resolveLookAt() {
      if (!this._lookAt || !this.lookAtTarget) {
        return;
      }
      const lookAtSource = this.bones.head.transformPointWorld(this._tempV3A, this._lookAt.offsetFromHeadBone);
      const lookAtTarget = this.lookAtTarget.getPositionWorld(this._tempV3B);
      const lookAtDirection = vec3_exports.sub(this._tempV3A, lookAtTarget, lookAtSource);
      vec3_exports.normalize(lookAtDirection, lookAtDirection);
      this.bones.head.parent.transformVectorInverseWorld(lookAtDirection);
      const z = vec3_exports.dot(lookAtDirection, ForwardVector);
      const x = vec3_exports.dot(lookAtDirection, RightVector);
      const yaw = Math.atan2(x, z) * Rad2Deg;
      const xz = Math.sqrt(x * x + z * z);
      const y = vec3_exports.dot(lookAtDirection, UpVector);
      let pitch = Math.atan2(-y, xz) * Rad2Deg;
      if (pitch > 0) {
        pitch = this._rangeMap(this._lookAt.verticalDown, pitch);
      } else {
        pitch = -this._rangeMap(this._lookAt.verticalUp, -pitch);
      }
      if (this.bones.leftEye) {
        let yawLeft = yaw;
        if (yawLeft > 0) {
          yawLeft = this._rangeMap(this._lookAt.horizontalInner, yawLeft);
        } else {
          yawLeft = -this._rangeMap(this._lookAt.horizontalOuter, -yawLeft);
        }
        const eyeRotation = quat_exports.fromEuler(this._tempQuatA, pitch, yawLeft, 0);
        this.bones.leftEye.setRotationLocal(quat_exports.multiply(eyeRotation, this.restPose.leftEye, eyeRotation));
      }
      if (this.bones.rightEye) {
        let yawRight = yaw;
        if (yawRight > 0) {
          yawRight = this._rangeMap(this._lookAt.horizontalOuter, yawRight);
        } else {
          yawRight = -this._rangeMap(this._lookAt.horizontalInner, -yawRight);
        }
        const eyeRotation = quat_exports.fromEuler(this._tempQuatA, pitch, yawRight, 0);
        this.bones.rightEye.setRotationLocal(quat_exports.multiply(eyeRotation, this.restPose.rightEye, eyeRotation));
      }
    }
    _resolveConstraints() {
      for (const nodeConstraint of this._nodeConstraints) {
        this._resolveConstraint(nodeConstraint);
      }
    }
    _resolveConstraint(nodeConstraint) {
      const dstRestQuat = nodeConstraint.destinationRestLocalRotation;
      const srcRestQuatInv = nodeConstraint.sourceRestLocalRotationInv;
      const targetQuat = quat_exports.identity(this._tempQuatA);
      switch (nodeConstraint.type) {
        case "roll":
          {
            const deltaSrcQuat = quat_exports.multiply(this._tempQuatA, srcRestQuatInv, nodeConstraint.source.rotationLocal);
            const deltaSrcQuatInParent = quat_exports.multiply(this._tempQuatA, nodeConstraint.sourceRestLocalRotation, deltaSrcQuat);
            quat_exports.mul(deltaSrcQuatInParent, deltaSrcQuatInParent, srcRestQuatInv);
            const dstRestQuatInv = quat_exports.invert(this._tempQuatB, dstRestQuat);
            const deltaSrcQuatInDst = quat_exports.multiply(this._tempQuatB, dstRestQuatInv, deltaSrcQuatInParent);
            quat_exports.multiply(deltaSrcQuatInDst, deltaSrcQuatInDst, dstRestQuat);
            const toVec = vec3_exports.transformQuat(this._tempV3A, nodeConstraint.axis, deltaSrcQuatInDst);
            const fromToQuat = quat_exports.rotationTo(this._tempQuatA, nodeConstraint.axis, toVec);
            quat_exports.mul(targetQuat, dstRestQuat, quat_exports.invert(this._tempQuat, fromToQuat));
            quat_exports.mul(targetQuat, targetQuat, deltaSrcQuatInDst);
          }
          break;
        case "aim":
          {
            const dstParentWorldQuat = nodeConstraint.destination.parent.rotationWorld;
            const fromVec = vec3_exports.transformQuat(this._tempV3A, nodeConstraint.axis, dstRestQuat);
            vec3_exports.transformQuat(fromVec, fromVec, dstParentWorldQuat);
            const toVec = nodeConstraint.source.getTranslationWorld(this._tempV3B);
            vec3_exports.sub(toVec, toVec, nodeConstraint.destination.getTranslationWorld(this._tempV3));
            vec3_exports.normalize(toVec, toVec);
            const fromToQuat = quat_exports.rotationTo(this._tempQuatA, fromVec, toVec);
            quat_exports.mul(targetQuat, quat_exports.invert(this._tempQuat, dstParentWorldQuat), fromToQuat);
            quat_exports.mul(targetQuat, targetQuat, dstParentWorldQuat);
            quat_exports.mul(targetQuat, targetQuat, dstRestQuat);
          }
          break;
        case "rotation":
          {
            const srcDeltaQuat = quat_exports.mul(targetQuat, srcRestQuatInv, nodeConstraint.source.rotationLocal);
            quat_exports.mul(targetQuat, dstRestQuat, srcDeltaQuat);
          }
          break;
      }
      quat_exports.slerp(targetQuat, dstRestQuat, targetQuat, nodeConstraint.weight);
      nodeConstraint.destination.rotationLocal = targetQuat;
    }
    _updateSpringBones(dt) {
      this._sphereColliders.forEach(({ object, shape, cache }) => {
        const offset2 = vec3_exports.copy(cache.head, shape.offset);
        object.transformVectorWorld(offset2);
        vec3_exports.add(cache.head, object.getPositionWorld(this._tempV3), offset2);
      });
      this._capsuleColliders.forEach(({ object, shape, cache }) => {
        const shapeCenter = object.getPositionWorld(this._tempV3A);
        const headOffset = vec3_exports.copy(cache.head, shape.offset);
        object.transformVectorWorld(headOffset);
        vec3_exports.add(cache.head, shapeCenter, headOffset);
        const tailOffset = vec3_exports.copy(cache.tail, shape.tail);
        object.transformVectorWorld(tailOffset);
        vec3_exports.add(cache.tail, shapeCenter, tailOffset);
      });
      this._springChains.forEach((springChain) => {
        for (let i = 0; i < springChain.joints.length - 1; ++i) {
          const joint = springChain.joints[i];
          if (!joint.state)
            continue;
          const parentWorldRotation = joint.node.parent ? joint.node.parent.getRotationWorld(this._tempQuat) : this._identityQuat;
          const inertia = this._inertia;
          if (springChain.center) {
            vec3_exports.sub(inertia, joint.state.currentTailCenter, joint.state.prevTailCenter);
            springChain.center.transformVectorWorld(inertia);
          } else {
            vec3_exports.sub(inertia, joint.state.currentTail, joint.state.prevTail);
          }
          vec3_exports.scale(inertia, inertia, 1 - joint.dragForce);
          const stiffness = vec3_exports.copy(this._stiffness, joint.state.boneAxis);
          vec3_exports.transformQuat(stiffness, stiffness, joint.state.initialLocalRotation);
          vec3_exports.transformQuat(stiffness, stiffness, parentWorldRotation);
          vec3_exports.scale(stiffness, stiffness, dt * joint.stiffness);
          const external = vec3_exports.scale(this._external, joint.gravityDir, dt * joint.gravityPower);
          const nextTail = vec3_exports.copy(this._tempV3A, joint.state.currentTail);
          vec3_exports.add(nextTail, nextTail, inertia);
          vec3_exports.add(nextTail, nextTail, stiffness);
          vec3_exports.add(nextTail, nextTail, external);
          const worldPosition = joint.node.getPositionWorld(this._tempV3B);
          vec3_exports.sub(nextTail, nextTail, worldPosition);
          vec3_exports.normalize(nextTail, nextTail);
          vec3_exports.scaleAndAdd(nextTail, worldPosition, nextTail, joint.state.boneLength);
          for (const { shape, cache } of springChain.sphereColliders) {
            let tailToShape = this._tailToShape;
            const sphereCenter = cache.head;
            tailToShape = vec3_exports.sub(tailToShape, nextTail, sphereCenter);
            const radius = shape.radius + joint.hitRadius;
            const dist3 = vec3_exports.length(tailToShape) - radius;
            if (dist3 < 0) {
              vec3_exports.normalize(tailToShape, tailToShape);
              vec3_exports.scaleAndAdd(nextTail, nextTail, tailToShape, -dist3);
              vec3_exports.sub(nextTail, nextTail, worldPosition);
              vec3_exports.normalize(nextTail, nextTail);
              vec3_exports.scaleAndAdd(nextTail, worldPosition, nextTail, joint.state.boneLength);
            }
          }
          for (const { shape, cache } of springChain.capsuleColliders) {
            let tailToShape = this._tailToShape;
            const head = cache.head;
            const tail = cache.tail;
            tailToShape = vec3_exports.sub(tailToShape, nextTail, head);
            const headToTail = vec3_exports.sub(this._headToTail, tail, head);
            const dot5 = vec3_exports.dot(headToTail, tailToShape);
            if (vec3_exports.squaredLength(headToTail) <= dot5) {
              vec3_exports.sub(tailToShape, nextTail, tail);
            } else if (dot5 > 0) {
              vec3_exports.scale(headToTail, headToTail, dot5 / vec3_exports.squaredLength(headToTail));
              vec3_exports.sub(tailToShape, tailToShape, headToTail);
            }
            const radius = shape.radius + joint.hitRadius;
            const dist3 = vec3_exports.length(tailToShape) - radius;
            if (dist3 < 0) {
              vec3_exports.normalize(tailToShape, tailToShape);
              vec3_exports.scaleAndAdd(nextTail, nextTail, tailToShape, -dist3);
              vec3_exports.sub(nextTail, nextTail, worldPosition);
              vec3_exports.normalize(nextTail, nextTail);
              vec3_exports.scaleAndAdd(nextTail, worldPosition, nextTail, joint.state.boneLength);
            }
          }
          vec3_exports.copy(joint.state.prevTail, joint.state.currentTail);
          vec3_exports.copy(joint.state.currentTail, nextTail);
          if (springChain.center) {
            vec3_exports.copy(joint.state.prevTailCenter, joint.state.currentTailCenter);
            vec3_exports.copy(joint.state.currentTailCenter, nextTail);
            springChain.center.transformPointInverseWorld(joint.state.currentTailCenter);
          }
          joint.node.parent.transformPointInverseWorld(nextTail);
          const nextTailDualQuat = quat2_exports.fromTranslation(this._tempQuat2, nextTail);
          quat2_exports.multiply(nextTailDualQuat, joint.state.initialLocalTransformInvert, nextTailDualQuat);
          quat2_exports.getTranslation(nextTail, nextTailDualQuat);
          vec3_exports.normalize(nextTail, nextTail);
          const jointRotation = quat_exports.rotationTo(this._tempQuatA, joint.state.boneAxis, nextTail);
          joint.node.setRotationLocal(quat_exports.mul(this._tempQuatA, joint.state.initialLocalRotation, jointRotation));
        }
      });
    }
    /**
     * @param firstPerson Whether the model should render for first person or third person views
     */
    set firstPerson(firstPerson) {
      this._firstPersonAnnotations.forEach((annotation) => {
        const visible = firstPerson == annotation.firstPerson || firstPerson != annotation.thirdPerson;
        annotation.node.getComponents("mesh").forEach((mesh) => {
          mesh.active = visible;
        });
      });
    }
  };
  __publicField(Vrm, "TypeName", "vrm");
  __decorate16([
    property.string()
  ], Vrm.prototype, "src", void 0);
  __decorate16([
    property.object()
  ], Vrm.prototype, "lookAtTarget", void 0);

  // node_modules/@wonderlandengine/components/dist/wasd-controls.js
  var __decorate17 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var _direction = new Float32Array(3);
  var _tempDualQuat = new Float32Array(8);
  var WasdControlsComponent = class extends Component3 {
    /** Movement speed in m/s. */
    speed;
    /** Flag for only moving the object on the global x & z planes */
    lockY;
    /** Object of which the orientation is used to determine forward direction */
    headObject;
    right = false;
    down = false;
    left = false;
    up = false;
    start() {
      this.headObject = this.headObject || this.object;
    }
    onActivate() {
      window.addEventListener("keydown", this.press);
      window.addEventListener("keyup", this.release);
    }
    onDeactivate() {
      window.removeEventListener("keydown", this.press);
      window.removeEventListener("keyup", this.release);
    }
    update() {
      vec3_exports.zero(_direction);
      if (this.up)
        _direction[2] -= 1;
      if (this.down)
        _direction[2] += 1;
      if (this.left)
        _direction[0] -= 1;
      if (this.right)
        _direction[0] += 1;
      vec3_exports.normalize(_direction, _direction);
      _direction[0] *= this.speed;
      _direction[2] *= this.speed;
      vec3_exports.transformQuat(_direction, _direction, this.headObject.getTransformWorld(_tempDualQuat));
      if (this.lockY) {
        _direction[1] = 0;
        vec3_exports.normalize(_direction, _direction);
        vec3_exports.scale(_direction, _direction, this.speed);
      }
      this.object.translateLocal(_direction);
    }
    press = (e) => {
      this.handleKey(e, true);
    };
    release = (e) => {
      this.handleKey(e, false);
    };
    handleKey(e, b) {
      if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "KeyZ") {
        this.up = b;
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        this.right = b;
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        this.down = b;
      } else if (e.code === "ArrowLeft" || e.code === "KeyA" || e.code === "KeyQ") {
        this.left = b;
      }
    }
  };
  __publicField(WasdControlsComponent, "TypeName", "wasd-controls");
  __decorate17([
    property.float(0.1)
  ], WasdControlsComponent.prototype, "speed", void 0);
  __decorate17([
    property.bool(false)
  ], WasdControlsComponent.prototype, "lockY", void 0);
  __decorate17([
    property.object()
  ], WasdControlsComponent.prototype, "headObject", void 0);

  // node_modules/@wonderlandengine/components/dist/input-profile.js
  var __decorate18 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var _tempVec = vec3_exports.create();
  var _tempQuat = quat_exports.create();
  var _tempRotation1 = new Float32Array(4);
  var _tempRotation2 = new Float32Array(4);
  var minTemp = new Float32Array(3);
  var maxTemp = new Float32Array(3);
  var hands = ["left", "right"];
  var _InputProfile = class extends Component3 {
    _gamepadObjects = {};
    _controllerModel = null;
    _defaultControllerComponents;
    _handedness;
    _profileJSON = null;
    _buttons = [];
    _axes = [];
    /**
     * The XR gamepad associated with the current input source.
     */
    gamepad;
    /**
     * A reference to the emitter which triggered on model lodaed event.
     */
    onModelLoaded = new Emitter();
    /**
     * Returns url of input profile json file
     */
    url;
    /**
     * A set of components to filter during component retrieval.
     */
    toFilter = /* @__PURE__ */ new Set(["vr-mode-active-mode-switch"]);
    /**
     * The index representing the handedness of the controller (0 for left, 1 for right).
     */
    handedness = 0;
    /**
     * The base path where XR input profiles are stored.
     */
    defaultBasePath;
    /**
     * An optional folder path for loading custom XR input profiles.
     */
    customBasePath;
    /**
     * The default 3D controller model used when a custom model fails to load.
     */
    defaultController;
    /**
     * The object which has HandTracking component added to it.
     */
    trackedHand;
    /**
     * If true, the input profile will be mapped to the default controller, and no dynamic 3D model of controller will be loaded.
     */
    mapToDefaultController;
    /**
     * If true, adds a VR mode switch component to the loaded controller model.
     */
    addVrModeSwitch;
    onActivate() {
      this._handedness = hands[this.handedness];
      const defaultHandName = "Hand" + this._handedness.charAt(0).toUpperCase() + this._handedness.slice(1);
      this.trackedHand = this.trackedHand ?? this.object.parent?.findByNameRecursive(defaultHandName)[0];
      this.defaultController = this.defaultController || this.object.children[0];
      this._defaultControllerComponents = this._getComponents(this.defaultController);
      this.engine.onXRSessionStart.add(() => {
        this.engine.xr?.session.addEventListener("inputsourceschange", this._onInputSourcesChange);
      });
    }
    onDeactivate() {
      this.engine.xr?.session?.removeEventListener("inputsourceschange", this._onInputSourcesChange);
    }
    /**
     * Sets newly loaded controllers for the HandTracking component to proper switching.
     * @param controllerObject The controller object.
     * @hidden
     */
    _setHandTrackingControllers(controllerObject) {
      const handtrackingComponent = this.trackedHand.getComponent(HandTracking);
      if (!handtrackingComponent)
        return;
      handtrackingComponent.controllerToDeactivate = controllerObject;
    }
    /**
     * Retrieves all components from the specified object and its children.
     * @param obj The object to retrieve components from.
     * @return An array of components.
     * @hidden
     */
    _getComponents(obj) {
      const components = [];
      if (obj == null)
        return components;
      const stack = [obj];
      while (stack.length > 0) {
        const currentObj = stack.pop();
        const comps = currentObj.getComponents().filter((c) => !this.toFilter.has(c.type));
        components.push(...comps);
        const children = currentObj.children;
        for (let i = children.length - 1; i >= 0; --i) {
          stack.push(children[i]);
        }
      }
      return components;
    }
    /**
     * Activates or deactivates components based on the specified boolean value.
     * @param active If true, components are set to active; otherwise, they are set to inactive.
     * @hidden
     */
    _setComponentsActive(active) {
      const comps = this._defaultControllerComponents;
      if (comps == void 0)
        return;
      for (let i = 0; i < comps.length; ++i) {
        comps[i].active = active;
      }
    }
    /**
     * Event handler triggered when XR input sources change.
     * Detects new XR input sources and initiates the loading of input profiles.
     * @param event The XR input source change event.
     * @hidden
     */
    _onInputSourcesChange = (event) => {
      if (this._isModelLoaded() && !this.mapToDefaultController) {
        this._setComponentsActive(false);
      }
      event.added.forEach((xrInputSource) => {
        if (xrInputSource.hand != null)
          return;
        if (this._handedness != xrInputSource.handedness)
          return;
        this.gamepad = xrInputSource.gamepad;
        const profile = this.customBasePath !== "" ? this.customBasePath : this.defaultBasePath + xrInputSource.profiles[0];
        this.url = profile + "/profile.json";
        this._profileJSON = _InputProfile.Cache.get(this.url) ?? null;
        if (this._profileJSON != null)
          return;
        fetch(this.url).then((res) => res.json()).then((out) => {
          this._profileJSON = out;
          _InputProfile.Cache.set(this.url, this._profileJSON);
          if (!this._isModelLoaded())
            this._loadAndMapGamepad(profile);
        }).catch((e) => {
          console.error(`Failed to load profile from ${this.url}. Reason:`, e);
        });
      });
    };
    /**
     * Checks if the 3D controller model is loaded.
     * @return True if the model is loaded; otherwise, false.
     * @hidden
     */
    _isModelLoaded() {
      return this._controllerModel !== null;
    }
    /**
     * Loads the 3D controller model and caches the mapping to the gamepad.
     * @param profile The path to the input profile.
     * @hidden
     */
    async _loadAndMapGamepad(profile) {
      const assetPath = profile + "/" + this._handedness + ".glb";
      this._controllerModel = this.defaultController;
      if (!this.mapToDefaultController) {
        try {
          this._controllerModel = await this.engine.scene.append(assetPath);
        } catch (e) {
          console.error(`Failed to load i-p controller model. Reason:`, e, `Continuing with ${this._handedness} default controller.`);
          this._setComponentsActive(true);
        }
        this._controllerModel.parent = this.object;
        this._controllerModel.setPositionLocal([0, 0, 0]);
        this._setComponentsActive(false);
        if (this.addVrModeSwitch)
          this._controllerModel.addComponent(VrModeActiveSwitch);
        this.onModelLoaded.notify();
      }
      this._cacheGamepadObjectsFromProfile(this._profileJSON, this._controllerModel);
      this._setHandTrackingControllers(this._controllerModel);
      this.update = () => this._mapGamepadInput();
    }
    /**
     * Caches gamepad objects (buttons, axes) from the loaded input profile.
     * @hidden
     */
    _cacheGamepadObjectsFromProfile(profile, obj) {
      const components = profile.layouts[this._handedness].components;
      if (!components)
        return;
      this._buttons = [];
      this._axes = [];
      for (const i in components) {
        const visualResponses = components[i].visualResponses;
        if (components[i].rootNodeName === "menu")
          continue;
        for (const j in visualResponses) {
          const visualResponse = visualResponses[j];
          const valueNode = visualResponse.valueNodeName;
          const minNode = visualResponse.minNodeName;
          const maxNode = visualResponse.maxNodeName;
          this._gamepadObjects[valueNode] = obj.findByNameRecursive(valueNode)[0];
          this._gamepadObjects[minNode] = obj.findByNameRecursive(minNode)[0];
          this._gamepadObjects[maxNode] = obj.findByNameRecursive(maxNode)[0];
          const prop = visualResponses[j].componentProperty;
          const response = {
            target: this._gamepadObjects[valueNode],
            min: this._gamepadObjects[minNode],
            max: this._gamepadObjects[maxNode],
            id: components[i].gamepadIndices[prop]
            // Assign a unique ID
          };
          switch (prop) {
            case "button":
              this._buttons.push(response);
              break;
            case "xAxis":
            case "yAxis":
              this._axes.push(response);
              break;
          }
        }
      }
    }
    /**
     * Assigns a transformed position and rotation to the target based on minimum and maximum values and a normalized input value.
     * @param target The target object to be transformed.
     * @param min The minimum object providing transformation limits.
     * @param max The maximum object providing transformation limits.
     * @param value The normalized input value.
     * @hidden
     */
    _assignTransform(target, min3, max3, value) {
      vec3_exports.lerp(_tempVec, min3.getPositionWorld(minTemp), max3.getPositionWorld(maxTemp), value);
      target.setPositionWorld(_tempVec);
      quat_exports.lerp(_tempQuat, min3.getRotationWorld(_tempRotation1), max3.getRotationWorld(_tempRotation2), value);
      quat_exports.normalize(_tempQuat, _tempQuat);
      target.setRotationWorld(_tempQuat);
    }
    /**
     * Maps input values (buttons, axes) to the 3D controller model.
     * @hidden
     */
    _mapGamepadInput() {
      for (const button of this._buttons) {
        const buttonValue = this.gamepad.buttons[button.id].value;
        this._assignTransform(button.target, button.min, button.max, buttonValue);
      }
      for (const axis2 of this._axes) {
        const axisValue = this.gamepad.axes[axis2.id];
        const normalizedAxisValue = (axisValue + 1) / 2;
        this._assignTransform(axis2.target, axis2.min, axis2.max, normalizedAxisValue);
      }
    }
  };
  var InputProfile = _InputProfile;
  __publicField(InputProfile, "TypeName", "input-profile");
  /**
   * A cache to store loaded profiles for reuse.
   */
  __publicField(InputProfile, "Cache", /* @__PURE__ */ new Map());
  __decorate18([
    property.enum(hands, 0)
  ], InputProfile.prototype, "handedness", void 0);
  __decorate18([
    property.string("https://cdn.jsdelivr.net/npm/@webxr-input-profiles/assets@latest/dist/profiles/")
  ], InputProfile.prototype, "defaultBasePath", void 0);
  __decorate18([
    property.string()
  ], InputProfile.prototype, "customBasePath", void 0);
  __decorate18([
    property.object()
  ], InputProfile.prototype, "defaultController", void 0);
  __decorate18([
    property.object()
  ], InputProfile.prototype, "trackedHand", void 0);
  __decorate18([
    property.bool(false)
  ], InputProfile.prototype, "mapToDefaultController", void 0);
  __decorate18([
    property.bool(true)
  ], InputProfile.prototype, "addVrModeSwitch", void 0);

  // node_modules/@wonderlandengine/components/dist/orbital-camera.js
  var __decorate19 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var preventDefault2 = (e) => {
    e.preventDefault();
  };
  var tempVec5 = [0, 0, 0];
  var tempquat = quat_exports.create();
  var tempquat2 = quat_exports.create();
  var tempVec33 = vec3_exports.create();
  var OrbitalCamera = class extends Component3 {
    mouseButtonIndex = 0;
    radial = 5;
    minElevation = 0;
    maxElevation = 89.99;
    minZoom = 0.01;
    maxZoom = 10;
    xSensitivity = 0.5;
    ySensitivity = 0.5;
    zoomSensitivity = 0.02;
    damping = 0.9;
    target = null;
    _mouseDown = false;
    _origin = vec3_exports.create();
    _originCache = vec3_exports.create();
    _azimuth = 0;
    _polar = 45;
    _initialPinchDistance = 0;
    _touchStartX = 0;
    _touchStartY = 0;
    _azimuthSpeed = 0;
    _polarSpeed = 0;
    init() {
      if (this.target) {
        this.target.getPositionWorld(this._origin);
      } else {
        this.object.getPositionWorld(this._origin);
      }
    }
    start() {
      this._polar = Math.min(this.maxElevation, Math.max(this.minElevation, this._polar));
      this._updateCamera();
    }
    onActivate() {
      const canvas2 = this.engine.canvas;
      if (this.mouseButtonIndex === 2) {
        canvas2.addEventListener("contextmenu", preventDefault2, { passive: false });
      }
      canvas2.addEventListener("mousedown", this._onMouseDown);
      canvas2.addEventListener("wheel", this._onMouseScroll, { passive: false });
      canvas2.addEventListener("touchstart", this._onTouchStart, { passive: false });
      canvas2.addEventListener("touchmove", this._onTouchMove, { passive: false });
      canvas2.addEventListener("touchend", this._onTouchEnd);
    }
    onDeactivate() {
      const canvas2 = this.engine.canvas;
      if (this.mouseButtonIndex === 2) {
        canvas2.removeEventListener("contextmenu", preventDefault2);
      }
      canvas2.removeEventListener("mousemove", this._onMouseMove);
      canvas2.removeEventListener("mousedown", this._onMouseDown);
      canvas2.removeEventListener("wheel", this._onMouseScroll);
      canvas2.removeEventListener("touchstart", this._onTouchStart);
      canvas2.removeEventListener("touchmove", this._onTouchMove);
      canvas2.removeEventListener("touchend", this._onTouchEnd);
      this._mouseDown = false;
      this._initialPinchDistance = 0;
      this._touchStartX = 0;
      this._touchStartY = 0;
      this._azimuthSpeed = 0;
      this._polarSpeed = 0;
    }
    update() {
      if (this.target) {
        this.target.getPositionWorld(this._origin);
      }
      this._azimuthSpeed *= this.damping;
      this._polarSpeed *= this.damping;
      if (Math.abs(this._azimuthSpeed) < 0.01)
        this._azimuthSpeed = 0;
      if (Math.abs(this._polarSpeed) < 0.01)
        this._polarSpeed = 0;
      this._azimuth += this._azimuthSpeed;
      this._polar += this._polarSpeed;
      this._polar = Math.min(this.maxElevation, Math.max(this.minElevation, this._polar));
      if (this._azimuthSpeed !== 0 || this._polarSpeed !== 0 || vec3_exports.equals(this._origin, this._originCache) === false) {
        this._updateCamera();
        vec3_exports.copy(this._originCache, this._origin);
      }
    }
    /**
     * Get the closest position to the given position on the orbit sphere of the camera.
     * This can be used to get a position and rotation to transition to.
     *
     * You pass this a position object. The method calculates the closest positition and updates the position parameter.
     * It also sets the rotation parameter to reflect the rotate the camera will have when it is on the orbit sphere,
     * pointing towards the center.
     * @param position the position to get the closest position to
     * @param rotation the rotation to get the closest position to
     */
    getClosestPosition(position, rotation) {
      this.object.getRotationWorld(tempquat);
      this.object.lookAt(this._origin);
      this.object.getRotationWorld(tempquat2);
      if (quat_exports.dot(tempquat, tempquat2) < 0) {
        quat_exports.scale(tempquat2, tempquat2, -1);
      }
      this.object.setRotationWorld(tempquat);
      const directionToCamera = vec3_exports.create();
      vec3_exports.subtract(directionToCamera, position, this._origin);
      vec3_exports.normalize(directionToCamera, directionToCamera);
      const nearestPointOnSphere = vec3_exports.create();
      vec3_exports.scale(nearestPointOnSphere, directionToCamera, this.radial);
      vec3_exports.add(nearestPointOnSphere, nearestPointOnSphere, this._origin);
      vec3_exports.copy(position, nearestPointOnSphere);
      quat_exports.copy(rotation, tempquat2);
    }
    /**
     * Set the camera position based on the given position and calculate the rotation.
     * @param cameraPosition the position to set the camera to
     */
    setPosition(cameraPosition) {
      const centerOfOrbit = this._origin;
      vec3_exports.subtract(tempVec33, cameraPosition, centerOfOrbit);
      vec3_exports.normalize(tempVec33, tempVec33);
      const azimuth = Math.atan2(tempVec33[0], tempVec33[2]);
      const polar = Math.acos(tempVec33[1]);
      const azimuthDeg = rad2deg(azimuth);
      const polarDeg = 90 - rad2deg(polar);
      this._azimuth = azimuthDeg;
      this._polar = polarDeg;
    }
    /**
     * Update the camera position based on the current azimuth,
     * polar and radial values
     */
    _updateCamera() {
      const azimuthInRadians = deg2rad(this._azimuth);
      const polarInRadians = deg2rad(this._polar);
      tempVec5[0] = this.radial * Math.sin(azimuthInRadians) * Math.cos(polarInRadians);
      tempVec5[1] = this.radial * Math.sin(polarInRadians);
      tempVec5[2] = this.radial * Math.cos(azimuthInRadians) * Math.cos(polarInRadians);
      this.object.setPositionWorld(tempVec5);
      this.object.translateWorld(this._origin);
      this.object.lookAt(this._origin);
    }
    /* Mouse Event Handlers */
    _onMouseDown = (e) => {
      window.addEventListener("mouseup", this._onMouseUp);
      window.addEventListener("mousemove", this._onMouseMove);
      if (e.button === this.mouseButtonIndex) {
        this._mouseDown = true;
        document.body.style.cursor = "grabbing";
        if (e.button === 1) {
          e.preventDefault();
          return false;
        }
      }
    };
    _onMouseUp = (e) => {
      window.removeEventListener("mouseup", this._onMouseUp);
      window.removeEventListener("mousemove", this._onMouseMove);
      if (e.button === this.mouseButtonIndex) {
        this._mouseDown = false;
        document.body.style.cursor = "initial";
      }
    };
    _onMouseMove = (e) => {
      if (this.active && this._mouseDown) {
        if (this.active && this._mouseDown) {
          this._azimuthSpeed = -(e.movementX * this.xSensitivity);
          this._polarSpeed = e.movementY * this.ySensitivity;
        }
      }
    };
    _onMouseScroll = (e) => {
      e.preventDefault();
      this.radial *= 1 - e.deltaY * this.zoomSensitivity * -1e-3;
      this.radial = Math.min(this.maxZoom, Math.max(this.minZoom, this.radial));
      this._updateCamera();
    };
    /* Touch event handlers */
    _onTouchStart = (e) => {
      if (e.touches.length === 1) {
        e.preventDefault();
        this._touchStartX = e.touches[0].clientX;
        this._touchStartY = e.touches[0].clientY;
        this._mouseDown = true;
      } else if (e.touches.length === 2) {
        this._initialPinchDistance = this._getDistanceBetweenTouches(e.touches);
        e.preventDefault();
      }
    };
    _onTouchMove = (e) => {
      if (!this.active || !this._mouseDown) {
        return;
      }
      e.preventDefault();
      if (e.touches.length === 1) {
        const deltaX = e.touches[0].clientX - this._touchStartX;
        const deltaY = e.touches[0].clientY - this._touchStartY;
        this._azimuthSpeed = -(deltaX * this.xSensitivity);
        this._polarSpeed = deltaY * this.ySensitivity;
        this._touchStartX = e.touches[0].clientX;
        this._touchStartY = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        const currentPinchDistance = this._getDistanceBetweenTouches(e.touches);
        const pinchScale = this._initialPinchDistance / currentPinchDistance;
        this.radial *= pinchScale;
        this.radial = Math.min(this.maxZoom, Math.max(this.minZoom, this.radial));
        this._updateCamera();
        this._initialPinchDistance = currentPinchDistance;
      }
    };
    _onTouchEnd = (e) => {
      if (e.touches.length < 2) {
        this._mouseDown = false;
      }
      if (e.touches.length === 1) {
        this._touchStartX = e.touches[0].clientX;
        this._touchStartY = e.touches[0].clientY;
      }
    };
    /**
     * Helper function to calculate the distance between two touch points
     * @param touches list of touch points
     * @returns distance between the two touch points
     */
    _getDistanceBetweenTouches(touches) {
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.sqrt(dx * dx + dy * dy);
    }
  };
  __publicField(OrbitalCamera, "TypeName", "orbital-camera");
  __decorate19([
    property.int()
  ], OrbitalCamera.prototype, "mouseButtonIndex", void 0);
  __decorate19([
    property.float(5)
  ], OrbitalCamera.prototype, "radial", void 0);
  __decorate19([
    property.float()
  ], OrbitalCamera.prototype, "minElevation", void 0);
  __decorate19([
    property.float(89.99)
  ], OrbitalCamera.prototype, "maxElevation", void 0);
  __decorate19([
    property.float()
  ], OrbitalCamera.prototype, "minZoom", void 0);
  __decorate19([
    property.float(10)
  ], OrbitalCamera.prototype, "maxZoom", void 0);
  __decorate19([
    property.float(0.5)
  ], OrbitalCamera.prototype, "xSensitivity", void 0);
  __decorate19([
    property.float(0.5)
  ], OrbitalCamera.prototype, "ySensitivity", void 0);
  __decorate19([
    property.float(0.02)
  ], OrbitalCamera.prototype, "zoomSensitivity", void 0);
  __decorate19([
    property.float(0.9)
  ], OrbitalCamera.prototype, "damping", void 0);
  __decorate19([
    property.object()
  ], OrbitalCamera.prototype, "target", void 0);

  // node_modules/@wonderlandengine/interaction/dist/index.js
  var dist_exports2 = {};
  __export(dist_exports2, {
    ActiveCamera: () => ActiveCamera,
    DefaultInteractorInput: () => DefaultInteractorInput,
    DefaultPlayerControllerInput: () => DefaultPlayerControllerInput,
    GrabPoint: () => GrabPoint,
    GrabSearchMode: () => GrabSearchMode,
    GrabSearchModeNames: () => GrabSearchModeNames,
    GrabSnapMode: () => GrabSnapMode,
    GrabSnapModeNames: () => GrabSnapModeNames,
    GrabTransformType: () => GrabTransformType,
    Grabbable: () => Grabbable,
    HistoryTracker: () => HistoryTracker,
    Interactor: () => Interactor,
    InteractorInputTypename: () => InteractorInputTypename,
    InteractorVisualState: () => InteractorVisualState,
    InteractorVisualStateNames: () => InteractorVisualStateNames,
    PivotAxis: () => PivotAxis,
    PivotAxisNames: () => PivotAxisNames,
    PlayerController: () => PlayerController,
    PlayerControllerInputTypename: () => PlayerControllerInputTypename,
    RotationConstraint: () => RotationConstraint,
    RotationType: () => RotationType,
    RotationTypeNames: () => RotationTypeNames,
    TranslationConstraint: () => TranslationConstraint,
    XRButton: () => XRButton,
    XRButtonNames: () => XRButtonNames,
    componentError: () => componentError,
    computeRelativeTransform: () => computeRelativeTransform,
    enumStringKeys: () => enumStringKeys,
    isPointEqual: () => isPointEqual,
    radiusHierarchy: () => radiusHierarchy,
    setComponentsActive: () => setComponentsActive,
    toDegree: () => toDegree,
    toRad: () => toRad
  });

  // node_modules/@wonderlandengine/interaction/dist/utils/math.js
  function toRad(degrees) {
    return degrees * Math.PI / 180;
  }
  function toDegree(radians) {
    return radians * 180 / Math.PI;
  }
  function isPointEqual(a, b, epsilon) {
    return Math.abs(a[0] - b[0]) < epsilon && Math.abs(a[1] - b[1]) < epsilon && Math.abs(a[2] - b[2]) < epsilon;
  }
  var computeRelativeTransform = function() {
    const _rotationA = quat_exports.create();
    const _rotationB = quat_exports.create();
    const _pointA = vec3_exports.create();
    const _pointB = vec3_exports.create();
    return function(out, source, target) {
      const handToLocal = quat2_exports.getReal(_rotationA, target);
      quat_exports.invert(handToLocal, handToLocal);
      const rot = quat2_exports.getReal(_rotationB, source);
      quat_exports.multiply(rot, handToLocal, rot);
      quat_exports.normalize(rot, rot);
      const position = quat2_exports.getTranslation(_pointA, source);
      const handPosition = quat2_exports.getTranslation(_pointB, target);
      vec3_exports.sub(position, position, handPosition);
      vec3_exports.transformQuat(position, position, handToLocal);
      return quat2_exports.fromRotationTranslation(out, rot, position);
    };
  }();

  // node_modules/@wonderlandengine/interaction/dist/internal-constants.js
  var StaticStack = class {
    _data;
    _views;
    _sentinel = 0;
    constructor(componentCount, maxCount = 8) {
      this._data = new Float32Array(maxCount * componentCount);
      this._views = new Array(maxCount);
      const bytesPerElement = componentCount * Float32Array.BYTES_PER_ELEMENT;
      for (let i = 0; i < maxCount; ++i) {
        this._views[i] = new Float32Array(this._data.buffer, i * bytesPerElement, componentCount);
      }
    }
    /** Acquire a element */
    get() {
      return this._views[this._sentinel++];
    }
    /** Release `count` elements */
    free(count = 1) {
      this._sentinel -= count;
    }
  };
  var TempVec3 = new StaticStack(3, 16);
  var TempQuat = new StaticStack(4);
  var TempDualQuat = new StaticStack(8);
  var TempMat4 = new StaticStack(16);

  // node_modules/@wonderlandengine/interaction/dist/constraints.js
  var __decorate20 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  function initializeBounds(min3, max3, outMin, outMax) {
    vec3_exports.set(outMin, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY);
    vec3_exports.set(outMax, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY);
    for (let i = 0; i < 3; ++i) {
      if (min3[i] > max3[i])
        continue;
      outMin[i] = min3[i];
      outMax[i] = max3[i];
    }
  }
  var TranslationConstraint = class extends Component3 {
    /**
     * Minimum allowed position, in **local space**.
     *
     * @note To disable constraint on an axis, use a value larger
     * than {@link max}. e.g.,
     *
     * ```ts
     * // Disable constraint for the x axis
     * constraint.min[0] = 1;
     * constraint.max[0] = -1;
     * ```
     */
    min;
    /**
     * Maximum allowed position, in **local space**.
     *
     * @note To disable constraint on an axis, use a value smaller
     * than {@link min}. e.g.,
     *
     * ```ts
     * // Disable constraint for the x axis
     * constraint.min[0] = 1;
     * constraint.max[0] = -1;
     * ```
     */
    max;
    /** @override */
    update() {
      const min3 = TempVec3.get();
      const max3 = TempVec3.get();
      initializeBounds(this.min, this.max, min3, max3);
      const pos = this.object.getPositionLocal(TempVec3.get());
      vec3_exports.min(pos, pos, max3);
      vec3_exports.max(pos, pos, min3);
      this.object.setPositionLocal(pos);
      TempVec3.free(3);
    }
  };
  __publicField(TranslationConstraint, "TypeName", "translation-constraint");
  __decorate20([
    property.vector3(1, 1, 1)
  ], TranslationConstraint.prototype, "min", void 0);
  __decorate20([
    property.vector3(-1, -1, -1)
  ], TranslationConstraint.prototype, "max", void 0);
  function getEulerFromQuat(out, q) {
    const [x, y, z, w] = q;
    const sinr_cosp = 2 * (w * x + y * z);
    const cosr_cosp = 1 - 2 * (x * x + y * y);
    const roll = Math.atan2(sinr_cosp, cosr_cosp);
    const sinp = 2 * (w * y - z * x);
    let pitch;
    if (Math.abs(sinp) >= 1) {
      pitch = Math.sign(sinp) * Math.PI / 2;
    } else {
      pitch = Math.asin(sinp);
    }
    const siny_cosp = 2 * (w * z + x * y);
    const cosy_cosp = 1 - 2 * (y * y + z * z);
    const yaw = Math.atan2(siny_cosp, cosy_cosp);
    out[0] = roll;
    out[1] = pitch;
    out[2] = yaw;
    return out;
  }
  var RotationConstraint = class extends Component3 {
    lockX = false;
    lockY = false;
    lockZ = false;
    /**
     * Minimum allowed rotation, in **degrees**, in **local space**.
     *
     * @note To disable constraint on an axis, use a value larger
     * than {@link max}. e.g.,
     *
     * ```ts
     * // Disable constraint for the x axis
     * constraint.min[0] = 1;
     * constraint.max[0] = -1;
     * ```
     */
    min;
    /**
     * Maximum allowed rotation, in **degrees**, in **local space**.
     *
     * @note To disable constraint on an axis, use a value larger
     * than {@link max}. e.g.,
     *
     * ```ts
     * // Disable constraint for the x axis
     * constraint.min[0] = 1;
     * constraint.max[0] = -1;
     * ```
     */
    max;
    _locked = [false, false, false];
    /** @override */
    onActivate() {
      this._locked[0] = this.lockX;
      this._locked[1] = this.lockY;
      this._locked[2] = this.lockZ;
    }
    /** @override */
    update() {
      const rot = this.object.getRotationLocal(quat_exports.create());
      const min3 = TempVec3.get();
      const max3 = TempVec3.get();
      initializeBounds(this.min, this.max, min3, max3);
      const angles = getEulerFromQuat(TempVec3.get(), rot);
      for (let i = 0; i < 3; ++i) {
        angles[i] = !this._locked[i] ? toDegree(angles[i]) : 0;
      }
      vec3_exports.min(angles, angles, max3);
      vec3_exports.max(angles, angles, min3);
      quat_exports.fromEuler(rot, angles[0], angles[1], angles[2]);
      this.object.setRotationLocal(rot);
      TempVec3.free(3);
    }
  };
  __publicField(RotationConstraint, "TypeName", "rotation-constraint");
  __decorate20([
    property.bool(false)
  ], RotationConstraint.prototype, "lockX", void 0);
  __decorate20([
    property.bool(false)
  ], RotationConstraint.prototype, "lockY", void 0);
  __decorate20([
    property.bool(false)
  ], RotationConstraint.prototype, "lockZ", void 0);
  __decorate20([
    property.vector3()
  ], RotationConstraint.prototype, "min", void 0);
  __decorate20([
    property.vector3()
  ], RotationConstraint.prototype, "max", void 0);

  // node_modules/@wonderlandengine/interaction/dist/history-tracker.js
  var StackSize = 4;
  var _vectorA = vec3_exports.create();
  var HistoryTracker = class {
    /* Private Attributes. */
    /** List of linear velocities.  */
    _linear = new Array(StackSize);
    /** List of angular velocities.  */
    _angular = new Array(StackSize);
    /** Current position in the ring buffer.  */
    _curr = -1;
    /** Previous world space position of the object. */
    _previousPosition = vec3_exports.create();
    /** Previous world space rotation of the object. */
    _previousRotation = quat_exports.create();
    constructor() {
      for (let i = 0; i < StackSize; ++i) {
        this._linear[i] = vec3_exports.create();
        this._angular[i] = vec3_exports.create();
      }
    }
    /**
     * Update the history with the given object.
     *
     * @param target The target object to update from.
     * @param delta The delta time.
     */
    update(target, delta) {
      this._curr = (this._curr + 1) % StackSize;
      const linearOutput = this._linear[this._curr];
      const angularOutput = this._angular[this._curr];
      this._updateLinear(linearOutput, target, delta);
      this._updateAngular(angularOutput, target, delta);
    }
    /**
     * Update the history with the given [XR pose](https://developer.mozilla.org/en-US/docs/Web/API/XRPose).
     *
     * @remarks
     * Use this when available, because the velocities from the XR Pose are more accurate.
     *
     * @param xrPose The XR pose.
     * @param target The object to get the velocity from, in case the XR pose doesn't expose any.
     * @param delta The delta time.
     */
    updateFromPose(xrPose, space, target, delta) {
      const velocity = xrPose.linearVelocity;
      const angular = xrPose.angularVelocity;
      this._curr = (this._curr + 1) % StackSize;
      const linearOutput = this._linear[this._curr];
      if (velocity) {
        linearOutput[0] = velocity.x;
        linearOutput[1] = velocity.y;
        linearOutput[2] = velocity.z;
        space.transformVectorWorld(linearOutput);
      } else {
        this._updateLinear(linearOutput, target, delta);
      }
      const angularOutput = this._angular[this._curr];
      if (angular) {
        angularOutput[0] = angular.x;
        angularOutput[1] = angular.y;
        angularOutput[2] = angular.z;
        space.transformVectorWorld(angularOutput);
      } else {
        this._updateAngular(angularOutput, target, delta);
      }
    }
    /**
     * Resets the history tracker.
     *
     * @remarks
     * This method needs a target because it resets the history based on
     * the position of the target.
     *
     * @param target The object that was tracked.
     */
    reset(target) {
      for (const v of this._linear) {
        vec3_exports.zero(v);
      }
      for (const v of this._angular) {
        vec3_exports.zero(v);
      }
      this._curr = -1;
      const position = target.getPositionWorld(_vectorA);
      vec3_exports.copy(this._previousPosition, position);
    }
    /**
     * Computes the linear velocity based on the current history.
     *
     * @remarks
     * This method isn't a simple getter and will perform computations,
     * Only use this once per frame or after the object is moved.
     *
     * @param out The output velocity.
     * @returns The `out` parameter.
     */
    velocity(out = vec3_exports.create()) {
      vec3_exports.zero(out);
      const count = this._linear.length;
      for (let i = 0; i < count; ++i) {
        vec3_exports.add(out, out, this._linear[i]);
      }
      vec3_exports.scale(out, out, 1 / count);
      return out;
    }
    /**
     * Computes the angular velocity based on the current history.
     *
     * @remarks
     * This method isn't a simple getter and will perform computations,
     * Only use once per frame or after the object is rotated.
     *
     * @param out The output angular velocity.
     * @returns vec3 The `out` parameter.
     */
    angular(out) {
      vec3_exports.zero(out);
      const count = this._angular.length;
      for (let i = 0; i < count; ++i) {
        vec3_exports.add(out, out, this._angular[i]);
      }
      vec3_exports.scale(out, out, 1 / count);
      return out;
    }
    _updateLinear(out, target, delta) {
      const position = target.getPositionWorld(_vectorA);
      vec3_exports.subtract(out, position, this._previousPosition);
      vec3_exports.scale(out, out, 1 / delta);
      vec3_exports.copy(this._previousPosition, position);
    }
    /** @ignore - Method not implemented */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _updateAngular(out, target, delta) {
    }
  };

  // node_modules/@wonderlandengine/interaction/dist/utils/wle.js
  var _vectorA2 = vec3_exports.create();
  var _boundingSphere = vec4_exports.create();
  function enumStringKeys(e) {
    return Object.keys(e).filter((v) => isNaN(v));
  }
  function joinBoundingSphere(out, other) {
    if (other[3] <= 1e-5) {
      return out;
    }
    if (other[3] <= 1e-5) {
      vec3_exports.copy(out, other);
      return out;
    }
    const thisToOther = vec3_exports.subtract(_vectorA2, other, out);
    const distSq = vec3_exports.dot(thisToOther, thisToOther);
    const thisRadius = out[3];
    const otherRadius = other[3];
    const radiusDiff = thisRadius - otherRadius;
    if (distSq <= radiusDiff * radiusDiff) {
      if (otherRadius > thisRadius) {
        vec4_exports.copy(out, other);
      }
      return out;
    }
    const dist3 = Math.sqrt(distSq);
    const newRadius = (dist3 + thisRadius + otherRadius) * 0.5;
    vec3_exports.scaleAndAdd(out, out, thisToOther, (newRadius - thisRadius) / dist3);
    out[3] = newRadius;
    return out;
  }
  function radiusHierarchyRec(out, target) {
    const children = target.children;
    for (const child of children) {
      radiusHierarchyRec(out, child);
    }
    const mesh = target.getComponent(MeshComponent);
    if (!mesh || !mesh.mesh) {
      return out;
    }
    mesh.mesh.getBoundingSphere(_boundingSphere);
    const worldScale = target.getScalingWorld();
    _boundingSphere[3] *= vec3_exports.length(worldScale);
    joinBoundingSphere(out, _boundingSphere);
    return out;
  }
  var radiusHierarchy = function() {
    const temp = vec4_exports.create();
    return function(object) {
      vec4_exports.zero(temp);
      return radiusHierarchyRec(temp, object)[3];
    };
  }();
  function setComponentsActive(object, active, typeClass) {
    const components = object.getComponents(typeClass);
    for (const comp of components) {
      comp.active = active;
    }
    const children = object.children;
    for (const child of children) {
      setComponentsActive(child, active, typeClass);
    }
  }
  function componentError(component, msg) {
    const ctor = component.constructor;
    return `${ctor.TypeName}(${component.object.name}): ${msg}`;
  }

  // node_modules/@wonderlandengine/interaction/dist/interaction/grab-point.js
  var __decorate21 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var InteractorVisualState;
  (function(InteractorVisualState2) {
    InteractorVisualState2[InteractorVisualState2["None"] = 0] = "None";
    InteractorVisualState2[InteractorVisualState2["Visible"] = 1] = "Visible";
    InteractorVisualState2[InteractorVisualState2["Hidden"] = 2] = "Hidden";
  })(InteractorVisualState || (InteractorVisualState = {}));
  var InteractorVisualStateNames = enumStringKeys(InteractorVisualState);
  var GrabSearchMode;
  (function(GrabSearchMode2) {
    GrabSearchMode2[GrabSearchMode2["Distance"] = 0] = "Distance";
    GrabSearchMode2[GrabSearchMode2["Overlap"] = 1] = "Overlap";
  })(GrabSearchMode || (GrabSearchMode = {}));
  var GrabSearchModeNames = enumStringKeys(GrabSearchMode);
  var GrabSnapMode;
  (function(GrabSnapMode2) {
    GrabSnapMode2[GrabSnapMode2["None"] = 0] = "None";
    GrabSnapMode2[GrabSnapMode2["PositionRotation"] = 1] = "PositionRotation";
  })(GrabSnapMode || (GrabSnapMode = {}));
  var GrabSnapModeNames = enumStringKeys(GrabSnapMode);
  var GrabPoint = class extends Component3 {
    /** Snap mode, defaults to {@link GrabSnapMode.PositionRotation} */
    snap = GrabSnapMode.PositionRotation;
    /**
     * Lerp value used during interaction.
     *
     * Smaller values make the grabbable more slowly snap to the interactor,
     * higher values make the snapping effect more instantaneous.
     *
     * @note This value is clamped in the range `[0, 1]`.
     *
     * Defaults to `0.75`.
     */
    snapLerp = 0.75;
    /** Search mode, defaults to {@link GrabSearchMode.Distance} */
    searchMode = GrabSearchMode.Distance;
    /**
     * Maximum distance at which interaction can occur.
     *
     * @note This is only used if {@link searchMode} is set to {@link GrabSearchMode.Distance}.
     */
    maxDistance = 0.2;
    /** If `true`, handle can be transfered to another interactor. */
    transferable = false;
    /** Visual state to apply to the interactor once interaction occurs. */
    interactorVisualState = InteractorVisualState.None;
    /** @hidden */
    _interactor = null;
    /** Current interactor managing this instance. */
    get interactor() {
      return this._interactor;
    }
  };
  __publicField(GrabPoint, "TypeName", "grab-point");
  __decorate21([
    property.enum(GrabSnapModeNames, GrabSnapMode.PositionRotation)
  ], GrabPoint.prototype, "snap", void 0);
  __decorate21([
    property.float(0.75)
  ], GrabPoint.prototype, "snapLerp", void 0);
  __decorate21([
    property.enum(GrabSearchModeNames, GrabSearchMode.Distance)
  ], GrabPoint.prototype, "searchMode", void 0);
  __decorate21([
    property.float(0.2)
  ], GrabPoint.prototype, "maxDistance", void 0);
  __decorate21([
    property.bool(false)
  ], GrabPoint.prototype, "transferable", void 0);
  __decorate21([
    property.enum(InteractorVisualStateNames, InteractorVisualState.None)
  ], GrabPoint.prototype, "interactorVisualState", void 0);

  // node_modules/@wonderlandengine/interaction/dist/constants.js
  var EPSILON2 = 1e-6;
  var PI_OVER_2 = Math.PI * 0.5;
  var ZERO_VEC3 = vec3_exports.zero(vec3_exports.create());
  var RIGHT = vec3_exports.set(vec3_exports.create(), 1, 0, 0);
  var UP2 = vec3_exports.set(vec3_exports.create(), 0, 1, 0);
  var FORWARD = vec3_exports.set(vec3_exports.create(), 0, 0, -1);

  // node_modules/@wonderlandengine/interaction/dist/interaction/providers.js
  var rotateAroundPivot = function() {
    const _vectorA3 = vec3_exports.create();
    const _vectorB = vec3_exports.create();
    return function(out, axis2, target) {
      const worldUp = vec3_exports.dot(axis2, UP2) < 0.5 ? UP2 : FORWARD;
      const forward = vec3_exports.cross(_vectorA3, worldUp, axis2);
      vec3_exports.normalize(forward, forward);
      const vDotN = vec3_exports.dot(target, axis2);
      const projected = vec3_exports.scale(_vectorB, axis2, vDotN);
      vec3_exports.sub(projected, target, projected);
      vec3_exports.normalize(projected, projected);
      quat_exports.rotationTo(out, forward, projected);
      quat_exports.normalize(out, out);
      return out;
    };
  }();
  var rotateFreeDual = function() {
    const _mat = mat4_exports.create();
    return function(out, source, target, up) {
      const mat = mat4_exports.lookAt(_mat, source, target, up);
      mat4_exports.invert(mat, mat);
      mat4_exports.getRotation(out, mat);
      return quat_exports.normalize(out, out);
    };
  }();
  var computeLocalPositionForPivot = function() {
    const _point = vec3_exports.create();
    return function(out, target, position) {
      const parent = target.parent ?? target.scene.wrap(0);
      const handParentSpace = parent.transformPointInverseWorld(_point, position);
      vec3_exports.subtract(out, handParentSpace, target.getPositionLocal(out));
      return out;
    };
  }();

  // node_modules/@wonderlandengine/interaction/dist/interaction/grabbable.js
  var __decorate22 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var MAX_GRABS = 2;
  var GRAB_EPSILON_DIST = 5e-3;
  var GRAB_EPSILON_ANGLE = toRad(0.5);
  var GrabTransformType;
  (function(GrabTransformType2) {
    GrabTransformType2[GrabTransformType2["Hand"] = 0] = "Hand";
    GrabTransformType2[GrabTransformType2["AroundPivot"] = 1] = "AroundPivot";
  })(GrabTransformType || (GrabTransformType = {}));
  var GrabTransformTypeNames = enumStringKeys(GrabTransformType);
  var PivotAxis;
  (function(PivotAxis2) {
    PivotAxis2[PivotAxis2["X"] = 0] = "X";
    PivotAxis2[PivotAxis2["Y"] = 1] = "Y";
    PivotAxis2[PivotAxis2["Z"] = 2] = "Z";
  })(PivotAxis || (PivotAxis = {}));
  var PivotAxisNames = enumStringKeys(PivotAxis);
  function axis(axis2) {
    switch (axis2) {
      case PivotAxis.X:
        return RIGHT;
      case PivotAxis.Y:
        return UP2;
      case PivotAxis.Z:
        return FORWARD;
    }
  }
  var Grabbable = class extends Component3 {
    /** @override */
    static onRegister(engine) {
      engine.registerComponent(GrabPoint);
    }
    /** Properties */
    /**
     * List of objects to use as grab points.
     *
     * @note If no object is provided, the grabbable is treated as its own grab point.
     * @note Objects with no {@link GrabPoint} component will have a default one created.
     */
    handleObjects = [];
    /**
     * Whether the object can be thrown with physics or not.
     *
     * When the interactor releases this grabbable, it will be thrown based on
     * the velocity the interactor had.
     */
    canThrow = true;
    /**
     * Linear multiplier for the throwing speed.
     *
     * By default, throws at the controller speed.
     */
    throwLinearIntensity = 1;
    /**
     * Linear multiplier for the throwing angular  speed.
     *
     * By default, throws at the controller speed.
     */
    throwAngularIntensity = 1;
    /**
     * If `true`, the grabbable will be updated based on the controller
     * velocity data, if available.
     *
     * When `false`, the linear and angular velocities will be emulated based on
     * the grabbable previous orientation and position.
     *
     * For more information, have a look at:
     * - [linearVelocity](https://developer.mozilla.org/en-US/docs/Web/API/XRPose/linearVelocity)
     * - [angularVelocity](https://developer.mozilla.org/en-US/docs/Web/API/XRPose/angularVelocity)
     */
    useControllerVelocityData = true;
    /**
     * Max distance to automatically stop grabbing.
     *
     * @note Set a negative value to disable.
     */
    releaseDistance = 0.25;
    /**
     * The distance marker to use when distance-grabbed.
     */
    distanceMarker = null;
    /**
     * The index of the handle to use when distance-grabbed.
     *
     * Use `0` for {@link handle} and `1` for {@link handleSecondary}.
     */
    distanceHandle = 0;
    transformType = GrabTransformType.Hand;
    /** Pivot axis used when {@link transformType} is set to {@link GrabRotationType.AroundPivot} */
    pivotAxis = PivotAxis.Y;
    secondaryPivot = null;
    /** Pivot axis used when {@link transformType} is set to {@link GrabRotationType.AroundPivot} */
    secondaryPivotAxis = PivotAxis.Y;
    /**
     * Visual state to apply to the interactor once interaction occurs.
     *
     * @note Behavior overriden by {@link GrabPoint.interactorVisualState} if set.
     */
    interactorVisualState = InteractorVisualState.None;
    /** Public Attributes */
    grabPoints = [];
    /** Notifies once a grab point is selected for interaction. */
    onGrabPointSelect = new Emitter();
    /** Notifies once a grab point is released. */
    onGrabPointRelease = new Emitter();
    /**
     * Notifies once this object is grabbed.
     *
     * @note The notification only occurs when first grabbed.
     */
    onGrabStart = new Emitter();
    /**
     * Notifies once this object is released.
     *
     * @note The notification only occurs when both grip point are free.
     */
    onGrabEnd = new Emitter();
    /** Private Attributes. */
    /** Cached currently grabbed data. */
    _grabData = [];
    /**
     * Squared distance to automatically stop a grab when:
     * - Using dual grabbing
     * - Moving away from a locked grab
     */
    _history = new HistoryTracker();
    _physx = null;
    /**
     * Relative grab transform to apply every update, used
     * to maintain the object transform when grab starts.
     *
     * @note Can be local or world based on the transformation type.
     */
    _relativeGrabTransform = quat2_exports.create();
    /**
     * Relative pivot's grab transform to apply every update, used
     * to maintain the object transform when grab starts.
     */
    _pivotGrabTransform = quat2_exports.create();
    _useUpOrientation = false;
    /** `true` if the transform is computed and applied in world space, `false` otherwise. */
    _computeWorldSpace = false;
    /** `true` if the grabbable should continue lerping to the target rotation / position. */
    _lerp = false;
    init() {
      this.grabPoints = this.handleObjects.map((o) => {
        return o.getComponent(GrabPoint) ?? o.addComponent(GrabPoint);
      });
      if (this.grabPoints.length === 0) {
        const handle = this.object.getComponent(GrabPoint) ?? this.object.addComponent(GrabPoint);
        this.grabPoints.push(handle);
      }
    }
    start() {
      this._physx = this.object.getComponent("physx");
    }
    onActivate() {
      this._computeWorldSpace = this.transformType === GrabTransformType.Hand;
    }
    update(dt) {
      for (let i = this._grabData.length - 1; i >= 0; --i) {
        const grab = this._grabData[i];
        const target = this.object.transformPointWorld(TempVec3.get(), grab.localAnchor);
        const source = grab.interactor.object.getPositionWorld(TempVec3.get());
        const squaredDistance3 = vec3_exports.squaredDistance(source, target);
        TempVec3.free(2);
        if (squaredDistance3 <= this.releaseDistance * this.releaseDistance)
          continue;
        this.release(grab.interactor);
      }
      if (!this.isGrabbed)
        return;
      const primaryInteractor = this.primaryGrab.interactor.object;
      const secondaryInteractor = this.secondaryGrab?.interactor.object ?? null;
      const currentPos = TempVec3.get();
      const currentRot = TempQuat.get();
      if (this._computeWorldSpace) {
        this.object.getPositionWorld(currentPos);
        this.object.getRotationWorld(currentRot);
      } else {
        this.object.getPositionLocal(currentPos);
        this.object.getRotationLocal(currentRot);
      }
      const rotation = TempQuat.get();
      vec3_exports.copy(rotation, currentRot);
      const position = TempVec3.get();
      vec3_exports.copy(position, currentPos);
      const transform = TempDualQuat.get();
      const pivotRot = TempQuat.get();
      this.computeTransform(transform, pivotRot, primaryInteractor, secondaryInteractor);
      quat2_exports.getTranslation(position, transform);
      quat2_exports.getReal(rotation, transform);
      quat_exports.normalize(rotation, rotation);
      if (this._lerp) {
        const primaryHandle = this.grabPoints[this.primaryGrab.handleId];
        let lerp5 = primaryHandle.snapLerp;
        if (this.secondaryGrab) {
          const secondaryHandle = this.grabPoints[this.secondaryGrab.handleId];
          lerp5 = Math.max(lerp5, secondaryHandle.snapLerp);
        }
        lerp5 = clamp(lerp5, 0, 1);
        vec3_exports.lerp(position, currentPos, position, lerp5);
        quat_exports.slerp(rotation, currentRot, rotation, lerp5);
        quat_exports.normalize(rotation, rotation);
        this._lerp = !isPointEqual(position, currentPos, GRAB_EPSILON_DIST) || !(quat_exports.getAngle(rotation, currentRot) < GRAB_EPSILON_ANGLE);
      }
      if (this._computeWorldSpace) {
        this.object.setPositionWorld(position);
        this.object.setRotationWorld(rotation);
      } else {
        this.object.setPositionLocal(position);
        this.object.setRotationLocal(rotation);
      }
      if (this.secondaryPivot) {
        this.secondaryPivot.setRotationLocal(pivotRot);
      }
      TempVec3.free(2);
      TempQuat.free(3);
      TempDualQuat.free();
      const xrPose = this.primaryGrab.interactor.input.xrPose;
      if (xrPose && this.useControllerVelocityData) {
        this._history.updateFromPose(xrPose, this.primaryGrab.interactor.trackedSpace, this.object, dt);
      } else {
        this._history.update(this.object, dt);
      }
    }
    /**
     * Throws the grabbable.
     */
    throw(interactor) {
      if (!this._physx) {
        return;
      }
      this._setKinematicState(false);
      const angular = this._history.angular(TempVec3.get());
      vec3_exports.scale(angular, angular, this.throwAngularIntensity);
      const velocity = this._history.velocity(TempVec3.get());
      vec3_exports.scale(velocity, velocity, this.throwLinearIntensity);
      const radius = vec3_exports.subtract(TempVec3.get(), this.object.getPositionWorld(TempVec3.get()), interactor.object.getPositionWorld(TempVec3.get()));
      vec3_exports.cross(radius, angular, radius);
      vec3_exports.add(velocity, velocity, radius);
      this._physx.angularVelocity = angular;
      this._physx.linearVelocity = velocity;
      TempVec3.free(5);
    }
    /**
     * Programmatically grab an interactable.
     *
     * @remarks
     * The interactable must be one of {@link Grabbable.handle}
     * or {@link Grabbable.handleSecondary}.
     *
     * This method is useful for grab emulation for non-VR applications.
     * In general, you will not call this method but rather rely on collision
     * checks between the {@link Interactor} and the {@link Interactable}.
     *
     * @param interactor The interactor issuing the interaction.
     * @param interactable The interactable undergoing the action.
     */
    grab(interactor, handleId) {
      if (this._grabData.length === MAX_GRABS)
        return;
      const grab = {
        interactor,
        handleId,
        localAnchor: vec3_exports.create()
      };
      this._grabData.push(grab);
      const dual = this._grabData.length > 1;
      if (dual && handleId === 0) {
        const second = this._grabData[0];
        this._grabData[0] = this._grabData[1];
        this._grabData[1] = second;
      }
      const handle = this.grabPoints[handleId];
      const source = handle.snap != GrabSnapMode.None ? handle.object : interactor.object;
      source.getPositionWorld(grab.localAnchor);
      this.object.transformPointInverseWorld(grab.localAnchor);
      this._history.reset(this.object);
      this.initializeGrab();
      this.onGrabPointSelect.notify(this, handle);
      if (!dual) {
        this.onGrabStart.notify(this);
      }
    }
    /**
     * Programmatically release an interactable.
     *
     * @remarks
     * The interactable must be one of {@link Grabbable.handle}
     * or {@link Grabbable.handleSecondary}.
     *
     * This method is useful for grab emulation for non-VR applications.
     * In general, you will not call this method but rather rely on collision
     * checks between the {@link Interactor} and the {@link Interactable}.
     *
     * @param interactor The interactor issuing the interaction.
     * @param interactable The interactable undergoing the action.
     */
    release(interactor) {
      const index = this._grabData.findIndex((v) => v.interactor === interactor);
      const grab = this._grabData[index];
      if (!grab)
        return;
      const handle = this.grabPoints[grab.handleId];
      handle._interactor = null;
      this._grabData.splice(index, 1);
      const released = !this._grabData.length;
      if (!released) {
        this.initializeGrab();
      } else if (this.canThrow) {
        this.throw(interactor);
      }
      this.onGrabPointRelease.notify(this, handle);
      if (released) {
        this.onGrabEnd.notify(this);
      }
    }
    /** `true` is any of the two handles is currently grabbed. */
    get isGrabbed() {
      return !!this.primaryGrab || !!this.secondaryGrab;
    }
    /** `true` if the primary handle is grabbed, the object pointer by {@link handle}. */
    get primaryGrab() {
      return this._grabData[0];
    }
    /** `true` if the secondary handle is grabbed, the object pointer by {@link handleSecondary}. */
    get secondaryGrab() {
      return this._grabData[1];
    }
    computeTransform(out, pivotOut, primary, secondary) {
      quat2_exports.identity(out);
      quat_exports.identity(pivotOut);
      const source = primary.getPositionWorld(TempVec3.get());
      const target = vec3_exports.copy(TempVec3.get(), source);
      if (secondary) {
        secondary.getPositionWorld(target);
      }
      switch (this.transformType) {
        case GrabTransformType.Hand: {
          if (secondary) {
            const interactor = this.secondaryGrab?.interactor.object ?? secondary;
            this.transformDualHand(out, interactor, source, target);
          } else {
            this.transformHand(out, primary);
          }
          break;
        }
        case GrabTransformType.AroundPivot: {
          const pos = vec3_exports.lerp(TempVec3.get(), source, target, 0.5);
          this.rotationAroundPivot(out, pivotOut, pos);
          quat2_exports.fromRotationTranslation(out, out, this.object.getPositionLocal(pos));
          TempVec3.free();
          break;
        }
        default:
          console.warn(componentError(this, `Unrecognized type ${this.transformType}`));
          break;
      }
      TempVec3.free(2);
    }
    transformHand(out, source) {
      source.getTransformWorld(out);
      quat2_exports.multiply(out, out, this._relativeGrabTransform);
      return out;
    }
    /**
     * Compute the transform of this grabbable based on both handles.
     */
    transformDualHand(out, interactorUp, source, target) {
      const primaryHandle = this.grabPoints[this.primaryGrab.handleId];
      const up = TempVec3.get();
      if (this._useUpOrientation) {
        interactorUp.getUpWorld(up);
      } else {
        interactorUp.getForwardWorld(up);
      }
      const pivotRotation = rotateFreeDual(TempQuat.get(), source, target, up);
      quat_exports.multiply(pivotRotation, pivotRotation, this._relativeGrabTransform);
      const pivotToWorld = quat2_exports.fromRotationTranslation(TempDualQuat.get(), pivotRotation, source);
      const objectToPivotVec = vec3_exports.subtract(TempVec3.get(), this.object.getPositionWorld(), primaryHandle.object.getPositionWorld());
      const objectToPivot = quat2_exports.fromTranslation(out, objectToPivotVec);
      quat2_exports.multiply(objectToPivot, objectToPivot, pivotToWorld);
      TempVec3.free(2);
      TempDualQuat.free();
      TempQuat.free();
      return out;
    }
    /**
     * Rotate the grabable around an origin.
     *
     * @param out Destination quaternion
     * @param positionWorld Anchor point, in **world space**.
     */
    rotationAroundPivot(out, pivotOut, positionWorld) {
      const localPos = computeLocalPositionForPivot(TempVec3.get(), this.object, positionWorld);
      vec3_exports.normalize(localPos, localPos);
      rotateAroundPivot(out, axis(this.pivotAxis), localPos);
      quat_exports.multiply(out, out, this._relativeGrabTransform);
      TempVec3.free();
      if (!this.secondaryPivot) {
        quat_exports.identity(pivotOut);
        return;
      }
      const pos = computeLocalPositionForPivot(TempVec3.get(), this.secondaryPivot, positionWorld);
      vec3_exports.normalize(pos, pos);
      rotateAroundPivot(pivotOut, axis(this.secondaryPivotAxis), pos);
      quat_exports.multiply(pivotOut, pivotOut, this._pivotGrabTransform);
      TempVec3.free();
    }
    /**
     * Initializes grab state.
     *
     * @note Triggered when single grab occurs, or when second hand is released.
     */
    initializeGrab() {
      this._setKinematicState(true);
      this._lerp = true;
      quat2_exports.identity(this._relativeGrabTransform);
      quat_exports.identity(this._pivotGrabTransform);
      const primaryHandle = this.grabPoints[this._grabData[0].handleId];
      const primaryInteractor = this._grabData[0].interactor.object;
      const source = primaryHandle.snap != GrabSnapMode.None ? primaryHandle.object : primaryInteractor;
      let secondaryInteractor = null;
      let target = null;
      if (this._grabData.length > 1) {
        const secondaryHandle = this.grabPoints[this._grabData[1].handleId];
        secondaryInteractor = this._grabData[1].interactor.object;
        target = secondaryHandle.snap != GrabSnapMode.None ? secondaryHandle.object : secondaryInteractor;
        const interactorUp = secondaryInteractor.getUpWorld(TempVec3.get());
        this._useUpOrientation = vec3_exports.dot(interactorUp, UP2) >= 0.5;
        TempVec3.free();
      }
      const transform = TempDualQuat.get();
      const pivotTransform = TempDualQuat.get();
      this.computeTransform(transform, pivotTransform, source, target);
      const current = this._relativeGrabTransform;
      if (this._computeWorldSpace) {
        this.object.getTransformWorld(current);
      } else {
        this.object.getTransformLocal(current);
      }
      computeRelativeTransform(this._relativeGrabTransform, current, transform);
      const pivotCurrent = this._pivotGrabTransform;
      this.secondaryPivot?.getRotationLocal(pivotCurrent);
      computeRelativeTransform(this._pivotGrabTransform, pivotCurrent, pivotTransform);
      TempDualQuat.free(2);
    }
    _setKinematicState(enable) {
      if (!this._physx)
        return;
      if (enable === this._physx.kinematic)
        return;
      this._physx.kinematic = enable;
      this._physx.active = false;
      this._physx.active = true;
    }
  };
  __publicField(Grabbable, "TypeName", "grabbable");
  __decorate22([
    property.array(Property.object())
  ], Grabbable.prototype, "handleObjects", void 0);
  __decorate22([
    property.bool(true)
  ], Grabbable.prototype, "canThrow", void 0);
  __decorate22([
    property.float(1)
  ], Grabbable.prototype, "throwLinearIntensity", void 0);
  __decorate22([
    property.float(1)
  ], Grabbable.prototype, "throwAngularIntensity", void 0);
  __decorate22([
    property.bool(true)
  ], Grabbable.prototype, "useControllerVelocityData", void 0);
  __decorate22([
    property.float(0.25)
  ], Grabbable.prototype, "releaseDistance", void 0);
  __decorate22([
    property.object()
  ], Grabbable.prototype, "distanceMarker", void 0);
  __decorate22([
    property.int(0)
  ], Grabbable.prototype, "distanceHandle", void 0);
  __decorate22([
    property.enum(GrabTransformTypeNames, GrabTransformType.Hand)
  ], Grabbable.prototype, "transformType", void 0);
  __decorate22([
    property.enum(PivotAxisNames, PivotAxis.Y)
  ], Grabbable.prototype, "pivotAxis", void 0);
  __decorate22([
    property.object()
  ], Grabbable.prototype, "secondaryPivot", void 0);
  __decorate22([
    property.enum(PivotAxisNames, PivotAxis.Y)
  ], Grabbable.prototype, "secondaryPivotAxis", void 0);
  __decorate22([
    property.enum(InteractorVisualStateNames, InteractorVisualState.None)
  ], Grabbable.prototype, "interactorVisualState", void 0);

  // node_modules/@wonderlandengine/interaction/dist/interaction/interactor-input.js
  var __decorate23 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var InteractorInputTypename = "interactor-input";
  var XRButton;
  (function(XRButton2) {
    XRButton2[XRButton2["Trigger"] = 0] = "Trigger";
    XRButton2[XRButton2["Grip"] = 1] = "Grip";
    XRButton2[XRButton2["Joystick"] = 2] = "Joystick";
    XRButton2[XRButton2["PrimaryButton"] = 3] = "PrimaryButton";
    XRButton2[XRButton2["SecondaryButton"] = 4] = "SecondaryButton";
  })(XRButton || (XRButton = {}));
  var XRButtonNames = enumStringKeys(XRButton);
  var XRBinding;
  (function(XRBinding2) {
    XRBinding2[XRBinding2["Trigger"] = 0] = "Trigger";
    XRBinding2[XRBinding2["Grip"] = 1] = "Grip";
    XRBinding2[XRBinding2["Joystick"] = 2] = "Joystick";
    XRBinding2[XRBinding2["PrimaryButton"] = 4] = "PrimaryButton";
    XRBinding2[XRBinding2["SecondaryButton"] = 5] = "SecondaryButton";
  })(XRBinding || (XRBinding = {}));
  var Mapping = XRButtonNames.map((n) => XRBinding[n]);
  var DefaultInteractorInput = class extends Component3 {
    /* VR gamepads */
    /** Object with a native input component.*/
    inputObject;
    grab = XRButton.Grip;
    /* Public attributes */
    onGrabStart = new Emitter();
    onGrabEnd = new Emitter();
    /* Private attributes */
    _input;
    _grabPressed = false;
    _xrPose = null;
    /** @hidden */
    _onPreRender = () => {
      this._xrPose = null;
      const source = this._input.xrInputSource;
      if (!source || !source.gripSpace)
        return;
      const xr = this.engine.xr;
      const referenceSpace = xr.referenceSpaceForType("local-floor") ?? xr.referenceSpaceForType("local");
      if (!referenceSpace)
        return;
      const pose = xr.frame.getPose(source.gripSpace, referenceSpace);
      this._xrPose = pose ?? null;
    };
    getInputSourceXR() {
      return this._input.xrInputSource;
    }
    /** @override */
    onActivate() {
      const input = this.inputObject.getComponent(InputComponent);
      if (!input) {
        throw new Error(componentError(this, "inputObject does not have a InputComponent"));
      }
      this._input = input;
      const scene = this.scene;
      scene.onPreRender.add(this._onPreRender);
    }
    onDeactivate() {
      const scene = this.scene;
      scene.onPreRender.remove(this._onPreRender);
    }
    /** @override */
    update() {
      const previous = this._grabPressed;
      const gamepad = this._input.xrInputSource?.gamepad;
      if (gamepad) {
        const remapped = Mapping[this.grab];
        const button = gamepad.buttons[remapped];
        this._grabPressed = button?.pressed ?? false;
      }
      if (!previous && this._grabPressed) {
        this.onGrabStart.notify();
      } else if (previous && !this._grabPressed) {
        this.onGrabEnd.notify();
      }
    }
    get xrPose() {
      return this._xrPose;
    }
  };
  __publicField(DefaultInteractorInput, "TypeName", InteractorInputTypename);
  __decorate23([
    property.object({ required: true })
  ], DefaultInteractorInput.prototype, "inputObject", void 0);
  __decorate23([
    property.enum(XRButtonNames, XRButton.Grip)
  ], DefaultInteractorInput.prototype, "grab", void 0);

  // node_modules/@wonderlandengine/interaction/dist/interaction/interactor.js
  var __decorate24 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var _currentlyCollidingWith;
  var Interactor = class extends Component3 {
    constructor() {
      super(...arguments);
      /** Properties */
      __publicField(this, "inputObject");
      __publicField(this, "meshRoot", null);
      __publicField(this, "visualStateOnGrab", InteractorVisualState.Visible);
      __publicField(this, "trackedSpace", null);
      /** Private Attributes. */
      __publicField(this, "_input");
      /** Collision component of this object. */
      __publicField(this, "_collision", null);
      /** Physx component of this object. */
      __publicField(this, "_physx", null);
      /**
       * Physx collision callback index.
       *
       * @hidden
       */
      __publicField(this, "_physxCallback", null);
      /** Cached interactable after it's gripped. */
      __publicField(this, "_grabbable", null);
      __publicField(this, "_onGrabStart", () => {
        this.checkForNearbyInteractables();
      });
      __publicField(this, "_onGrabEnd", () => {
        this.stopInteraction();
      });
      __privateAdd(this, _currentlyCollidingWith, null);
      __publicField(this, "onPhysxCollision", (type, other) => {
        const grab = other.object.getComponent(GrabPoint);
        if (!grab)
          return;
        if (type == CollisionEventType.TriggerTouch) {
          __privateSet(this, _currentlyCollidingWith, grab);
        } else if (grab === __privateGet(this, _currentlyCollidingWith)) {
          __privateSet(this, _currentlyCollidingWith, null);
        }
      });
    }
    static onRegister(engine) {
      engine.registerComponent(DefaultInteractorInput);
    }
    /**
     * Set the collision component needed to perform
     * grab interaction
     *
     * @param collision The collision component
     *
     * @returns This instance, for chaining
     */
    start() {
      this._collision = this.object.getComponent(CollisionComponent, 0);
      this._physx = this.object.getComponent(PhysXComponent, 0);
      if (!this._collision && !this._physx) {
        throw new Error("grabber.start(): No collision or physx component found");
      }
      let maybeInput = (this.inputObject ?? this.object).getComponent(DefaultInteractorInput);
      if (!maybeInput) {
        const search = (object) => {
          const input2 = object.getComponent(InputComponent);
          if (input2)
            return input2;
          return object.parent ? search(object.parent) : null;
        };
        const input = search(this.object);
        if (!input) {
          throw new Error(componentError(this, "'InteractoInput' component not provided, and no native input component could found"));
        }
        maybeInput = this.object.addComponent(DefaultInteractorInput, {
          inputObject: input.object
        });
      }
      this._input = maybeInput;
    }
    onActivate() {
      if (!this._collision) {
        this._physxCallback = this._physx.onCollision(this.onPhysxCollision);
      }
      this._input.onGrabStart.add(this._onGrabStart);
      this._input.onGrabEnd.add(this._onGrabEnd);
    }
    onDeactivate() {
      if (this._physxCallback !== null) {
        this._physx.removeCollisionCallback(this._physxCallback);
        this._physxCallback = null;
      }
      if (!this._input.isDestroyed) {
        this._input.onGrabStart.remove(this._onGrabStart);
        this._input.onGrabEnd.remove(this._onGrabEnd);
      }
    }
    /**
     * Force this interactor to start interacting with the given interactable.
     *
     * @param interactable The interactable to process.
     */
    startInteraction(interactable, handleId) {
      const handle = interactable.grabPoints[handleId];
      if (handle.interactor) {
        if (!handle.transferable)
          return;
        interactable.release(handle.interactor);
      }
      handle._interactor = this;
      this._grabbable = interactable;
      interactable.grab(this, handleId);
      let hidden = this.visualStateOnGrab === InteractorVisualState.Hidden;
      if (interactable.interactorVisualState !== InteractorVisualState.None) {
        hidden = interactable.interactorVisualState === InteractorVisualState.Hidden;
      }
      if (handle.interactorVisualState !== InteractorVisualState.None) {
        hidden = handle.interactorVisualState === InteractorVisualState.Hidden;
      }
      if (this.meshRoot && hidden) {
        setComponentsActive(this.meshRoot, false, MeshComponent);
      }
    }
    /**
     * Check for nearby interactable, and notifies one if this interactor
     * interacts with it.
     */
    checkForNearbyInteractables() {
      const thisPosition = this.object.getPositionWorld();
      let minDistance = Number.POSITIVE_INFINITY;
      let grabbableId = null;
      let handleId = null;
      const overlaps = this._collision ? this._collision.queryOverlaps() : null;
      let overlapHandle = null;
      if (overlaps) {
        const overlaps2 = this._collision.queryOverlaps();
        for (const overlap of overlaps2) {
          overlapHandle = overlap.object.getComponent(GrabPoint);
          if (overlapHandle)
            break;
        }
      }
      if (!overlapHandle && __privateGet(this, _currentlyCollidingWith)) {
        overlapHandle = __privateGet(this, _currentlyCollidingWith);
      }
      const grabbables = this.scene.getActiveComponents(Grabbable);
      for (let i = 0; i < grabbables.length; ++i) {
        const grabbable = grabbables[i];
        for (let h = 0; h < grabbable.grabPoints.length; ++h) {
          const handle = grabbable.grabPoints[h];
          let dist3 = Number.POSITIVE_INFINITY;
          switch (handle.searchMode) {
            case GrabSearchMode.Distance: {
              const otherPosition = handle.object.getPositionWorld();
              dist3 = vec3_exports.sqrDist(thisPosition, otherPosition);
              break;
            }
            case GrabSearchMode.Overlap: {
              dist3 = overlapHandle === handle ? 0 : dist3;
              break;
            }
          }
          const maxDistanceSq = handle.maxDistance * handle.maxDistance;
          if (dist3 < maxDistanceSq && dist3 < minDistance) {
            minDistance = dist3;
            grabbableId = i;
            handleId = h;
          }
        }
      }
      if (grabbableId !== null) {
        this.startInteraction(grabbables[grabbableId], handleId);
      }
    }
    /**
     * Force this interactor to stop interacting with the
     * currently bound interactable.
     */
    stopInteraction() {
      if (this._grabbable && !this._grabbable.isDestroyed) {
        this._grabbable.release(this);
      }
      this._grabbable = null;
      if (this.meshRoot && !this.meshRoot.isDestroyed) {
        setComponentsActive(this.meshRoot, true, MeshComponent);
      }
    }
    /**
     * Current interactable handled by this interactor. If no interaction is ongoing,
     * this getter returns `null`.
     */
    get interactable() {
      return this._grabbable;
    }
    /** {@link InteractorInput} */
    get input() {
      return this._input;
    }
  };
  _currentlyCollidingWith = new WeakMap();
  __publicField(Interactor, "TypeName", "interactor");
  __decorate24([
    property.object()
  ], Interactor.prototype, "inputObject", void 0);
  __decorate24([
    property.object()
  ], Interactor.prototype, "meshRoot", void 0);
  __decorate24([
    property.enum(InteractorVisualStateNames, InteractorVisualState.Visible)
  ], Interactor.prototype, "visualStateOnGrab", void 0);
  __decorate24([
    property.object({ required: true })
  ], Interactor.prototype, "trackedSpace", void 0);

  // node_modules/@wonderlandengine/interaction/dist/helpers/active-camera.js
  var __decorate25 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var tempVec12 = vec3_exports.create();
  var tempVec23 = vec3_exports.create();
  var ActiveCamera = class extends Component3 {
    nonVrCamera;
    leftEye;
    rightEye;
    /**
     * Based on the current XR session (is VR active or not), returns the active camera.
     * @returns The active camera.
     */
    get current() {
      return this.engine.xr ? this.leftEye : this.nonVrCamera;
    }
    getForwardWorld(out) {
      const object = this.engine.xr ? this.leftEye : this.nonVrCamera;
      return object.getForwardWorld(out);
    }
    /**
     * Depending on the current XR session (is VR active or not),
     * returns the position of the active camera. For VR this is the average
     * of the left and right eye.
     * @param position The position to write the result to.
     * @returns The world position of the active camera.
     */
    getPositionWorld(out = vec3_exports.create()) {
      if (!this.engine.xr) {
        return this.nonVrCamera.getPositionWorld(out);
      }
      const cameraPosition = tempVec12;
      const rightEyePosition = tempVec23;
      this.leftEye.getPositionWorld(cameraPosition);
      this.rightEye.getPositionWorld(rightEyePosition);
      vec3_exports.add(cameraPosition, cameraPosition, rightEyePosition);
      return vec3_exports.scale(out, cameraPosition, 0.5);
    }
  };
  __publicField(ActiveCamera, "TypeName", "active-camera");
  __decorate25([
    property.object({ required: true })
  ], ActiveCamera.prototype, "nonVrCamera", void 0);
  __decorate25([
    property.object({ required: true })
  ], ActiveCamera.prototype, "leftEye", void 0);
  __decorate25([
    property.object({ required: true })
  ], ActiveCamera.prototype, "rightEye", void 0);

  // node_modules/@wonderlandengine/interaction/dist/player-controller/player-controller-input.js
  var __decorate26 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var PlayerControllerInputTypename = "player-controller-input";
  var Direction;
  (function(Direction2) {
    Direction2[Direction2["Up"] = 0] = "Up";
    Direction2[Direction2["Down"] = 1] = "Down";
    Direction2[Direction2["Left"] = 2] = "Left";
    Direction2[Direction2["Right"] = 3] = "Right";
  })(Direction || (Direction = {}));
  var KeyToDirection = {
    ArrowUp: Direction.Up,
    KeyW: Direction.Up,
    ArrowRight: Direction.Right,
    KeyD: Direction.Right,
    ArrowDown: Direction.Down,
    KeyS: Direction.Down,
    ArrowLeft: Direction.Left,
    KeyA: Direction.Left
  };
  var DefaultPlayerControllerInput = class extends Component3 {
    keyboard = true;
    /* VR gamepads */
    vr = true;
    leftControlObject;
    rightControlObject;
    deadzoneThreshold = 0.1;
    /* Keyboard private attributes */
    _keyPress = [false, false, false, false];
    /* VR gamepad private attributes */
    _inputLeft;
    _inputRight;
    _direction = vec3_exports.create();
    _rotation = vec3_exports.create();
    /** @override */
    onActivate() {
      if (this.keyboard) {
        window.addEventListener("keydown", this._onKeyPressed);
        window.addEventListener("keyup", this._onKeyReleased);
      }
      if (!this.vr)
        return;
      const left = this.leftControlObject.getComponent(InputComponent);
      if (!left) {
        throw new Error(componentError(this, "leftControlObject does not have a InputComponent"));
      }
      this._inputLeft = left;
      const right = this.rightControlObject.getComponent(InputComponent);
      if (!right) {
        throw new Error(componentError(this, "rightControlObject does not have a InputComponent"));
      }
      this._inputRight = right;
    }
    /** @override */
    onDeactivate() {
      window.removeEventListener("keydown", this._onKeyPressed);
      window.removeEventListener("keyup", this._onKeyReleased);
    }
    /** @override */
    update() {
      vec3_exports.zero(this._direction);
      if (this._keyPress[Direction.Up])
        this._direction[2] -= 1;
      if (this._keyPress[Direction.Down])
        this._direction[2] += 1;
      if (this._keyPress[Direction.Left])
        this._direction[0] -= 1;
      if (this._keyPress[Direction.Right])
        this._direction[0] += 1;
      vec3_exports.zero(this._rotation);
      const axesLeft = this._inputLeft.xrInputSource?.gamepad?.axes;
      if (axesLeft && (Math.abs(axesLeft[2]) > this.deadzoneThreshold || Math.abs(axesLeft[3]) > this.deadzoneThreshold)) {
        this._direction[0] = axesLeft[2];
        this._direction[2] = axesLeft[3];
      }
      const axesRight = this._inputRight.xrInputSource?.gamepad?.axes;
      if (axesRight && (Math.abs(axesRight[2]) > this.deadzoneThreshold || Math.abs(axesRight[3]) > this.deadzoneThreshold)) {
        this._rotation[0] = axesRight[2];
        this._rotation[2] = axesRight[3];
      }
    }
    /** @override */
    getRotationAxis(out) {
      vec3_exports.copy(out, this._rotation);
      return out;
    }
    /** @override */
    getMovementAxis(out) {
      vec3_exports.copy(out, this._direction);
      return out;
    }
    /** @hidden */
    _onKeyPressed = (input) => {
      const direction2 = KeyToDirection[input.code];
      if (direction2 !== void 0) {
        this._keyPress[direction2] = true;
      }
    };
    /** @hidden */
    _onKeyReleased = (input) => {
      const direction2 = KeyToDirection[input.code];
      if (direction2 !== void 0) {
        this._keyPress[direction2] = false;
      }
    };
  };
  __publicField(DefaultPlayerControllerInput, "TypeName", PlayerControllerInputTypename);
  __decorate26([
    property.bool(true)
  ], DefaultPlayerControllerInput.prototype, "keyboard", void 0);
  __decorate26([
    property.bool(true)
  ], DefaultPlayerControllerInput.prototype, "vr", void 0);
  __decorate26([
    property.object({ required: true })
  ], DefaultPlayerControllerInput.prototype, "leftControlObject", void 0);
  __decorate26([
    property.object({ required: true })
  ], DefaultPlayerControllerInput.prototype, "rightControlObject", void 0);
  __decorate26([
    property.float(0.1)
  ], DefaultPlayerControllerInput.prototype, "deadzoneThreshold", void 0);

  // node_modules/@wonderlandengine/interaction/dist/player-controller/player-controller.js
  var __decorate27 = function(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if (d = decorators[i])
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
  };
  var BASE_ROT_SPEED = 25;
  var SNAP_LOW_THRESHOLD = 0.2;
  var SNAP_HIGH_THRESHOLD = 0.2;
  var RotationType;
  (function(RotationType2) {
    RotationType2[RotationType2["None"] = 0] = "None";
    RotationType2[RotationType2["Snap"] = 1] = "Snap";
    RotationType2[RotationType2["Smooth"] = 2] = "Smooth";
  })(RotationType || (RotationType = {}));
  var RotationTypeNames = enumStringKeys(RotationType);
  var PlayerController = class extends Component3 {
    static onRegister(engine) {
      engine.registerComponent(ActiveCamera);
      engine.registerComponent(DefaultPlayerControllerInput);
    }
    /** Tracked space onto which the rotation is applied */
    trackedSpace;
    /**
     * Object containing the {@link PlayerControllerInput} to read inputs from.
     *
     * @note If not provided, this component will create a default one.
     */
    inputObject = null;
    /* Locomotion properties */
    /** Walk speed multiplier. */
    walkSpeed = 1;
    /* Rotation properties */
    transformType = RotationType.Snap;
    /**
     * The number of degrees at which the player rotates when snap-rotating
     */
    snapDegrees = 45;
    /**
     * Rotation speed multiplier.
     *
     * @note Only used when {@link transformType} is {@link RotationType.Smooth}.
     */
    rotationSpeed = 1;
    /**
     * Input to feed the controller.
     *
     * Using a non-component input is valid, e.g.,
     *
     * ```ts
     * import {PlayerControllerInput} fromn '@wonderlandengine/interaction';
     *
     * class Input implements PlayerControllerInput {
     *     getRotationAxis(out: vec3) {
     *         out[0] = 1.0;
     *     }
     * }
     *
     * controller.input = new Input();
     * ```
     */
    input;
    _activeCamera;
    _physx;
    _snapped = false;
    /** @override */
    start() {
      let maybeCamera = this.object.getComponent(ActiveCamera);
      let maybeInput = (this.inputObject ?? this.object).getComponent(DefaultPlayerControllerInput);
      let left = null;
      let right = null;
      let eyeLeft = null;
      let eyeRight = null;
      if (!maybeCamera || !maybeInput) {
        const inputs = this.scene.getComponents(InputComponent);
        for (const input of inputs) {
          switch (input.inputType) {
            case InputType.ControllerLeft:
              left = input;
              break;
            case InputType.ControllerRight:
              right = input;
              break;
            case InputType.EyeLeft:
              eyeLeft = input;
              break;
            case InputType.EyeRight:
              eyeRight = input;
              break;
          }
        }
      }
      if (!maybeCamera) {
        const views = this.scene.getComponents(ViewComponent);
        let mainView = null;
        for (const view of views) {
          if (view.object.getComponent(InputComponent))
            continue;
          mainView = view;
          break;
        }
        if (!eyeLeft) {
          throw new Error(componentError(this, "'ActiveCamera' component not provided, and left eye couldn't be found"));
        }
        if (!eyeRight) {
          throw new Error(componentError(this, "'ActiveCamera' component not provided, and right eye couldn't be found"));
        }
        if (!mainView) {
          throw new Error(componentError(this, "'ActiveCamera' component not provided, and non VR view couldn't be found"));
        }
        maybeCamera = this.object.addComponent(ActiveCamera, {
          nonVrCamera: mainView.object,
          leftEye: eyeLeft.object,
          rightEye: eyeRight.object
        });
      }
      this._activeCamera = maybeCamera;
      if (!maybeInput) {
        if (!left) {
          throw new Error(componentError(this, "'PlayerControllerInput' component not provided, and left controller couldn't be found"));
        }
        if (!right) {
          throw new Error(componentError(this, "'PlayerControllerInput' component not provided, and right controller couldn't be found"));
        }
        maybeInput = this.object.addComponent(DefaultPlayerControllerInput, {
          leftControlObject: left.object,
          rightControlObject: right.object
        });
      }
      this.input = maybeInput;
    }
    /** @override */
    onActivate() {
      const physx = this.object.getComponent(PhysXComponent);
      if (!physx) {
        throw new Error(componentError(this, "Missing required physx component"));
      }
      this._physx = physx;
      this._physx.angularLockAxis = LockAxis.X | LockAxis.Y | LockAxis.Z;
      this._snapped = false;
    }
    /** @override */
    update(dt) {
      const inputRotation = TempVec3.get();
      this.input.getRotationAxis(inputRotation);
      let rotation = 0;
      switch (this.transformType) {
        case RotationType.Snap: {
          const value = inputRotation[0];
          if (Math.abs(value) < SNAP_LOW_THRESHOLD) {
            this._snapped = false;
            break;
          }
          if (this._snapped || Math.abs(value) < SNAP_HIGH_THRESHOLD) {
            break;
          }
          this._snapped = true;
          rotation = value < 0 ? -this.snapDegrees : this.snapDegrees;
          break;
        }
        case RotationType.Smooth: {
          const value = inputRotation[0];
          if (Math.abs(value) > EPSILON2) {
            rotation = value * this.rotationSpeed * dt * BASE_ROT_SPEED;
          }
          break;
        }
      }
      if (Math.abs(rotation) > EPSILON2) {
        this.rotate(-rotation);
      }
      const movement = TempVec3.get();
      this.input.getMovementAxis(movement);
      if (!vec3_exports.equals(movement, ZERO_VEC3)) {
        this.move(movement);
      }
      TempVec3.free(2);
    }
    /**
     * Moves the player in the given direction.
     * @param movement The direction to move in.
     */
    move(movement) {
      const currentCamera = this._activeCamera.current;
      const direction2 = TempVec3.get();
      vec3_exports.transformQuat(direction2, movement, currentCamera.getTransformWorld());
      direction2[1] = 0;
      vec3_exports.normalize(direction2, direction2);
      vec3_exports.scale(direction2, direction2, this.walkSpeed);
      this._physx.linearVelocity = direction2;
      TempVec3.free();
    }
    rotate(angle2) {
      const source = TempDualQuat.get();
      const forward = this._activeCamera.getForwardWorld(TempVec3.get());
      forward[1] = 0;
      vec3_exports.normalize(forward, forward);
      quat_exports.rotationTo(source, FORWARD, forward);
      quat2_exports.fromRotationTranslation(source, source, this._activeCamera.getPositionWorld(forward));
      const target = quat2_exports.rotateY(TempDualQuat.get(), source, toRad(angle2));
      const inverse3 = quat2_exports.invert(source, source);
      const delta = quat2_exports.multiply(target, target, inverse3);
      quat2_exports.normalize(delta, delta);
      const transform = this.trackedSpace.getTransformWorld(TempDualQuat.get());
      quat2_exports.multiply(transform, delta, transform);
      quat2_exports.normalize(transform, transform);
      this.trackedSpace.setTransformWorld(transform);
      TempDualQuat.free(3);
      TempVec3.free();
    }
  };
  __publicField(PlayerController, "TypeName", "player-controller");
  __decorate27([
    property.object({ required: true })
  ], PlayerController.prototype, "trackedSpace", void 0);
  __decorate27([
    property.object()
  ], PlayerController.prototype, "inputObject", void 0);
  __decorate27([
    property.float(1)
  ], PlayerController.prototype, "walkSpeed", void 0);
  __decorate27([
    property.enum(RotationTypeNames, RotationType.Snap)
  ], PlayerController.prototype, "transformType", void 0);
  __decorate27([
    property.float(45)
  ], PlayerController.prototype, "snapDegrees", void 0);
  __decorate27([
    property.float(1)
  ], PlayerController.prototype, "rotationSpeed", void 0);

  // js/ball-spawner.js
  var ball_spawner_exports = {};
  __export(ball_spawner_exports, {
    BallSpawner: () => BallSpawner
  });
  var LOG = "[ball-spawner]";
  var _BallSpawner = class extends Component3 {
    init() {
      _BallSpawner.instance = this;
      this._ball = null;
      this._body = null;
      this._holdSide = null;
      this._kb = false;
      this._gripSeen = false;
      this._wasB = { left: false, right: false };
      this._wasGrip = { left: false, right: false };
      this._pos = vec3_exports.create();
      this._tmp = vec3_exports.create();
      this._vel = vec3_exports.create();
      this._prev = vec3_exports.create();
      this._inst = vec3_exports.create();
      this._lastShot = vec3_exports.create();
      this._hasPrev = false;
      this._strokes = 0;
      this._time = 0;
      this._lastStroke = -Infinity;
      this._onKey = (e) => {
        if (e.repeat || this._session())
          return;
        if (e.code === "KeyB") {
          if (this.rightHand)
            this._spawn("right", this.rightHand, true);
        } else if (e.code === "KeyV" && this._ball) {
          if (this._holdSide)
            this._release();
          else if (this.rightHand && this._near(this.rightHand)) {
            this._attach("right", true, true);
          }
        }
      };
    }
    start() {
      if (!this.ballMesh || !this.ballMaterial) {
        console.warn(LOG, "ballMesh/ballMaterial sin asignar: la bola no se ver\xE1.");
      }
    }
    onActivate() {
      window.addEventListener("keydown", this._onKey);
    }
    onDeactivate() {
      window.removeEventListener("keydown", this._onKey);
    }
    onDestroy() {
      if (_BallSpawner.instance === this)
        _BallSpawner.instance = null;
    }
    // --- API para club-hitter y teletransporte ----------------------------------------
    get ball() {
      return this._ball;
    }
    get body() {
      return this._body;
    }
    get radius() {
      return this.ballScale;
    }
    get isHeld() {
      return this._holdSide !== null;
    }
    /** Golpes dados a la bola actual. */
    get strokes() {
      return this._strokes;
    }
    /**
     * Lo llama club-hitter en cada contacto palo-bola. Devuelve true si cuenta como golpe nuevo
     * (lleva velocidad suficiente y ha pasado el periodo de espera del golpe anterior).
     */
    registerStroke(ballSpeed) {
      if (ballSpeed < this.minStrokeSpeed)
        return false;
      if (this._time - this._lastStroke < this.strokeCooldown)
        return false;
      this._lastStroke = this._time;
      this._strokes++;
      return true;
    }
    /** Recuerda dónde está la bola ahora: es adonde vuelve si se sale del mundo. */
    markShot() {
      if (this._ball)
        this._ball.getPositionWorld(this._lastShot);
    }
    /** Suelta y elimina la bola actual (útil al cambiar de hoyo o teletransportarse). */
    clearBall() {
      this._holdSide = null;
      this._kb = false;
      this._gripSeen = false;
      this._hasPrev = false;
      if (this._ball) {
        this._ball.destroy();
        this._ball = null;
        this._body = null;
      }
      this._strokes = 0;
      this._lastStroke = -Infinity;
    }
    // ---------------------------------------------------------------------------------
    _session() {
      return this.engine.xr?.session ?? this.engine.xrSession ?? null;
    }
    _handObj(side) {
      return side === "left" ? this.leftHand : this.rightHand;
    }
    update(dt) {
      this._time += dt;
      const session = this._session();
      if (session) {
        if (this._kb)
          this._release();
        const present = { left: false, right: false };
        for (const input of session.inputSources) {
          const side = input.handedness;
          if (side !== "left" && side !== "right")
            continue;
          const hand = this._handObj(side);
          if (!hand)
            continue;
          present[side] = true;
          const buttons = input.gamepad?.buttons;
          const b = !!buttons?.[this.buttonIndex]?.pressed;
          if (b && !this._wasB[side]) {
            this._spawn(side, hand, false);
            input.gamepad?.hapticActuators?.[0]?.pulse?.(0.4, 40);
          }
          this._wasB[side] = b;
          const grip = !!(buttons?.[0]?.pressed || buttons?.[1]?.pressed);
          if (this._ball) {
            if (this._holdSide === side) {
              if (grip)
                this._gripSeen = true;
              else if (this._gripSeen)
                this._release();
            } else if (this._holdSide === null && grip && !this._wasGrip[side]) {
              if (this._near(hand)) {
                this._attach(side, true, false);
                input.gamepad?.hapticActuators?.[0]?.pulse?.(0.4, 40);
              }
            }
          }
          this._wasGrip[side] = grip;
        }
        if (this._holdSide && !this._kb && !present[this._holdSide])
          this._release();
      }
      if (!this._ball)
        return;
      if (this._holdSide)
        this._followHand(dt);
      else
        this._checkBounds();
    }
    _near(hand) {
      hand.getPositionWorld(this._tmp);
      this._ball.getPositionWorld(this._pos);
      return vec3_exports.distance(this._tmp, this._pos) <= this.pickRadius;
    }
    _spawn(side, hand, kb) {
      if (this._ball)
        this._ball.destroy();
      this._ball = null;
      this._body = null;
      const r = this.ballScale;
      const ball = this.engine.scene.addObject();
      hand.getPositionWorld(this._pos);
      ball.setPositionWorld(this._pos);
      const visual = this.engine.scene.addObject(ball);
      visual.setScalingLocal([r, r, r]);
      visual.addComponent(MeshComponent, {
        mesh: this.ballMesh,
        material: this.ballMaterial
      });
      try {
        this._body = ball.addComponent(PhysXComponent, {
          shape: Shape.Sphere,
          extents: [r, r, r],
          kinematic: true,
          // en la mano; pasa a dinámica al soltarla
          mass: this.mass,
          bounciness: this.bounciness,
          staticFriction: this.staticFriction,
          dynamicFriction: this.dynamicFriction,
          linearDamping: this.linearDamping,
          angularDamping: this.angularDamping
        });
      } catch (err) {
        console.error(
          LOG,
          "No se pudo crear el cuerpo PhysX. \xBFEst\xE1 activado en Project Settings > Runtime?",
          err
        );
      }
      this._ball = ball;
      this._strokes = 0;
      this._lastStroke = -Infinity;
      vec3_exports.copy(this._lastShot, this._pos);
      this._attach(side, false, kb);
    }
    _attach(side, gripSeen, kb) {
      const body = this._body;
      if (body && !body.kinematic) {
        body.linearVelocity = [0, 0, 0];
        body.angularVelocity = [0, 0, 0];
        body.kinematic = true;
      }
      this._holdSide = side;
      this._kb = kb;
      this._gripSeen = gripSeen || kb;
      this._hasPrev = false;
      vec3_exports.set(this._vel, 0, 0, 0);
    }
    _followHand(dt) {
      const hand = this._handObj(this._holdSide);
      if (!hand)
        return;
      hand.getPositionWorld(this._pos);
      this._ball.setPositionWorld(this._pos);
      if (this._hasPrev && dt > 0) {
        vec3_exports.sub(this._inst, this._pos, this._prev);
        vec3_exports.scale(this._inst, this._inst, 1 / dt);
        vec3_exports.lerp(this._vel, this._vel, this._inst, 0.4);
      }
      vec3_exports.copy(this._prev, this._pos);
      this._hasPrev = true;
    }
    _release() {
      if (!this._holdSide)
        return;
      this._holdSide = null;
      this._kb = false;
      const speed = vec3_exports.length(this._vel);
      if (speed > this.maxThrowSpeed) {
        vec3_exports.scale(this._vel, this._vel, this.maxThrowSpeed / speed);
      }
      const body = this._body;
      if (body) {
        body.kinematic = false;
        body.linearVelocity = [this._vel[0], this._vel[1], this._vel[2]];
        body.angularVelocity = [0, 0, 0];
      }
      this.markShot();
    }
    _checkBounds() {
      this._ball.getPositionWorld(this._tmp);
      if (this._tmp[1] >= this.outOfBoundsY)
        return;
      if (this._body) {
        this._body.linearVelocity = [0, 0, 0];
        this._body.angularVelocity = [0, 0, 0];
      }
      this._ball.setPositionWorld(this._lastShot);
    }
  };
  var BallSpawner = _BallSpawner;
  __publicField(BallSpawner, "TypeName", "ball-spawner");
  /** El ball-spawner activo de la escena; club-hitter lo usa para encontrar la bola. */
  __publicField(BallSpawner, "instance", null);
  __publicField(BallSpawner, "Properties", {
    leftHand: Property.object(),
    rightHand: Property.object(),
    ballMesh: Property.mesh(),
    ballMaterial: Property.material(),
    ballScale: Property.float(0.0214),
    /** Índice del botón en el gamepad xr-standard: 4 = A/X, 5 = B/Y. */
    buttonIndex: Property.int(5),
    pickRadius: Property.float(0.15),
    mass: Property.float(0.0459),
    bounciness: Property.float(0.5),
    staticFriction: Property.float(0.6),
    dynamicFriction: Property.float(0.4),
    linearDamping: Property.float(0.4),
    angularDamping: Property.float(1.5),
    maxThrowSpeed: Property.float(8),
    outOfBoundsY: Property.float(-10),
    strokeCooldown: Property.float(0.6),
    minStrokeSpeed: Property.float(0.25)
  });

  // js/button.js
  var button_exports = {};
  __export(button_exports, {
    ButtonComponent: () => ButtonComponent,
    hapticFeedback: () => hapticFeedback
  });
  function hapticFeedback(object, strength, duration) {
    const input = object.getComponent(InputComponent);
    if (input && input.xrInputSource) {
      const gamepad = input.xrInputSource.gamepad;
      if (gamepad && gamepad.hapticActuators)
        gamepad.hapticActuators[0].pulse(strength, duration);
    }
  }
  var ButtonComponent = class extends Component3 {
    static onRegister(engine) {
      engine.registerComponent(AudioSource);
      engine.registerComponent(CursorTarget);
    }
    /* Position to return to when "unpressing" the button */
    returnPos = new Float32Array(3);
    start() {
      this.mesh = this.buttonMeshObject.getComponent(MeshComponent);
      this.defaultMaterial = this.mesh.material;
      this.buttonMeshObject.getTranslationLocal(this.returnPos);
      this.target = this.object.getComponent(CursorTarget) || this.object.addComponent(CursorTarget);
      if (this.clickAudio) {
        this.soundClick = this.object.addComponent(AudioSource, {
          src: this.clickAudio.source,
          hrtf: true
        });
      }
      if (this.unClickAudio) {
        this.soundUnClick = this.object.addComponent(AudioSource, {
          src: this.unClickAudio.source,
          hrtf: true
        });
      }
    }
    onActivate() {
      this.target.onHover.add(this.onHover);
      this.target.onUnhover.add(this.onUnhover);
      this.target.onDown.add(this.onDown);
      this.target.onUp.add(this.onUp);
    }
    onDeactivate() {
      this.target.onHover.remove(this.onHover);
      this.target.onUnhover.remove(this.onUnhover);
      this.target.onDown.remove(this.onDown);
      this.target.onUp.remove(this.onUp);
    }
    /* Called by 'cursor-target' */
    onHover = (_, cursor) => {
      this.mesh.material = this.hoverMaterial;
      if (cursor.type === "finger-cursor") {
        this.onDown(_, cursor);
      }
      hapticFeedback(cursor.object, 0.5, 50);
    };
    /* Called by 'cursor-target' */
    onDown = (_, cursor) => {
      this.soundClick.play();
      this.buttonMeshObject.translate([0, -0.1, 0]);
      hapticFeedback(cursor.object, 1, 20);
    };
    /* Called by 'cursor-target' */
    onUp = (_, cursor) => {
      this.soundUnClick.play();
      this.buttonMeshObject.setTranslationLocal(this.returnPos);
      hapticFeedback(cursor.object, 0.7, 20);
    };
    /* Called by 'cursor-target' */
    onUnhover = (_, cursor) => {
      this.mesh.material = this.defaultMaterial;
      if (cursor.type === "finger-cursor") {
        this.onUp(_, cursor);
      }
      hapticFeedback(cursor.object, 0.3, 50);
    };
  };
  __publicField(ButtonComponent, "TypeName", "button");
  __publicField(ButtonComponent, "Properties", {
    /** Object that has the button's mesh attached */
    buttonMeshObject: Property.object(),
    /** Material to apply when the user hovers the button */
    hoverMaterial: Property.material(),
    clickAudio: Property.audioClip(),
    unClickAudio: Property.audioClip()
  });

  // js/club-grabbable.js
  var club_grabbable_exports = {};
  __export(club_grabbable_exports, {
    ClubGrabbable: () => ClubGrabbable
  });
  var LOG2 = "[club-grabbable]";
  var SIDES = ["left", "right"];
  var SHAFT = vec3_exports.fromValues(0, 1, 0);
  var IDENTITY = quat_exports.create();
  var clamp3 = (x, a, b) => Math.min(b, Math.max(a, x));
  var _ClubGrabbable = class extends Component3 {
    init() {
      _ClubGrabbable.instances.push(this);
      this._holds = { left: null, right: null };
      this._wasPressed = { left: false, right: false };
      this._session = null;
      this.teleports = 0;
      this._initPos = vec3_exports.create();
      this._initRot = quat_exports.create();
      this._cp = vec3_exports.create();
      this._cq = quat_exports.create();
      this._cqInv = quat_exports.create();
      this._hp = vec3_exports.create();
      this._hq = quat_exports.create();
      this._tv = vec3_exports.create();
      this._tq = quat_exports.create();
      this._cl = vec3_exports.create();
      this._cur = vec3_exports.create();
      this._pos = vec3_exports.create();
      this._qOut = quat_exports.create();
      this._hpos = [vec3_exports.create(), vec3_exports.create()];
      this._qs = [quat_exports.create(), quat_exports.create()];
      this._active = [null, null];
      this._probe = { hand: null, o: vec3_exports.create(), relRot: quat_exports.create() };
      this._onKey = (e) => {
        if (e.repeat || this._xrSession())
          return;
        const side = e.code === "KeyG" ? "right" : e.code === "KeyH" ? "left" : null;
        if (!side)
          return;
        if (this._holds[side]) {
          this._release(side);
        } else {
          const hand = side === "left" ? this.leftHand : this.rightHand;
          if (hand)
            this._grab(side, hand, true);
        }
      };
    }
    start() {
      this.object.getPositionWorld(this._initPos);
      this.object.getRotationWorld(this._initRot);
      if (!this.leftHand || !this.rightHand) {
        console.warn(LOG2, "leftHand/rightHand sin asignar: solo funcionar\xE1 la mano asignada.");
      }
      if (!this.grip) {
        console.warn(LOG2, "grip sin asignar: se usa el origen del palo como centro del mango.");
      }
    }
    onActivate() {
      window.addEventListener("keydown", this._onKey);
    }
    onDeactivate() {
      window.removeEventListener("keydown", this._onKey);
    }
    onDestroy() {
      const idx = _ClubGrabbable.instances.indexOf(this);
      if (idx !== -1)
        _ClubGrabbable.instances.splice(idx, 1);
    }
    /** Suelta el palo de las manos y lo devuelve a su posición/rotación inicial. */
    resetToOrigin() {
      this._holds.left = null;
      this._holds.right = null;
      this._wasPressed.left = false;
      this._wasPressed.right = false;
      this.teleports++;
      this.object.setPositionWorld(this._initPos);
      this.object.setRotationWorld(this._initRot);
    }
    _xrSession() {
      return this.engine.xr?.session ?? this.engine.xrSession ?? null;
    }
    update() {
      const session = this._xrSession();
      if (session !== this._session) {
        this._session = session;
        if (this.debug) {
          console.log(
            LOG2,
            session ? "sesi\xF3n VR activa; mandos: " + Array.from(session.inputSources).map((i) => i.handedness).join(", ") : "sin sesi\xF3n VR: el agarre con mandos solo funciona dentro de VR (G/H en escritorio)."
          );
        }
      }
      if (session) {
        for (const side of SIDES)
          if (this._holds[side]?.kb)
            this._release(side);
        const present = { left: false, right: false };
        for (const input of session.inputSources) {
          const side = input.handedness;
          if (side !== "left" && side !== "right")
            continue;
          present[side] = true;
          const hand = side === "left" ? this.leftHand : this.rightHand;
          if (!hand)
            continue;
          const buttons = input.gamepad?.buttons;
          const pressed = !!(buttons?.[0]?.pressed || buttons?.[1]?.pressed);
          if (!this._holds[side]) {
            if (pressed)
              this._tryGrab(side, hand, input, !this._wasPressed[side]);
          } else if (!pressed) {
            this._release(side);
          }
          this._wasPressed[side] = pressed;
        }
        for (const side of SIDES) {
          if (present[side])
            continue;
          this._wasPressed[side] = false;
          if (this._holds[side])
            this._release(side);
        }
      } else {
        for (const side of SIDES) {
          if (this._holds[side] && !this._holds[side].kb)
            this._release(side);
        }
      }
      this._follow();
    }
    /** Posición (a lo largo del eje) del centro del mango, en el espacio local del palo. */
    _handleCenter() {
      const g = this.grip ?? this.object;
      g.getPositionWorld(this._tv);
      this.object.getPositionWorld(this._cp);
      this.object.getRotationWorld(this._cq);
      vec3_exports.sub(this._tv, this._tv, this._cp);
      quat_exports.invert(this._tq, this._cq);
      vec3_exports.transformQuat(this._tv, this._tv, this._tq);
      return vec3_exports.dot(this._tv, SHAFT);
    }
    /** Punto del mango (eje del palo, limitado a handleLength) más cercano a `o`. */
    _closestOnHandle(o, out) {
      const s0 = this._handleCenter();
      const h = this.handleLength / 2;
      const s = clamp3(vec3_exports.dot(o, SHAFT), s0 - h, s0 + h);
      return vec3_exports.scale(out, SHAFT, s);
    }
    /**
     * Guarda cómo está la mano respecto al palo ahora mismo:
     * - o: posición de la mano en el sistema del palo (rotación sí, escala no: en metros)
     * - relRot: rotación de la mano en el sistema del palo
     */
    _computeRel(hold) {
      this.object.getPositionWorld(this._cp);
      this.object.getRotationWorld(this._cq);
      hold.hand.getPositionWorld(this._hp);
      hold.hand.getRotationWorld(this._hq);
      quat_exports.invert(this._cqInv, this._cq);
      vec3_exports.sub(hold.o, this._hp, this._cp);
      vec3_exports.transformQuat(hold.o, hold.o, this._cqInv);
      quat_exports.multiply(hold.relRot, this._cqInv, this._hq);
    }
    /** Recalcula el agarre de las manos que ya sujetan, respecto al palo tal como está ahora. */
    _rebaseAll() {
      for (const side of SIDES) {
        const hold = this._holds[side];
        if (hold)
          this._computeRel(hold);
      }
    }
    _tryGrab(side, hand, input, verbose) {
      this._follow();
      this._probe.hand = hand;
      this._computeRel(this._probe);
      this._closestOnHandle(this._probe.o, this._cl);
      const dist3 = vec3_exports.distance(this._probe.o, this._cl);
      if (dist3 > this.grabRadius) {
        if (verbose && this.debug) {
          console.log(
            LOG2,
            `mano ${side} a ${dist3.toFixed(2)} m del mango (m\xE1x. ${this.grabRadius} m): demasiado lejos`
          );
        }
        return;
      }
      this._grab(side, hand, false);
      input?.gamepad?.hapticActuators?.[0]?.pulse?.(0.6, 60);
    }
    _grab(side, hand, kb) {
      this._follow();
      const hold = { hand, kb, o: vec3_exports.create(), relRot: quat_exports.create() };
      this._computeRel(hold);
      this._rebaseAll();
      if (this.snapToShaft || kb) {
        this._closestOnHandle(hold.o, this._cl);
        vec3_exports.copy(hold.o, this._cl);
      }
      this._holds[side] = hold;
      this.teleports++;
      if (this.debug) {
        const n = SIDES.filter((s) => this._holds[s]).length;
        console.log(LOG2, `agarrado con mano ${side} (${n} mano${n > 1 ? "s" : ""})`);
      }
    }
    _release(side) {
      if (!this._holds[side])
        return;
      this._follow();
      this._holds[side] = null;
      this._rebaseAll();
      if (this.debug)
        console.log(LOG2, `soltado con mano ${side}`);
    }
    _follow() {
      let n = 0;
      for (const side of SIDES) {
        const h = this._holds[side];
        if (!h)
          continue;
        h.hand.getPositionWorld(this._hpos[n]);
        h.hand.getRotationWorld(this._hq);
        quat_exports.invert(this._tq, h.relRot);
        quat_exports.multiply(this._qs[n], this._hq, this._tq);
        this._active[n] = h;
        n++;
      }
      if (n === 0)
        return;
      const q = this._qOut;
      if (n === 1) {
        quat_exports.copy(q, this._qs[0]);
      } else {
        quat_exports.slerp(q, this._qs[0], this._qs[1], 0.5);
        const [a, b] = this._active;
        const ds = vec3_exports.dot(b.o, SHAFT) - vec3_exports.dot(a.o, SHAFT);
        const w = clamp3((Math.abs(ds) - 0.06) / 0.12, 0, 1);
        vec3_exports.sub(this._tv, this._hpos[1], this._hpos[0]);
        const len5 = vec3_exports.length(this._tv);
        if (w > 0 && len5 > 0.02) {
          vec3_exports.scale(this._tv, this._tv, (ds < 0 ? -1 : 1) / len5);
          vec3_exports.transformQuat(this._cur, SHAFT, q);
          quat_exports.rotationTo(this._tq, this._cur, this._tv);
          quat_exports.slerp(this._tq, IDENTITY, this._tq, w);
          quat_exports.multiply(q, this._tq, q);
        }
      }
      quat_exports.normalize(q, q);
      vec3_exports.set(this._pos, 0, 0, 0);
      for (let i = 0; i < n; i++) {
        vec3_exports.transformQuat(this._tv, this._active[i].o, q);
        vec3_exports.sub(this._tv, this._hpos[i], this._tv);
        vec3_exports.add(this._pos, this._pos, this._tv);
      }
      vec3_exports.scale(this._pos, this._pos, 1 / n);
      this.object.setPositionWorld(this._pos);
      this.object.setRotationWorld(q);
    }
  };
  var ClubGrabbable = _ClubGrabbable;
  __publicField(ClubGrabbable, "TypeName", "club-grabbable");
  /** Todas las instancias activas en la escena (para poder resetearlas al teletransportarse). */
  __publicField(ClubGrabbable, "instances", []);
  __publicField(ClubGrabbable, "Properties", {
    grip: Property.object(),
    leftHand: Property.object(),
    rightHand: Property.object(),
    /** Distancia máxima (m) entre la mano y el mango (medida hasta el eje del palo). */
    grabRadius: Property.float(0.2),
    /** Longitud (m) de la zona del mango por la que se puede agarrar, centrada en Grip. */
    handleLength: Property.float(0.35),
    /** true: al agarrar, la mano se coloca justo sobre el eje del mango. */
    snapToShaft: Property.bool(true),
    /** Escribe en la consola qué pasa (sesión VR, distancia al mango, avisos). */
    debug: Property.bool(true)
  });

  // js/club-hitter.js
  var club_hitter_exports = {};
  __export(club_hitter_exports, {
    ClubHitter: () => ClubHitter
  });
  var LOG3 = "[club-hitter]";
  var clamp4 = (x, a, b) => Math.min(b, Math.max(a, x));
  var ClubHitter = class extends Component3 {
    init() {
      this._spawner = null;
      this._grabbable = null;
      this._ballRef = null;
      this._has = false;
      this._hasB = false;
      this._tp = 0;
      this._hc = vec3_exports.create();
      this._hh = vec3_exports.create();
      this._p0 = vec3_exports.create();
      this._p1 = vec3_exports.create();
      this._q0 = quat_exports.create();
      this._q1 = quat_exports.create();
      this._b0 = vec3_exports.create();
      this._b1 = vec3_exports.create();
      this._pt = vec3_exports.create();
      this._qt = quat_exports.create();
      this._qi = quat_exports.create();
      this._dq = quat_exports.create();
      this._bt = vec3_exports.create();
      this._l = vec3_exports.create();
      this._d = vec3_exports.create();
      this._n = vec3_exports.create();
      this._c = vec3_exports.create();
      this._vh = vec3_exports.create();
      this._vo = vec3_exports.create();
      this._om = vec3_exports.create();
      this._rv = vec3_exports.create();
      this._vb = vec3_exports.create();
      this._np = vec3_exports.create();
      this._h0 = vec3_exports.create();
      this._h1 = vec3_exports.create();
    }
    update(dt) {
      if (!this._spawner) {
        this._spawner = this.ballSpawner?.getComponent("ball-spawner") ?? BallSpawner.instance ?? null;
      }
      if (!this._grabbable) {
        this._grabbable = this.object.getComponent("club-grabbable");
      }
      const sp = this._spawner;
      vec3_exports.set(this._hc, this.headX, this.headY, this.headZ);
      vec3_exports.set(this._hh, this.halfX, this.halfY, this.halfZ);
      this.object.getPositionWorld(this._p1);
      this.object.getRotationWorld(this._q1);
      const ball = sp?.ball ?? null;
      const body = sp?.body ?? null;
      const free = !!ball && !!body && !sp.isHeld;
      if (ball !== this._ballRef) {
        this._ballRef = ball;
        this._hasB = false;
      }
      const tp = this._grabbable?.teleports ?? 0;
      const continuous = this._has && dt > 0 && tp === this._tp;
      if (free) {
        ball.getPositionWorld(this._b1);
        if (!this._hasB)
          vec3_exports.copy(this._b0, this._b1);
        if (continuous)
          this._sweep(dt, sp, ball, body);
      }
      vec3_exports.copy(this._p0, this._p1);
      quat_exports.copy(this._q0, this._q1);
      this._tp = tp;
      this._has = true;
      if (free) {
        ball.getPositionWorld(this._b0);
        this._hasB = true;
      } else {
        this._hasB = false;
      }
    }
    _sweep(dt, sp, ball, body) {
      const r = sp.radius;
      const hx = this._hh[0];
      const hy = this._hh[1];
      const hz = this._hh[2];
      vec3_exports.transformQuat(this._h0, this._hc, this._q0);
      vec3_exports.add(this._h0, this._h0, this._p0);
      vec3_exports.transformQuat(this._h1, this._hc, this._q1);
      vec3_exports.add(this._h1, this._h1, this._p1);
      const travel = vec3_exports.distance(this._h0, this._h1) + vec3_exports.distance(this._b0, this._b1);
      const stepLen = Math.max(4e-3, 0.5 * Math.min(hx, hy, hz, r));
      const steps = clamp4(Math.ceil(travel / stepLen), 1, 60);
      vec3_exports.sub(this._vo, this._p1, this._p0);
      vec3_exports.scale(this._vo, this._vo, 1 / dt);
      quat_exports.invert(this._qi, this._q0);
      quat_exports.multiply(this._dq, this._q1, this._qi);
      if (this._dq[3] < 0)
        quat_exports.scale(this._dq, this._dq, -1);
      const s = Math.hypot(this._dq[0], this._dq[1], this._dq[2]);
      if (s > 1e-6) {
        const w = 2 * Math.atan2(s, this._dq[3]) / dt;
        vec3_exports.set(this._om, this._dq[0] / s * w, this._dq[1] / s * w, this._dq[2] / s * w);
      } else {
        vec3_exports.set(this._om, 0, 0, 0);
      }
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        vec3_exports.lerp(this._pt, this._p0, this._p1, t);
        quat_exports.slerp(this._qt, this._q0, this._q1, t);
        vec3_exports.lerp(this._bt, this._b0, this._b1, t);
        vec3_exports.sub(this._l, this._bt, this._pt);
        quat_exports.invert(this._qi, this._qt);
        vec3_exports.transformQuat(this._l, this._l, this._qi);
        vec3_exports.sub(this._l, this._l, this._hc);
        const cx = clamp4(this._l[0], -hx, hx);
        const cy = clamp4(this._l[1], -hy, hy);
        const cz = clamp4(this._l[2], -hz, hz);
        vec3_exports.set(this._d, this._l[0] - cx, this._l[1] - cy, this._l[2] - cz);
        const dist3 = vec3_exports.length(this._d);
        if (dist3 >= r)
          continue;
        let pen;
        if (dist3 > 1e-6) {
          vec3_exports.scale(this._d, this._d, 1 / dist3);
          pen = r - dist3;
        } else {
          const gx = hx - Math.abs(this._l[0]);
          const gy = hy - Math.abs(this._l[1]);
          const gz = hz - Math.abs(this._l[2]);
          vec3_exports.set(this._d, 0, 0, 0);
          if (gx <= gy && gx <= gz) {
            this._d[0] = Math.sign(this._l[0]) || 1;
            pen = r + gx;
          } else if (gy <= gz) {
            this._d[1] = Math.sign(this._l[1]) || 1;
            pen = r + gy;
          } else {
            this._d[2] = Math.sign(this._l[2]) || 1;
            pen = r + gz;
          }
        }
        vec3_exports.transformQuat(this._n, this._d, this._qt);
        vec3_exports.scaleAndAdd(this._c, this._bt, this._n, -r);
        vec3_exports.sub(this._rv, this._c, this._pt);
        vec3_exports.cross(this._vh, this._om, this._rv);
        vec3_exports.add(this._vh, this._vh, this._vo);
        body.getLinearVelocity(this._vb);
        const vrel = (this._vb[0] - this._vh[0]) * this._n[0] + (this._vb[1] - this._vh[1]) * this._n[1] + (this._vb[2] - this._vh[2]) * this._n[2];
        if (vrel < 0) {
          const mb = body.mass;
          const k = (1 + this.restitution) * this.headMass / (this.headMass + mb);
          vec3_exports.scaleAndAdd(this._vb, this._vb, this._n, -k * vrel);
          const speed = vec3_exports.length(this._vb);
          if (speed > this.maxBallSpeed) {
            vec3_exports.scale(this._vb, this._vb, this.maxBallSpeed / speed);
          }
          body.linearVelocity = [this._vb[0], this._vb[1], this._vb[2]];
          const counted = sp.registerStroke(vec3_exports.length(this._vb));
          if (counted)
            sp.markShot();
          if (this.debug) {
            console.log(
              LOG3,
              `contacto: cabeza ${vec3_exports.length(this._vh).toFixed(2)} m/s -> bola ${vec3_exports.length(this._vb).toFixed(2)} m/s` + (counted ? ` | GOLPE ${sp.strokes}` : " | no cuenta (repetido o muy suave)")
            );
          }
        }
        vec3_exports.scaleAndAdd(this._np, this._bt, this._n, pen + 5e-4);
        body.getLinearVelocity(this._vb);
        vec3_exports.scaleAndAdd(this._np, this._np, this._vb, (1 - t) * dt);
        ball.setPositionWorld(this._np);
        return;
      }
    }
  };
  __publicField(ClubHitter, "TypeName", "club-hitter");
  __publicField(ClubHitter, "Properties", {
    ballSpawner: Property.object(),
    headX: Property.float(0),
    headY: Property.float(-0.636),
    headZ: Property.float(0.356),
    halfX: Property.float(0.021),
    halfY: Property.float(0.061),
    halfZ: Property.float(0.088),
    headMass: Property.float(0.5),
    restitution: Property.float(0.75),
    maxBallSpeed: Property.float(8),
    debug: Property.bool(false)
  });

  // js/controller-ray.js
  var controller_ray_exports = {};
  __export(controller_ray_exports, {
    ControllerRay: () => ControllerRay
  });
  var ControllerRay = class extends Component3 {
    init() {
      this._rayObj = null;
      this._rayMeshComp = null;
      this._dotObj = null;
      this._dotMeshComp = null;
      this._cursor = null;
      this._interactor = null;
      this._side = null;
      this._origin = vec3_exports.create();
    }
    start() {
      if (!this.rayMesh || !this.defaultMaterial) {
        console.warn("[controller-ray] Asigna rayMesh y defaultMaterial en el Inspector.");
        return;
      }
      const h = (this.handedness || "").trim().toLowerCase();
      if (h === "left" || h === "right") {
        this._side = h;
      } else {
        const name = (this.object.name || "").toLowerCase();
        if (name.includes("left"))
          this._side = "left";
        else if (name.includes("right"))
          this._side = "right";
      }
      this._rayObj = this.engine.scene.addObject(this.object);
      this._rayMeshComp = this._rayObj.addComponent(MeshComponent, {
        mesh: this.rayMesh,
        material: this.defaultMaterial
      });
      if (this.dotMesh) {
        this._dotObj = this.engine.scene.addObject(this.object);
        this._dotMeshComp = this._dotObj.addComponent(MeshComponent, {
          mesh: this.dotMesh,
          material: this.hoverMaterial || this.defaultMaterial
        });
        this._dotObj.setScalingLocal([this.dotScale, this.dotScale, this.dotScale]);
      }
      this._cursor = this.object.getComponent("cursor");
      this._interactor = this.object.getComponent("interactor");
    }
    /** Devuelve true si este mando está sujetando el palo, la bola u otro objeto interactivo. */
    _isHoldingSomething() {
      const sp = BallSpawner.instance;
      if (sp && sp._holdSide && (!this._side || sp._holdSide === this._side)) {
        return true;
      }
      for (const club of ClubGrabbable.instances) {
        if (!club._holds)
          continue;
        if (this._side) {
          if (club._holds[this._side])
            return true;
        } else if (club._holds.left?.hand === this.object || club._holds.right?.hand === this.object) {
          return true;
        }
      }
      if (!this._interactor) {
        this._interactor = this.object.getComponent("interactor");
      }
      if (this._interactor) {
        if (this._interactor.grabbing || this._interactor.grabbedObject) {
          return true;
        }
      }
      return false;
    }
    update() {
      if (!this._rayObj)
        return;
      const session = this.engine.xr?.session ?? this.engine.xrSession ?? null;
      const inVR = !this.onlyInVR || Boolean(session);
      const holding = this.hideWhenGrabbing && this._isHoldingSomething();
      const visible = inVR && !holding;
      this._rayObj.active = visible;
      if (this._dotObj)
        this._dotObj.active = visible;
      if (!visible)
        return;
      if (!this._cursor)
        this._cursor = this.object.getComponent("cursor");
      let length5 = this.maxLength;
      let isHovering = false;
      if (this._cursor && this._cursor.hoveringObject) {
        isHovering = true;
        if (this._cursor.cursorPos) {
          this.object.getPositionWorld(this._origin);
          const dist3 = vec3_exports.distance(this._origin, this._cursor.cursorPos);
          if (dist3 > 0.02 && dist3 < this.maxLength) {
            length5 = dist3;
          }
        }
      }
      const half = length5 * 0.5;
      this._rayObj.setPositionLocal([0, 0, -half]);
      this._rayObj.setScalingLocal([this.thickness, this.thickness, half]);
      if (this._dotObj) {
        this._dotObj.setPositionLocal([0, 0, -length5]);
        const s = isHovering ? this.dotScale * 1.4 : this.dotScale;
        this._dotObj.setScalingLocal([s, s, s]);
      }
      const mat = isHovering && this.hoverMaterial ? this.hoverMaterial : this.defaultMaterial;
      if (this._rayMeshComp && this._rayMeshComp.material !== mat) {
        this._rayMeshComp.material = mat;
      }
      if (this._dotMeshComp && this._dotMeshComp.material !== mat) {
        this._dotMeshComp.material = mat;
      }
    }
  };
  __publicField(ControllerRay, "TypeName", "controller-ray");
  __publicField(ControllerRay, "Properties", {
    /** Lado del mando: 'left' o 'right' (si se deja vacío intenta deducirlo del nombre del objeto). */
    handedness: Property.string(""),
    rayMesh: Property.mesh(),
    dotMesh: Property.mesh(),
    defaultMaterial: Property.material(),
    hoverMaterial: Property.material(),
    maxLength: Property.float(5),
    thickness: Property.float(4e-3),
    dotScale: Property.float(0.012),
    onlyInVR: Property.bool(true),
    hideWhenGrabbing: Property.bool(true)
  });

  // js/golf-hole.js
  var golf_hole_exports = {};
  __export(golf_hole_exports, {
    GolfHole: () => GolfHole
  });

  // js/hud-canvas.js
  var hud_canvas_exports = {};
  __export(hud_canvas_exports, {
    HudCanvas: () => HudCanvas
  });
  var LOG4 = "[hud-canvas]";
  var _HudCanvas = class extends Component3 {
    init() {
      _HudCanvas.instance = this;
      this._totalStrokes = 0;
      this._holesPlayed = 0;
      this._popupLines = [];
      this._popupTimer = 0;
      this._domEl = null;
      this._totalObj = null;
      this._totalComp = null;
      this._popupObj = null;
      this._popupComp = null;
      this._dirty = true;
    }
    start() {
      this._setupVrTexts();
      if (this.useDomInDesktop) {
        this._createDomOverlay();
      }
      this._refreshAll();
      this._dirty = false;
    }
    onDestroy() {
      if (_HudCanvas.instance === this)
        _HudCanvas.instance = null;
      if (this._totalObj && !this.vrTotalText) {
        this._totalObj.destroy();
      }
      if (this._popupObj && !this.vrPopupText) {
        this._popupObj.destroy();
      }
      this._totalObj = null;
      this._popupObj = null;
      if (this._domEl && this._domEl.parentNode) {
        this._domEl.parentNode.removeChild(this._domEl);
        this._domEl = null;
      }
    }
    _inVR() {
      return Boolean(this.engine.xr?.session ?? this.engine.xrSession);
    }
    _setupVrTexts() {
      if (!this.vrHead) {
        console.warn(LOG4, "Asigna `vrHead` (EyeLeft) en el Inspector para ver el texto en VR.");
        return;
      }
      if (this.vrTotalText) {
        this._totalObj = this.vrTotalText;
        this._totalObj.parent = this.vrHead;
        this._totalComp = this._totalObj.getComponent(TextComponent);
      } else if (this.textMaterial) {
        this._totalObj = this.engine.scene.addObject(this.vrHead);
        this._totalComp = this._totalObj.addComponent(TextComponent, {
          material: this.textMaterial,
          text: "",
          alignment: Alignment.Left,
          verticalAlignment: VerticalAlignment.Top
        });
      }
      if (this._totalObj) {
        this._totalObj.setPositionLocal([this.totalOffsetX, this.totalOffsetY, -this.distance]);
        this._totalObj.setScalingLocal([this.totalScale, this.totalScale, this.totalScale]);
      }
      if (this.vrPopupText) {
        this._popupObj = this.vrPopupText;
        this._popupObj.parent = this.vrHead;
        this._popupComp = this._popupObj.getComponent(TextComponent);
      } else if (this.textMaterial) {
        this._popupObj = this.engine.scene.addObject(this.vrHead);
        this._popupComp = this._popupObj.addComponent(TextComponent, {
          material: this.textMaterial,
          text: "",
          alignment: Alignment.Center,
          verticalAlignment: VerticalAlignment.Middle
        });
      }
      if (this._popupObj) {
        this._popupObj.setPositionLocal([0, this.popupOffsetY, -this.distance]);
        this._popupObj.setScalingLocal([this.popupScale, this.popupScale, this.popupScale]);
        this._popupObj.active = false;
      }
      if (!this._totalComp && !this._popupComp) {
        console.warn(
          LOG4,
          "Asigna `textMaterial` (un material con shader Text) o los objetos `vrTotalText` / `vrPopupText` para mostrar texto en VR."
        );
      }
    }
    _createDomOverlay() {
      if (typeof document === "undefined")
        return;
      const container = document.createElement("div");
      container.id = "minigolf-hud-overlay";
      container.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:9999;font-family:sans-serif;";
      container.innerHTML = `
            <div id="mg-hud-total" style="
                position:absolute;top:16px;left:16px;
                background:rgba(15,23,42,0.82);
                border:2px solid rgba(255,255,255,0.25);
                border-radius:12px;padding:10px 16px;
                color:#e2e8f0;line-height:1.35;">
                <div style="font-weight:700;font-size:18px;">Total golpes: <span id="mg-total-strokes">0</span></div>
                <div style="font-size:14px;color:#94a3b8;">Hoyos jugados: <span id="mg-total-holes">0</span></div>
            </div>
            <div id="mg-hud-popup" style="
                display:none;position:absolute;top:50%;left:50%;
                transform:translate(-50%,-50%);
                background:rgba(15,23,42,0.9);
                border:3px solid #38bdf8;
                border-radius:16px;padding:18px 28px;
                color:#ffffff;text-align:center;min-width:260px;">
            </div>
        `;
      document.body.appendChild(container);
      this._domEl = container;
    }
    _refreshAll() {
      const inVR = this._inVR();
      if (this._domEl) {
        this._domEl.style.display = inVR ? "none" : "block";
        const strokesEl = this._domEl.querySelector("#mg-total-strokes");
        const holesEl = this._domEl.querySelector("#mg-total-holes");
        if (strokesEl)
          strokesEl.textContent = String(this._totalStrokes);
        if (holesEl)
          holesEl.textContent = String(this._holesPlayed);
        const popupEl = this._domEl.querySelector("#mg-hud-popup");
        if (popupEl) {
          if (this._popupLines.length > 0) {
            popupEl.style.display = "block";
            popupEl.innerHTML = this._popupLines.map(
              (line, i) => i === 0 ? `<div style="font-size:28px;font-weight:700;color:#38bdf8;margin-bottom:6px;">${line}</div>` : `<div style="font-size:20px;margin:2px 0;">${line}</div>`
            ).join("");
          } else {
            popupEl.style.display = "none";
          }
        }
      }
      if (this._totalObj) {
        this._totalObj.active = inVR;
        if (this._totalComp) {
          this._totalComp.text = `Total golpes: ${this._totalStrokes}
Hoyos jugados: ${this._holesPlayed}`;
        }
      }
      if (this._popupObj) {
        const showPopup = inVR && this._popupLines.length > 0;
        this._popupObj.active = showPopup;
        if (showPopup && this._popupComp) {
          this._popupComp.text = this._popupLines.join("\n");
        }
      }
    }
    // --- API pública para golf-hole.js ---
    /** Suma los golpes de un hoyo y muestra el cartel temporalmente. */
    showHoleResult(lines, holeStrokes, duration = 4) {
      this._totalStrokes += holeStrokes;
      this._holesPlayed += 1;
      this._popupLines = lines;
      this._popupTimer = duration;
      this._dirty = true;
    }
    /** Reinicia el marcador total (opcional). */
    resetScore() {
      this._totalStrokes = 0;
      this._holesPlayed = 0;
      this._popupLines = [];
      this._popupTimer = 0;
      this._dirty = true;
    }
    update(dt) {
      const inVR = this._inVR();
      if (this._totalObj && this._totalObj.active !== inVR) {
        this._dirty = true;
      }
      if (this._domEl) {
        const wantDisplay = inVR ? "none" : "block";
        if (this._domEl.style.display !== wantDisplay) {
          this._dirty = true;
        }
      }
      if (this._popupTimer > 0) {
        this._popupTimer -= dt;
        if (this._popupTimer <= 0) {
          this._popupTimer = 0;
          this._popupLines = [];
          this._dirty = true;
        }
      }
      if (this._dirty) {
        this._refreshAll();
        this._dirty = false;
      }
    }
  };
  var HudCanvas = _HudCanvas;
  __publicField(HudCanvas, "TypeName", "hud-canvas");
  __publicField(HudCanvas, "instance", null);
  __publicField(HudCanvas, "Properties", {
    /** Arrastra aquí `EyeLeft` para que el texto te siga en VR. */
    vrHead: Property.object(),
    /** Material con shader `Text` (el que incluye la fuente). Se usa si no asignas vrTotalText/vrPopupText. */
    textMaterial: Property.material(),
    /** (Opcional) Objeto existente con componente `Text` para el marcador total en VR. */
    vrTotalText: Property.object(),
    /** (Opcional) Objeto existente con componente `Text` para el popup del hoyo en VR. */
    vrPopupText: Property.object(),
    /** Distancia delante de la cámara en VR (m). */
    distance: Property.float(1.2),
    /** Tamaño del texto total en VR. */
    totalScale: Property.float(0.06),
    /** Tamaño del texto popup en VR. */
    popupScale: Property.float(0.09),
    /** Posición local del marcador total en VR (esquina superior izquierda). */
    totalOffsetX: Property.float(-0.42),
    totalOffsetY: Property.float(0.24),
    /** Posición local vertical del popup del hoyo en VR. */
    popupOffsetY: Property.float(0.02),
    /** Si es true, muestra el HUD en HTML sobre la pantalla en modo escritorio (sin VR). */
    useDomInDesktop: Property.bool(true)
  });

  // js/golf-hole.js
  var LOG5 = "[golf-hole]";
  var UP3 = vec3_exports.fromValues(0, 1, 0);
  var FORWARD2 = vec3_exports.fromValues(0, 0, -1);
  var GolfHole = class extends Component3 {
    init() {
      this._ball = null;
      this._scored = false;
      this._hudTimer = 0;
      this._bp = vec3_exports.create();
      this._hp = vec3_exports.create();
      this._tp = vec3_exports.create();
      this._hd = vec3_exports.create();
      this._fwd = vec3_exports.create();
      this._vb = vec3_exports.create();
      this._hq = quat_exports.create();
      this._tq = quat_exports.create();
    }
    start() {
      if (this.scoreText) {
        this.scoreText.active = false;
      }
    }
    update(dt) {
      if (this._hudTimer > 0) {
        this._hudTimer -= dt;
        if (this._hudTimer <= 0) {
          this._hideText();
        } else if (this.followCamera) {
          this._placeTextInFrontOfCamera();
        }
      }
      const sp = BallSpawner.instance;
      if (!sp)
        return;
      const ball = sp.ball;
      if (ball !== this._ball) {
        this._ball = ball;
        this._scored = false;
        if (this._hudTimer <= 0)
          this._hideText();
      }
      if (!ball)
        return;
      if (sp.isHeld) {
        if (this._scored) {
          this._scored = false;
        }
        return;
      }
      if (this._scored)
        return;
      ball.getPositionWorld(this._bp);
      this.object.getPositionWorld(this._hp);
      const dx = this._bp[0] - this._hp[0];
      const dz = this._bp[2] - this._hp[2];
      const dy = this._bp[1] - this._hp[1];
      if (Math.hypot(dx, dz) >= this.holeRadius) {
        return;
      }
      const r = sp.radius;
      const sunk = dy + r < 0 && dy > -1;
      let assisted = false;
      if (!sunk && this.assistCapture && dy < r * 1.5 && sp.body) {
        sp.body.getLinearVelocity(this._vb);
        assisted = vec3_exports.length(this._vb) < this.assistSpeed;
      }
      if (!sunk && !assisted)
        return;
      this._scored = true;
      const strokes = sp.strokes;
      if (assisted) {
        this._hideBall(sp, r);
      }
      this._teleportPlayer();
      this._showResult(strokes);
    }
    // TELETRANSPORTE
    _teleportPlayer() {
      if (!this.playerRoot || !this.teleportTarget) {
        console.warn(LOG5, "Asigna playerRoot y teleportTarget en el Inspector.");
        return;
      }
      for (const club of ClubGrabbable.instances) {
        club.resetToOrigin();
      }
      if (BallSpawner.instance) {
        BallSpawner.instance.clearBall();
      }
      const destination = vec3_exports.create();
      this.teleportTarget.getPositionWorld(destination);
      if (this.head) {
        const rootPos = vec3_exports.create();
        const headPos = vec3_exports.create();
        this.playerRoot.getPositionWorld(rootPos);
        this.head.getPositionWorld(headPos);
        destination[0] -= headPos[0] - rootPos[0];
        destination[2] -= headPos[2] - rootPos[2];
      }
      const controller = this.playerRoot.getComponent("player-controller");
      const physx = this.playerRoot.getComponent("physx");
      if (controller)
        controller.active = false;
      if (physx) {
        if (!physx.kinematic) {
          physx.linearVelocity = [0, 0, 0];
          physx.angularVelocity = [0, 0, 0];
        }
        physx.active = false;
      }
      this.playerRoot.setPositionWorld(destination);
      if (physx)
        physx.active = true;
      if (controller)
        controller.active = true;
      console.log(LOG5, "Jugador teletransportado correctamente.");
    }
    // ESCONDER BOLA AL ENTRAR EN EL HOYO
    _hideBall(sp, r) {
      const body = sp.body;
      if (body) {
        body.linearVelocity = [0, 0, 0];
        body.angularVelocity = [0, 0, 0];
        body.kinematic = true;
      }
      vec3_exports.set(
        this._tp,
        this._hp[0],
        this._hp[1] - r - 0.01,
        this._hp[2]
      );
      sp.ball.setPositionWorld(this._tp);
    }
    // COLOCAR TEXTO DELANTE DE LA CÁMARA (respaldo si no hay HudCanvas)
    _placeTextInFrontOfCamera() {
      const t = this.scoreText;
      if (!t || !this.head)
        return;
      this.head.getPositionWorld(this._hd);
      this.head.getRotationWorld(this._hq);
      vec3_exports.transformQuat(this._fwd, FORWARD2, this._hq);
      this._fwd[1] = 0;
      if (vec3_exports.length(this._fwd) > 1e-3) {
        vec3_exports.normalize(this._fwd, this._fwd);
      } else {
        vec3_exports.set(this._fwd, 0, 0, -1);
      }
      vec3_exports.scaleAndAdd(this._tp, this._hd, this._fwd, this.hudDistance);
      this._tp[1] = this._hd[1] + this.hudOffsetY;
      t.setPositionWorld(this._tp);
      const angle2 = Math.atan2(
        this._hd[0] - this._tp[0],
        this._hd[2] - this._tp[2]
      );
      quat_exports.setAxisAngle(this._tq, UP3, angle2);
      t.setRotationWorld(this._tq);
    }
    // MOSTRAR RESULTADO
    _showResult(strokes) {
      const lines = [];
      if (strokes === 1) {
        lines.push("\xA1Hoyo en uno!");
      } else {
        lines.push("\xA1Hoyo!");
      }
      lines.push(strokes === 1 ? "1 golpe" : `${strokes} golpes`);
      if (this.par > 0 && strokes > 0) {
        const diff = strokes - this.par;
        const rel = diff === 0 ? "en el par" : diff < 0 ? `${-diff} bajo par` : `${diff} sobre par`;
        lines.push(`Par ${this.par}: ${rel}`);
      }
      console.log(LOG5, lines.join(" | "));
      if (HudCanvas.instance) {
        HudCanvas.instance.showHoleResult(lines, strokes, this.displayDuration);
        return;
      }
      const t = this.scoreText;
      if (!t)
        return;
      t.active = true;
      this._hudTimer = this.displayDuration;
      this._placeTextInFrontOfCamera();
      const text = t.getComponent(TextComponent);
      if (text) {
        text.text = lines.join("\n");
      }
    }
    // OCULTAR TEXTO
    _hideText() {
      this._hudTimer = 0;
      if (this.scoreText) {
        this.scoreText.active = false;
      }
    }
  };
  __publicField(GolfHole, "TypeName", "golf-hole");
  __publicField(GolfHole, "Properties", {
    holeRadius: Property.float(0.054),
    assistCapture: Property.bool(false),
    assistSpeed: Property.float(1),
    par: Property.int(0),
    scoreText: Property.object(),
    head: Property.object(),
    // Objeto raíz del jugador
    playerRoot: Property.object(),
    // Destino del teletransporte
    teleportTarget: Property.object(),
    // Ajustes del cartel frente a la cámara
    hudDistance: Property.float(1.5),
    hudOffsetY: Property.float(-0.05),
    displayDuration: Property.float(4),
    followCamera: Property.bool(true)
  });

  // js/player-jump-gravity.js
  var player_jump_gravity_exports = {};
  __export(player_jump_gravity_exports, {
    PlayerJumpGravity: () => PlayerJumpGravity
  });
  var DOWN = vec3_exports.fromValues(0, -1, 0);
  var PlayerJumpGravity = class extends Component3 {
    init() {
      this._vy = 0;
      this._grounded = false;
      this._wasJumpBtn = false;
      this._wantJump = false;
      this._pos = vec3_exports.create();
      this._origin = vec3_exports.create();
      this._nextPos = vec3_exports.create();
      this._onKeyDown = (e) => {
        if (e.repeat)
          return;
        if (e.code === "Space") {
          this._wantJump = true;
        }
      };
    }
    onActivate() {
      window.addEventListener("keydown", this._onKeyDown);
    }
    onDeactivate() {
      window.removeEventListener("keydown", this._onKeyDown);
    }
    /** Llamable desde otros scripts si se necesita frenar la caída al teletransportarse. */
    resetVerticalVelocity() {
      this._vy = 0;
      this._wantJump = false;
    }
    _session() {
      return this.engine.xr?.session ?? this.engine.xrSession ?? null;
    }
    _checkVRJump() {
      const session = this._session();
      if (!session)
        return false;
      let pressed = false;
      for (const input of session.inputSources) {
        const buttons = input.gamepad?.buttons;
        if (buttons?.[this.vrButtonIndex]?.pressed) {
          pressed = true;
          break;
        }
      }
      const justPressed = pressed && !this._wasJumpBtn;
      this._wasJumpBtn = pressed;
      return justPressed;
    }
    _checkGrounded() {
      this.object.getPositionWorld(this._pos);
      vec3_exports.set(
        this._origin,
        this._pos[0],
        this._pos[1] + this.rayOriginOffsetY,
        this._pos[2]
      );
      const physx = this.engine.physics;
      if (!physx || typeof physx.rayCast !== "function") {
        return { grounded: true, groundY: this._pos[1] };
      }
      const maxDist = this.rayOriginOffsetY + this.groundCheckDistance;
      const hit = physx.rayCast(this._origin, DOWN, 4294967295, maxDist);
      if (hit && hit.hitCount > 0) {
        const hitDist = hit.distances[0];
        if (hitDist > 0.01) {
          const groundY = this._origin[1] - hitDist;
          return { grounded: true, groundY };
        }
      }
      return { grounded: false, groundY: null };
    }
    update(dt) {
      if (dt <= 0)
        return;
      if (this._checkVRJump()) {
        this._wantJump = true;
      }
      const physx = this.object.getComponent("physx");
      const hasDynamicPhysx = physx && !physx.kinematic && physx.active;
      const { grounded, groundY } = this._checkGrounded();
      this._grounded = grounded;
      if (this._wantJump) {
        this._wantJump = false;
        if (!this.requireGrounded || this._grounded) {
          if (hasDynamicPhysx) {
            const vel = [0, 0, 0];
            physx.getLinearVelocity(vel);
            physx.linearVelocity = [vel[0], this.jumpVelocity, vel[2]];
          } else {
            this._vy = this.jumpVelocity;
          }
          this._grounded = false;
        }
      }
      if (hasDynamicPhysx) {
        if (!this._grounded) {
          const vel = [0, 0, 0];
          physx.getLinearVelocity(vel);
          if (Math.abs(vel[1]) < 1e-3) {
            this._vy -= this.gravity * dt;
            physx.linearVelocity = [vel[0], this._vy, vel[2]];
          } else {
            this._vy = vel[1];
          }
        } else {
          this._vy = 0;
        }
        return;
      }
      if (!this._grounded) {
        this._vy -= this.gravity * dt;
      } else if (this._vy < 0) {
        this._vy = 0;
      }
      if (this._vy !== 0) {
        this.object.getPositionWorld(this._pos);
        let newY = this._pos[1] + this._vy * dt;
        if (groundY !== null && newY < groundY && this._vy < 0) {
          newY = groundY;
          this._vy = 0;
        }
        vec3_exports.set(this._nextPos, this._pos[0], newY, this._pos[2]);
        this.object.setPositionWorld(this._nextPos);
      }
    }
  };
  __publicField(PlayerJumpGravity, "TypeName", "player-jump-gravity");
  __publicField(PlayerJumpGravity, "Properties", {
    /** Altura del salto en metros/segundo de impulso vertical inicial. */
    jumpVelocity: Property.float(5),
    /** Gravedad aplicada (m/s²). */
    gravity: Property.float(9.81),
    /** Distancia máxima hacia abajo (m) desde el origen del jugador para detectar suelo. */
    groundCheckDistance: Property.float(0.25),
    /** Altura extra (m) sobre el origen desde la que sale el rayo hacia abajo. */
    rayOriginOffsetY: Property.float(0.15),
    /** Índice del botón de salto en el gamepad xr-standard: 4 = A/X, 5 = B/Y. */
    vrButtonIndex: Property.int(4),
    /** Permitir saltar solo cuando está en el suelo. */
    requireGrounded: Property.bool(true)
  });

  // js/stroke-counter-text.js
  var stroke_counter_text_exports = {};
  __export(stroke_counter_text_exports, {
    StrokeCounterText: () => StrokeCounterText
  });
  var StrokeCounterText = class extends Component3 {
    init() {
      this._text = null;
      this._lastStrokes = -1;
      this._lastVisible = null;
    }
    start() {
      this._text = this.object.getComponent(TextComponent);
      if (!this._text) {
        console.warn("[stroke-counter-text] Este objeto no tiene un componente Text.");
      }
      this._updateText();
    }
    update() {
      this._updateText();
    }
    _updateText() {
      if (!this._text)
        return;
      const sp = BallSpawner.instance;
      const hasBall = Boolean(sp?.ball);
      const visible = !this.hideWhenNoBall || hasBall;
      if (visible !== this._lastVisible) {
        this._lastVisible = visible;
        this._text.active = visible;
      }
      if (!visible)
        return;
      const strokes = sp ? sp.strokes : 0;
      if (strokes !== this._lastStrokes) {
        this._lastStrokes = strokes;
        this._text.text = `${this.prefix}${strokes}${this.suffix}`;
      }
    }
  };
  __publicField(StrokeCounterText, "TypeName", "stroke-counter-text");
  __publicField(StrokeCounterText, "Properties", {
    /** Texto que aparece delante del número. */
    prefix: Property.string("Golpes: "),
    /** Texto opcional que aparece detrás del número. */
    suffix: Property.string(""),
    /** Si es true, oculta el texto cuando no hay ninguna bola en juego. */
    hideWhenNoBall: Property.bool(false)
  });

  // js/teleport-menu.js
  var teleport_menu_exports = {};
  __export(teleport_menu_exports, {
    TeleportMenu: () => TeleportMenu
  });
  var TeleportMenu = class extends Component3 {
    start() {
      this._target = this.object.getComponent("cursor-target");
      if (!this._target) {
        console.warn("Falta Cursor Target en el bot\xF3n");
        return;
      }
      this._onClick = () => this.teleport();
      this._target.onClick.add(this._onClick);
    }
    onDestroy() {
      if (this._target && this._onClick) {
        this._target.onClick.remove(this._onClick);
      }
    }
    teleport() {
      if (!this.playerRoot)
        return;
      for (const club of ClubGrabbable.instances) {
        club.resetToOrigin();
      }
      if (BallSpawner.instance) {
        BallSpawner.instance.clearBall();
      }
      const target = vec3_exports.fromValues(
        this.destinationX,
        this.destinationY,
        this.destinationZ
      );
      if (this.head) {
        const rootPos = vec3_exports.create();
        const headPos = vec3_exports.create();
        this.playerRoot.getPositionWorld(rootPos);
        this.head.getPositionWorld(headPos);
        target[0] -= headPos[0] - rootPos[0];
        target[2] -= headPos[2] - rootPos[2];
      }
      const controller = this.playerRoot.getComponent("player-controller");
      const physx = this.playerRoot.getComponent("physx");
      if (controller)
        controller.active = false;
      if (physx) {
        if (!physx.kinematic) {
          physx.linearVelocity = [0, 0, 0];
          physx.angularVelocity = [0, 0, 0];
        }
        physx.active = false;
      }
      this.playerRoot.setPositionWorld(target);
      if (physx)
        physx.active = true;
      if (controller)
        controller.active = true;
    }
  };
  __publicField(TeleportMenu, "TypeName", "teleport-menu");
  __publicField(TeleportMenu, "Properties", {
    playerRoot: Property.object(),
    head: Property.object(),
    destinationX: Property.float(0),
    destinationY: Property.float(0),
    destinationZ: Property.float(0)
  });

  // cache/playground/js/_editor_index.js
  _registerEditor(dist_exports);
  _registerEditor(dist_exports2);
  _registerEditor(ball_spawner_exports);
  _registerEditor(button_exports);
  _registerEditor(club_grabbable_exports);
  _registerEditor(club_hitter_exports);
  _registerEditor(controller_ray_exports);
  _registerEditor(golf_hole_exports);
  _registerEditor(hud_canvas_exports);
  _registerEditor(player_jump_gravity_exports);
  _registerEditor(stroke_counter_text_exports);
  _registerEditor(teleport_menu_exports);
})();
