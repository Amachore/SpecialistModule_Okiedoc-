/**
 * LoadingOverlay Component
 * Full-screen loading indicator with optional message
 * ✅ NEW: Comprehensive loading feedback
 */

import React from 'react';
import PropTypes from 'prop-types';
import { ActivityIndicator, Modal, StyleSheet, Text, View } from 'react-native';

export default function LoadingOverlay({ visible, message = 'Loading...', size = 'large' }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      hardwareAccelerated
    >
      <View style={styles.container}>
        <View style={styles.content}>
          <ActivityIndicator size={size} color="#2563eb" />
          {message && <Text style={styles.message}>{message}</Text>}
        </View>
      </View>
    </Modal>
  );
}

LoadingOverlay.propTypes = {
  visible: PropTypes.bool.isRequired,
  message: PropTypes.string,
  size: PropTypes.oneOf(['small', 'large']),
};

LoadingOverlay.defaultProps = {
  message: 'Loading...',
  size: 'large',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  message: {
    marginTop: 16,
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});
