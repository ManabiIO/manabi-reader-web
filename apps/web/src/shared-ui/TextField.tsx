/**
 * @license BSD-3-Clause
 * Copyright (c) 2026, ッツ Reader Authors
 * All rights reserved.
 */

import { useImperativeHandle, useLayoutEffect, useReducer, useRef, type Ref } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Host, TextInput, useNativeState, type TextInputRef } from '@expo/ui';
import { fillMaxWidth, semantics } from '@expo/ui/jetpack-compose/modifiers';
import { FieldFrame } from './FieldFrame';
import { useUiTheme } from './theme';
/** Focus only: values and clearing remain controlled by the owner. */
export interface TextFieldRef {
  focus(): void;
  blur(): void;
}
export interface TextFieldProps {
  ref?: Ref<TextFieldRef>;
  label?: string;
  value: string;
  onChangeText(value: string): void;
  placeholder?: string;
  type?: 'text' | 'number' | 'date' | 'search';
  editable?: boolean;
  testID?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  autoFocus?: boolean;
  onSubmitEditing?(): void;
  onBlur?(): void;
  min?: string | number;
  max?: string | number;
  maxLength?: number;
  step?: string | number;
}
export function TextField({
  ref,
  label,
  value,
  onChangeText,
  type = 'text',
  editable = true,
  style,
  accessibilityLabel,
  onSubmitEditing,
  min: _min,
  max: _max,
  step: _step,
  ...props
}: TextFieldProps) {
  const { colors, mode, seedColor } = useUiTheme();
  const input = useRef<TextInputRef>(null);
  useImperativeHandle(
    ref,
    () => ({
      focus: () => input.current?.focus(),
      blur: () => input.current?.blur()
    }),
    []
  );
  const nativeValue = useNativeState(value);
  const [, reconcileEdit] = useReducer((revision: number) => revision + 1, 0);
  // Expo's observable is the native edit buffer; the owner still controls the
  // field. Reconcile every owner render, including a rejected edit or reset to
  // the previous value, without replacing the focused native input.
  useLayoutEffect(() => {
    if (nativeValue.value !== value) nativeValue.value = value;
  });
  const name = accessibilityLabel ?? label;
  return (
    <FieldFrame label={label} style={style}>
      <Host
        matchContents={{ vertical: true }}
        colorScheme={mode}
        seedColor={seedColor}
        style={{ minHeight: 44, width: '100%' }}
      >
        <TextInput
          {...props}
          ref={input}
          value={nativeValue}
          onChangeText={(next) => {
            if (editable) onChangeText(next);
            // Native observable edits do not render React. Reconcile even when
            // the owner rejects this edit and keeps its existing value.
            reconcileEdit();
          }}
          onSubmitEditing={
            onSubmitEditing
              ? () => {
                  if (editable) onSubmitEditing();
                }
              : undefined
          }
          editable={editable}
          keyboardType={type === 'number' ? 'decimal-pad' : 'default'}
          returnKeyType={type === 'search' ? 'search' : undefined}
          placeholder={props.placeholder ?? (type === 'date' ? 'YYYY-MM-DD' : undefined)}
          autoCapitalize="none"
          autoCorrect={false}
          modifiers={[fillMaxWidth(), ...(name ? [semantics({ contentDescription: name })] : [])]}
          style={{
            paddingVertical: 12,
            paddingHorizontal: 10,
            borderWidth: 1,
            borderColor: colors.input,
            borderRadius: 10,
            backgroundColor: colors.background,
            opacity: editable ? 1 : 0.5
          }}
          textStyle={{ color: colors.foreground, fontSize: 16 }}
          placeholderTextColor={colors.mutedForeground}
        />
      </Host>
    </FieldFrame>
  );
}
