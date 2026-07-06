/**
 * FormTextInput Component
 * Enhanced text input with validation, error display, and character limits
 * ✅ NEW: Comprehensive form input component
 */

import React from 'react';
import PropTypes from 'prop-types';
import { StyleSheet, Text, TextInput, View } from 'react-native';

export default function FormTextInput({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  maxLength,
  required,
  editable = true,
  multiline = false,
  keyboardType = 'default',
  secureTextEntry = false,
  autoCapitalize = 'sentences',
  autoCorrect = true,
  textContentType,
  autoComplete,
  returnKeyType,
  disabled = false,
  helperText,
  onFocus,
  onBlur,
}) {
  const hasError = !!error;
  const charCount = value?.length || 0;
  const showCharCount = maxLength && charCount > 0;

  return (
    <View style={styles.wrapper}>
      {/* Label with required indicator */}
      <View style={styles.labelContainer}>
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.requiredAsterisk}>*</Text>}
        </Text>
        {showCharCount && (
          <Text
            style={[
              styles.charCount,
              charCount > maxLength * 0.8 && styles.charCountWarning,
              charCount >= maxLength && styles.charCountError,
            ]}
          >
            {charCount}/{maxLength}
          </Text>
        )}
      </View>

      {/* Text input */}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        maxLength={maxLength}
        editable={editable && !disabled}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        textContentType={textContentType}
        autoComplete={autoComplete}
        returnKeyType={returnKeyType}
        style={[
          styles.input,
          multiline && styles.multilineInput,
          hasError && styles.inputError,
          disabled && styles.inputDisabled,
        ]}
        onFocus={onFocus}
        onBlur={onBlur}
      />

      {/* Error message */}
      {hasError && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
        </View>
      )}

      {/* Helper text */}
      {helperText && !hasError && (
        <Text style={styles.helperText}>{helperText}</Text>
      )}
    </View>
  );
}

FormTextInput.propTypes = {
  label: PropTypes.string,
  placeholder: PropTypes.string,
  value: PropTypes.string,
  onChangeText: PropTypes.func,
  error: PropTypes.string,
  maxLength: PropTypes.number,
  required: PropTypes.bool,
  editable: PropTypes.bool,
  multiline: PropTypes.bool,
  keyboardType: PropTypes.string,
  secureTextEntry: PropTypes.bool,
  autoCapitalize: PropTypes.string,
  autoCorrect: PropTypes.bool,
  textContentType: PropTypes.string,
  autoComplete: PropTypes.string,
  returnKeyType: PropTypes.string,
  disabled: PropTypes.bool,
  helperText: PropTypes.string,
  onFocus: PropTypes.func,
  onBlur: PropTypes.func,
};

FormTextInput.defaultProps = {
  value: '',
  required: false,
  editable: true,
  multiline: false,
  keyboardType: 'default',
  secureTextEntry: false,
  autoCapitalize: 'sentences',
  autoCorrect: true,
  disabled: false,
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  requiredAsterisk: {
    color: '#dc2626',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  charCount: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '500',
  },
  charCountWarning: {
    color: '#f59e0b',
  },
  charCountError: {
    color: '#dc2626',
  },
  input: {
    minHeight: 44,
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
    color: '#0f172a',
    fontSize: 14,
    lineHeight: 20,
  },
  multilineInput: {
    minHeight: 100,
    paddingVertical: 12,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#dc2626',
    backgroundColor: '#fef2f2',
  },
  inputDisabled: {
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
    color: '#94a3b8',
  },
  errorContainer: {
    marginTop: 6,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 12,
    fontWeight: '500',
  },
  helperText: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '400',
    marginTop: 6,
  },
});
