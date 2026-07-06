import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import ActionButton from '../components/ActionButton';
import FormTextInput from '../components/FormTextInput';
import LoadingOverlay from '../components/LoadingOverlay';
import ErrorAlert from '../components/ErrorAlert';
import { validateLoginIdentifier, validateTextField, sanitizeInput } from '../utils/validationUtils';

export default function LoginScreen({ onLogin }) {
  // SECURITY: Do not include default credentials in production
  const isDevelopment = process.env.NODE_ENV === 'development';

  // Form state
  const [identifier, setIdentifier] = useState(isDevelopment ? 'specialist.balane@hqclinic.ph' : '');
  const [password, setPassword] = useState(isDevelopment ? 'doctor123' : '');

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState({ identifier: false, password: false });

  // Validation
  const identifierValidation =
    touched.identifier && identifier
      ? validateLoginIdentifier(identifier).isValid
        ? null
        : validateLoginIdentifier(identifier).error
      : null;

  const passwordValidation =
    touched.password && password
      ? validateTextField(password, 'Password', 8, 128).isValid
        ? null
        : validateTextField(password, 'Password', 8, 128).error
      : null;

  const isFormValid =
    !identifierValidation && !passwordValidation && identifier && password;

  const handleLogin = async () => {
    setError('');

    // Validate before submission
    const identifierCheck = validateLoginIdentifier(identifier);
    if (!identifierCheck.isValid) {
      setError(identifierCheck.error);
      setTouched({ identifier: true, password: true });
      return;
    }

    const passwordCheck = validateTextField(password, 'Password', 8, 128);
    if (!passwordCheck.isValid) {
      setError(passwordCheck.error);
      setTouched({ identifier: true, password: true });
      return;
    }

    setIsSubmitting(true);

    try {
      // Sanitize inputs for security
      const sanitizedIdentifier = sanitizeInput(identifier);

      await onLogin(sanitizedIdentifier, password);
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleIdentifierChange = (text) => {
    setIdentifier(text);
    setError('');
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
    setError('');
  };

  const handleRetry = () => {
    handleLogin();
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* Brand Section */}
        <View style={styles.brandMark}>
          <MaterialCommunityIcons name="medical-bag" size={34} style={styles.brandMarkIcon} />
        </View>

        <Text style={styles.logoName}>OKIEDOC+</Text>
        <Text style={styles.brand}>Healthcare Queue System</Text>
        <Text style={styles.title}>Specialist Dashboard</Text>
        <Text style={styles.subtitle}>
          Sign in to review referral requests and manage specialist appointments.
        </Text>

        {/* Form Card */}
        <View style={styles.formCard}>
          {/* Error Alert */}
          <ErrorAlert message={error} onRetry={handleRetry} />

          {/* Email/Identifier Input */}
          <FormTextInput
            label="Email or Doctor ID"
            placeholder="Enter your email or doctor ID"
            value={identifier}
            onChangeText={handleIdentifierChange}
            onBlur={() => setTouched({ ...touched, identifier: true })}
            error={identifierValidation}
            maxLength={256}
            required
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="username"
            autoComplete="username"
            returnKeyType="next"
            editable={!isSubmitting}
            helperText="We'll only use this to sign you in"
          />

          {/* Password Input */}
          <FormTextInput
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={handlePasswordChange}
            onBlur={() => setTouched({ ...touched, password: true })}
            error={passwordValidation}
            maxLength={128}
            required
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="password"
            autoComplete="password"
            returnKeyType="done"
            editable={!isSubmitting}
            helperText="Must be at least 8 characters"
          />

          {/* Forgot Password Link (Future Feature) */}
          <TouchableOpacity
            style={styles.forgotPasswordContainer}
            onPress={() => Alert.alert('Password reset', 'Ask an administrator to reset your specialist account password.')}
          >
            <Text style={styles.forgotPasswordText}>Forgot password?</Text>
          </TouchableOpacity>

          {/* Sign In Button */}
          <ActionButton
            title={isSubmitting ? 'Signing in...' : 'Sign in'}
            onPress={handleLogin}
            tone="primary"
            disabled={!isFormValid || isSubmitting}
            isLoading={isSubmitting}
            style={styles.signInButton}
          />

          {/* Development Info */}
          {isDevelopment && (
            <View style={styles.devInfoContainer}>
              <Text style={styles.devInfoLabel}>Development Mode</Text>
              <Text style={styles.devInfoText}>
                Specialist - Cardiology: specialist.balane@hqclinic.ph / doctor123{'\n'}
                Empty Account: empty@hqclinic.ph / doctor123
              </Text>
            </View>
          )}
        </View>

        {/* Security Note */}
        <View style={styles.securityNote}>
          <Text style={styles.securityNoteText}>
            Your information is protected. Never share your password with anyone.
          </Text>
        </View>
      </ScrollView>

      {/* Loading Overlay */}
      <LoadingOverlay
        visible={isSubmitting}
        message="Signing in..."
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 22,
    backgroundColor: '#f5f7fb',
    minHeight: '100%',
  },
  brandMark: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#1d4ed8',
    boxShadow: '0 14px 28px rgba(37, 99, 235, 0.22)',
  },
  brandMarkIcon: {
    color: '#ffffff',
  },
  logoName: {
    textAlign: 'center',
    color: '#1d4ed8',
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 4,
  },
  brand: {
    textAlign: 'center',
    color: '#64748b',
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  title: {
    textAlign: 'center',
    color: '#0f172a',
    fontSize: 30,
    fontWeight: '900',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    color: '#475569',
    fontSize: 15,
    fontWeight: '400',
    marginBottom: 32,
    lineHeight: 22,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#e6edf5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  forgotPasswordContainer: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotPasswordText: {
    color: '#2563eb',
    fontSize: 12,
    fontWeight: '600',
  },
  signInButton: {
    marginTop: 8,
  },
  devInfoContainer: {
    backgroundColor: '#fef3c7',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
  },
  devInfoLabel: {
    color: '#92400e',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  devInfoText: {
    color: '#b45309',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  },
  securityNote: {
    backgroundColor: '#dbeafe',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
  },
  securityNoteText: {
    color: '#1e40af',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
});