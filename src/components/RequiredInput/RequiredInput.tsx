import React, { useState } from 'react';
import { KeyboardTypeOptions, Text, TextInput, View } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import Ionicons from '@react-native-vector-icons/ionicons';
import { styles } from './styles';

const ArrowDownIcon = () => (
  <Ionicons name="caret-down" size={18} color="#000000" />
);
const ArrowUpIcon = () => (
  <Ionicons name="caret-up" size={18} color="#000000" />
);

interface RequiredInputProps {
  label: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  required?: boolean;
  isPicker?: boolean;
  options?: { label: string; value: string }[];
  keyboardType?: KeyboardTypeOptions;
  error?: string | null;
  onBlur?: () => void;
}

export default function RequiredInput({
  label,
  placeholder,
  value,
  onChangeText,
  required,
  isPicker,
  options,
  keyboardType,
  error,
  onBlur,
}: RequiredInputProps) {
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <View
      style={[styles.container, isPicker && open && styles.pickerOpenContainer]}
    >
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {required && <Text style={styles.requiredText}>*</Text>}
      </View>

      {isPicker ? (
        <DropDownPicker
          open={open}
          value={value}
          items={options || []}
          setOpen={setOpen}
          setValue={callback => onChangeText(callback(value))}
          listMode="SCROLLVIEW"
          zIndex={1000}
          placeholder={placeholder}
          style={[
            styles.input,
            focused && styles.focusBorder,
            open && styles.dropdownInputOpen,
            error && styles.errorBorder,
          ]}
          dropDownContainerStyle={styles.dropdownContainer}
          textStyle={styles.dropdownText}
          placeholderStyle={styles.placeholderText}
          ArrowDownIconComponent={ArrowDownIcon}
          ArrowUpIconComponent={ArrowUpIcon}
          selectedItemContainerStyle={styles.selectedItemContainer}
          selectedItemLabelStyle={styles.selectedItemLabel}
          onOpen={() => setFocused(true)}
          onClose={() => setFocused(false)}
        />
      ) : (
        <TextInput
          placeholder={placeholder}
          placeholderTextColor="#A3A3A3"
          keyboardType={keyboardType}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          style={[
            styles.input,
            focused && styles.focusBorder,
            error && styles.errorBorder,
          ]}
        />
      )}
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}
