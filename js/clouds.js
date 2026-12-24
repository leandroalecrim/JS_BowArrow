// The strange clouds of level 12. As in the original, arrows pass behind them unharmed: they only
// hide where an arrow is.
function createClouds(level) {
  const { w, h } = SPRITES.cloud;
  return Array.from({ length: PRISON_CLOUDS }, (_, i) => ({ ...prisonColumn(i, h, level), w, h, motionTime: i * 0.4 }));
}
function updateClouds(dt) {
  for (const cloud of clouds) {
    cloud.motionTime += dt;
    movePrison(cloud, dt);
  }
}
