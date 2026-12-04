/**
 * @license BSD-3-Clause
 * Copyright (c) 2026, ッツ Reader Authors
 * All rights reserved.
 */

import { useEffect, useRef } from 'react';
import { TextField, type TextFieldRef } from '../../shared-ui/TextField';

export interface ThemeEditorInputProps {
  label: string;
  value: string;
  onChange(value: string): void;
  disabled?: boolean;
  placeholder?: string;
  error?: string;
}

/** Bounded Expo native text leaf. Drafts and validation live in the shared editor. */
export function ThemeEditorInput({
  label,
  value,
  onChange,
  disabled,
  placeholder,
  error
}: ThemeEditorInputProps) {
  const input = useRef<TextFieldRef>(null);
  useEffect(() => {
    if (error) input.current?.focus();
  }, [error]);
  return (
    <TextField
      ref={input}
      accessibilityLabel={label}
      value={value}
      editable={!disabled}
      placeholder={placeholder ?? label}
      maxLength={1024}
      onChangeText={onChange}
      style={{ minHeight: 48, width: '100%' }}
    />
  );
}
