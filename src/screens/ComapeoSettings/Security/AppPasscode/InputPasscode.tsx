import {useEffect, useState} from 'react';
import {KeyboardAvoidingView, type TextInputInstance} from 'react-native';
import {defineMessages, useIntl} from 'react-intl';
import {useBlurOnFulfill} from 'react-native-confirmation-code-field';

import {useNavigationFromRoot} from '../../../../hooks/useNavigationWithTypes';
import {RED} from '../../../../lib/styles';
import {
  SecondaryButton,
  PrimaryButton,
} from '../../../../sharedComponents/Buttons';
import {
  CELL_COUNT,
  PasscodeInput,
} from '../../../../sharedComponents/PasscodeInput';
import {ScreenContentWithButtonDock} from '../../../../sharedComponents/ScreenContentWithButtonDock/ScreenContentWithButtonDock';
import {HeaderText} from '../../../../sharedComponents/Text/HeaderText';
import {BodyText} from '../../../../sharedComponents/Text/BodyText';

const m = defineMessages({
  button: {
    id: 'screens.AppPasscode.NewPasscode.InputPasscodeScreen.button',
    defaultMessage: 'Next',
  },
  cancel: {
    id: 'screens.AppPasscode.InputPasscodeScreen.cancel',
    defaultMessage: 'Cancel',
  },
});

interface InputPasscodeProps {
  title: string;
  subtitle: string;
  errorMessage: string;
  validate: (pass: string) => void | boolean;
  showPasscodeValues?: boolean;
  error: boolean;
  hideError: () => void;
  showNext?: boolean;
}

export const InputPasscode = ({
  validate,
  title,
  subtitle,
  errorMessage,
  showPasscodeValues,
  error,
  hideError,
  showNext = true,
}: InputPasscodeProps) => {
  const {formatMessage: t} = useIntl();
  const [inputValue, setInputValue] = useState('');

  const inputRef = useBlurOnFulfill({
    value: inputValue,
    cellCount: CELL_COUNT,
  });

  useEffect(() => {
    if (error) {
      // useBlurOnFulfill's generic defaults to the TextInput component type,
      // which (as of RN 0.88's stricter types) no longer exposes instance
      // methods; the ref it returns is a real TextInputInstance at runtime.
      (inputRef.current as TextInputInstance | null)?.focus();
    }
  }, [error, inputRef]);

  function updateInput(newVal: string) {
    if (error) hideError();
    setInputValue(newVal);
    if (!showNext && newVal.length === 5) {
      validate(newVal);
      setInputValue('');
    }
  }

  const {popTo, navigate} = useNavigationFromRoot();

  return (
    <KeyboardAvoidingView
      style={{flex: 1}}
      behavior="padding"
      keyboardVerticalOffset={100}>
      <ScreenContentWithButtonDock
        contentContainerStyle={{gap: 20}}
        topButton={
          showNext && (
            <PrimaryButton
              fullSize
              onPress={() => {
                if (validate(inputValue)) {
                  navigate('ConfirmPasscodeSheet', {
                    passcode: inputValue,
                  });
                }
              }}
              text={t(m.button)}
            />
          )
        }

        bottomButton={
          <SecondaryButton
            fullSize
            onPress={() => {
              popTo('Security');
            }}
            text={t(m.cancel)}
          />
        }>
        <HeaderText variant="header1" style={{textAlign: 'center'}}>
          {title}
        </HeaderText>
        <BodyText style={{textAlign: 'center'}}>{subtitle}</BodyText>

        <PasscodeInput
          testID="SETTINGS.passcode-inp"
          error={error}
          ref={inputRef}
          inputValue={inputValue}
          onChangeTextWithValidation={updateInput}
          maskValues={!showPasscodeValues}
        />

        {error && (
          <HeaderText
            variant="header5"
            style={{textAlign: 'center', color: RED}}>
            {errorMessage}
          </HeaderText>
        )}
      </ScreenContentWithButtonDock>
    </KeyboardAvoidingView>
  );
};
