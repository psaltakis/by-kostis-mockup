var sky = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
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
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var stdin_exports = {};
  __export(stdin_exports, {
    skyAt: () => skyAt
  });
  function skyAt(now) {
    const rad = Math.PI / 180;
    const latitude = 35.24;
    const longitude = 25.16;
    const start = Date.UTC(now.getUTCFullYear(), 0, 0);
    const day = (now.getTime() - start) / 864e5;
    const tilt = -23.44 * Math.cos(360 / 365.24 * (day + 10) * rad);
    const turn = 360 / 365.24 * (day - 81) * rad;
    const ahead = 9.87 * Math.sin(2 * turn) - 7.53 * Math.cos(turn) - 1.5 * Math.sin(turn);
    const minutes = now.getUTCHours() * 60 + now.getUTCMinutes() + ahead + longitude * 4;
    const hourAngle = (minutes / 4 - 180) * rad;
    const height = Math.asin(
      Math.sin(latitude * rad) * Math.sin(tilt * rad) + Math.cos(latitude * rad) * Math.cos(tilt * rad) * Math.cos(hourAngle)
    ) / rad;
    return height > 5 ? "day" : height > -7 ? "dusk" : "night";
  }
  return __toCommonJS(stdin_exports);
})();
document.documentElement.dataset.sky = sky.skyAt(new Date())
