import {describe, before} from 'mocha';

describe('CoMapeo E2E Flow', function () {
  // Don't wait for the screen to go idle: it sometimes never does while recording a track
  before(async () => {
    await driver.updateSettings({waitForIdleTimeout: 0});
  });

  require('../onboarding/helper/minimal-onboarding-setup.test');
  require('./start-track.test');
  require('./no-movement-track.test');
  // require('./view-edit-track.test');
});
