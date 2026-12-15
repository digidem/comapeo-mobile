import {expect} from '@wdio/globals';
import {describe, it, before} from 'mocha';
import {byTextMatches, byResourceId, byText} from '../../utils/selectors';

describe('Tracks - View and Edit Saved Track', () => {
  before(async () => {
    const obsListTab = await $('~Go to observations list.');
    await obsListTab.click();

    const trackItem = await $(byText('Track'));
    await expect(trackItem).toBeDisplayed();
    await trackItem.click();
  });

  it('shows the saved track with expected observations', async () => {
    await expect($(byTextMatches('Observations'))).toBeDisplayed();

    for (const category of ['Clay', 'Gathering Site', 'Lake']) {
      const observation = await $(byTextMatches(category));
      // The default swipe starts at the bottom edge, where the delete button is, which takes the touch as a press
      await observation.scrollIntoView({percent: 0.5});
      await expect(observation).toBeDisplayed();
    }
  });

  it('opens edit screen and modifies the description', async () => {
    const editBtn = await $(byResourceId('editButton'));
    await editBtn.click();

    const notesField = await $(byResourceId('trackDescriptionField'));
    await notesField.click();
    await notesField.setValue('This is a test edit of the track description.');

    const saveBtn = await $(byResourceId('OBS.edit-save-btn'));
    await saveBtn.click();

    await expect(
      $(byTextMatches('This is a test edit of the track description.')),
    ).toBeDisplayed();

    const backButton = await $(byResourceId('MAIN.header-back-btn'));
    await backButton.click();
  });
  it('displays the associated Track in the Observation Detail View', async () => {
    const lakeObs = await $(byTextMatches('Lake'));
    await lakeObs.click();

    await expect($(byTextMatches('Track'))).toBeDisplayed();

    const trackDuration = await $(byTextMatches('[0-9]{2}:[0-9]{2}:[0-9]{2}'));
    await trackDuration.scrollIntoView({percent: 0.5});
    await expect(trackDuration).toBeDisplayed();

    const backBtn = await $(byResourceId('MAIN.header-back-btn'));
    await backBtn.click();
    await $('~Go to map.').click();
  });
});
