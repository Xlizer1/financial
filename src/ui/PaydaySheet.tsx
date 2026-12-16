import { useState } from 'react';
import type { SharedValue } from 'react-native-reanimated';

import { Button, Txt } from './parts';
import { isPayday, PaydayInput } from './PaydayInput';
import { Sheet } from './Sheet';

type Props = {
  payday: number;
  onSave: (payday: number) => Promise<unknown>;
  onClose: () => void;
  pull?: SharedValue<number>;
};

export function PaydaySheet({ payday, onSave, onClose, pull }: Props) {
  const [value, setValue] = useState(payday);
  const [failed, setFailed] = useState(false);

  return (
    <Sheet
      title="Payday"
      onClose={onClose}
      pull={pull}
      footer={
        <Button
          label="Save"
          disabled={!isPayday(value)}
          onPress={() => {
            setFailed(false);
            onSave(value).catch(() => setFailed(true));
          }}
        />
      }
    >
      <PaydayInput value={value} onChange={setValue} />
      {failed && (
        <Txt color="alert" accessibilityLiveRegion="polite">
          That could not be saved. Try again.
        </Txt>
      )}
    </Sheet>
  );
}
