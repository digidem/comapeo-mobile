import {expect} from '@wdio/globals';
import {describe, it} from 'mocha';
import {byResourceId, byTextMatches} from '../../utils/selectors';
import {dismissKeyboard} from '../../utils/touchActions';
import {checkForElementGone} from '../../utils/checkForGone';
import {handleGPSAlert} from '../../utils/alerts';

describe('Observations - Edit Observation Flow', () => {
  it('should open editable observation and navigate to edit screen', async () => {
    const caveItem = await $(byTextMatches('Cave'));
    await caveItem.click();
    await expect($(byTextMatches('Cave'))).toBeDisplayed();

    const editBtn = await $(byResourceId('editButton'));
    await editBtn.click();

    await expect($(byTextMatches('Edit Observation'))).toBeDisplayed();
    await expect($(byTextMatches('Change'))).toBeDisplayed();
    await expect($(byResourceId('OBS.description-inp'))).toBeDisplayed();
  });

  it('should update description and collapse keyboard', async () => {
    const descriptionInput = await $(byResourceId('OBS.description-inp'));
    await descriptionInput.click();
    await descriptionInput.setValue('Updated description');
    await dismissKeyboard();
    await checkForElementGone(byResourceId('OBS.add-photo-btn-keyboard'));
  });

  it('should navigate to details screen and complete a question', async () => {
    const addDetailsBtn = await $(byResourceId('OBS.add-details-btn'));
    await addDetailsBtn.click();
    await expect($(byTextMatches('Question [0-9] of [0-9]'))).toBeDisplayed();

    const detailInput = await $(byResourceId('OBS.text-inp'));
    await detailInput.setValue('New detail');
    const backBtn = await $(byResourceId('MAIN.header-back-btn'));
    await backBtn.click();
  });

  it('should save updated observation and return to view screen', async () => {
    const saveBtn = await $(byResourceId('OBS.edit-save-btn'));
    await saveBtn.click();
    await driver.pause(1000);
    await handleGPSAlert();

    await expect($(byTextMatches('Cave'))).toBeDisplayed();
    await expect($(byTextMatches('Updated description'))).toBeDisplayed();
    const newDetail = await $(byTextMatches('New detail'));
    // The default swipe starts at the bottom edge, where the delete and share buttons are, which takes the touch as a press
    await newDetail.scrollIntoView({percent: 0.5});
    await expect(newDetail).toBeDisplayed();
    await $(byResourceId('MAIN.header-back-btn')).click();
  });

  it('should discard changes when user chooses not to save', async () => {
    const caveItem = await $(byTextMatches('Cave'));
    await caveItem.click();
    const editBtn = await $(byResourceId('editButton'));
    await editBtn.click();

    const descriptionInput = await $(byResourceId('OBS.description-inp'));
    await descriptionInput.click();
    await descriptionInput.setValue('This will be discarded');
    await driver.hideKeyboard();

    const closeIcon = await $(byResourceId('close-icon'));
    await closeIcon.click();
    const discardBtn = await $(byResourceId('OBS.discard-obs-btn'));
    await discardBtn.click();

    await expect($(byTextMatches('Updated description'))).toBeDisplayed();
    await expect(
      $(byTextMatches('This will be discarded')),
    ).not.toBeDisplayed();
    await $(byResourceId('MAIN.header-back-btn')).click();
  });
});
