import React from 'react';
import { Button } from './Button';
export function SpeakButton({ label, onPress }: { label: string; onPress: () => void }) {
  return <Button label={`🔊 ${label}`} onPress={onPress} />;
}
